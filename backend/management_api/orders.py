"""Browser-owned case orders; station actions remain explicitly simulated."""
import base64
import hashlib
import json
import re
import warnings
from io import BytesIO
from pathlib import Path
from django.db.models import Q, Count, F, CharField, Value
from django.db.models.functions import Cast, Replace
from .phone_templates import bundled_template, template_for, PHONE_TEMPLATES
from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from PIL import Image
from rest_framework import serializers
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import APIException, PermissionDenied
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from .models import PrintOrder, PhoneModel, DesignTemplate, PricingPlan, Graphic, AuditLog
from .customer_auth import customer_for

# The renderer is versioned with the storefront. Validate against its fixed layer IDs,
# rather than mutable admin layouts that the storefront does not yet consume.
LAYERS = {item['id']: {layer['id'] for layer in item['layout']['layers']} for item in json.loads((Path(__file__).parent / 'seed/catalog.json').read_text())['designs']}

class Conflict(APIException):
    status_code = 409
    default_detail = 'This order changed. Refresh it before trying again.'

class StrictSerializer(serializers.Serializer):
    def to_internal_value(self, data):
        if not isinstance(data, dict) or set(data) - set(self.fields):
            raise serializers.ValidationError({'detail': 'Unsupported order fields.'})
        return super().to_internal_value(data)

class Placement(StrictSerializer):
    x = serializers.FloatField(min_value=0, max_value=100)
    y = serializers.FloatField(min_value=0, max_value=100)
    scale = serializers.FloatField(min_value=25, max_value=200)
    rotation = serializers.FloatField(min_value=-180, max_value=180)
    def validate(self, data):
        import math
        if not all(math.isfinite(data[key]) for key in ('x', 'y', 'scale', 'rotation')):
            raise serializers.ValidationError('Invalid artwork position.')
        return data

class PhotoPlacement(Placement):
    fit = serializers.ChoiceField(choices=['cover', 'contain', 'blur'], required=False)

class Artwork(Placement):
    id = serializers.RegexField(r'^extra-[a-zA-Z0-9-]{1,60}$')
    type = serializers.ChoiceField(choices=['text', 'sticker'])
    text = serializers.CharField(max_length=80, allow_blank=True, required=False, trim_whitespace=False)
    font = serializers.ChoiceField(choices=['sans','serif','mono','hand'], required=False)
    color = serializers.RegexField(r'^#[0-9a-fA-F]{6}$', required=False)
    asset = serializers.SlugField(max_length=80, required=False)
    def validate(self, data):
        super().validate(data)
        if data['type'] == 'text' and not all(k in data for k in ('text','font','color')):
            raise serializers.ValidationError('Incomplete text style.')
        if data['type'] == 'sticker' and not Graphic.objects.filter(code=data.get('asset'), active=True).exists():
            raise serializers.ValidationError('This graphic is unavailable.')
        return data

class LayerEdit(Placement):
    deleted = serializers.BooleanField(required=False)
    text = serializers.CharField(max_length=80, allow_blank=True, required=False, trim_whitespace=False)
    font = serializers.ChoiceField(choices=['sans','serif','mono','hand'], required=False)
    color = serializers.RegexField(r'^#[0-9a-fA-F]{6}$', required=False)
    def validate(self, data):
        super().validate(data)
        if 'text' in data and not all(k in data for k in ('font','color')):
            raise serializers.ValidationError('Incomplete text style.')
        return data

class Layout(StrictSerializer):
    zoom = serializers.FloatField(min_value=50, max_value=180)
    x = serializers.FloatField(min_value=0, max_value=100)
    y = serializers.FloatField(min_value=0, max_value=100)
    artworkEdits = serializers.DictField(child=LayerEdit(), default=dict)

class AIMetadata(StrictSerializer):
    styleId = serializers.SlugField(max_length=80)
    jobId = serializers.CharField(max_length=50, allow_blank=True)
    mode = serializers.ChoiceField(choices=['demo','live'])

class ColorSelection(StrictSerializer):
    code = serializers.SlugField(max_length=80)
    version = serializers.IntegerField(min_value=0)
    rgb = serializers.JSONField(required=False)

    def to_internal_value(self, data):
        if not isinstance(data, dict) or type(data.get('version')) is not int or not isinstance(data.get('code'), str):
            raise serializers.ValidationError('Invalid color resource version.')
        if data['version'] == 0:
            from .phone_colors import validate_rgb
            validate_rgb(data.get('rgb'))
        elif 'rgb' in data:
            raise serializers.ValidationError('Resource colors must use their saved version.')
        return super().to_internal_value(data)

class Snapshot(Layout):
    version = serializers.IntegerField(min_value=2, max_value=2)
    code = serializers.RegexField(r'^POP-C-[A-F0-9]{16}$')
    source = serializers.ChoiceField(choices=['collection','photo'])
    designId = serializers.SlugField(max_length=80)
    model = serializers.CharField(max_length=120)
    caseMaterial = serializers.ChoiceField(choices=['standard', 'magnetic'], required=False)
    phoneTemplateId = serializers.SlugField(max_length=80, required=False)
    photo = serializers.CharField(max_length=3_000_000, allow_blank=True, default='')
    effect = serializers.ChoiceField(choices=['original','fresh','warm','bold'])
    intensity = serializers.FloatField(min_value=0, max_value=100)
    addedArtwork = Artwork(many=True, required=False, max_length=20)
    photoPlacement = PhotoPlacement(required=False)
    collectionLayout = Layout(required=False)
    ai = AIMetadata(required=False)
    phoneColor = ColorSelection(required=False)
    frame = serializers.ChoiceField(
        choices=['none', 'polaroid', 'stamp', 'film', 'pop', 'starlight', 'checker', 'gold'],
        required=False,
    )
    def validate(self, data):
        # JSON must be finite even for values where a serializer range comparison
        # alone would permit NaN. Clients cannot submit HTML, SVG or remote URLs.
        try:
            json.dumps(data, allow_nan=False)
        except ValueError:
            raise serializers.ValidationError('Invalid design numbers.')
        from .models import Device
        from .store_catalog import available_stocks, resolve_stock_template
        supplied_template = data.get('phoneTemplateId', '')
        courier = self.context.get('fulfillment_type') == 'courier'
        if supplied_template.startswith('supplier-'):
            stock, template = resolve_stock_template(data['model'], supplied_template, courier=courier)
            if not stock:
                message = ('This phone template is unavailable.' if courier else
                           'This phone model is out of stock or unavailable. Please choose again.')
                raise serializers.ValidationError(message)
            from .case_materials import stock_material
            material = stock_material(stock)
            if data.get('caseMaterial') and data['caseMaterial'] != material:
                raise serializers.ValidationError('The selected case style does not match this product.')
            if material:
                data['caseMaterial'] = material
            model = stock.product.phone_model
            data['_template'] = template
            if not courier:
                data['_inventory_item'] = stock.pk
        else:
            models = PhoneModel.objects.filter(name=data['model'], active=True, brand__active=True)
            if not courier:
                if data.get('caseMaterial'):
                    raise serializers.ValidationError('Select an available template for this case style before checkout.')
                if Device.objects.exists() and not available_stocks().filter(product__phone_model__name=data['model']).exists():
                    raise serializers.ValidationError('This phone model is out of stock or unavailable. Please choose again.')
                models = models.filter(Q(legacy_index__isnull=False) | Q(code__in=[t['code'] for t in PHONE_TEMPLATES]))
            lookup = bundled_template if courier else template_for
            template = lookup(data['model'], supplied_template or None)
            if supplied_template and not template:
                raise serializers.ValidationError('This phone template is unavailable.')
            if template:
                if courier or 'phoneColor' in data:
                    models = models.filter(code=template['code'])
                data.setdefault('phoneTemplateId', template['id'])
            model = models.first()
            if model is None:
                raise serializers.ValidationError('This phone model is unavailable.')
        if 'phoneColor' in data:
            from .store_catalog import available_colors
            color_template = template
            selection = data['phoneColor']
            color = next((c for c in available_colors(model, color_template)
                          if c['code'] == selection['code'] and (
                              (c['resource'] and c['resource']['version'] == selection['version'])
                              or (c.get('previewMode') == 'rgb' and selection['version'] == 0
                                  and type(selection.get('rgb')) is dict
                                  and set(selection['rgb']) == {'r', 'g', 'b'}
                                  and all(type(v) is int for v in selection['rgb'].values())
                                  and selection['rgb'] == c['rgb']))), None) if model else None
            if color is None:
                raise serializers.ValidationError('This phone color changed or is unavailable. Please preview your design again.')
            # Resolve all display values and immutable resource paths on the server.
            # Historical paid orders are read as-is and never re-resolve this data.
            data['phoneColor'] = color
        if data['designId'] not in LAYERS or not DesignTemplate.objects.filter(code=data['designId'], active=True).exists():
            raise serializers.ValidationError('This design is unavailable.')
        for layout in (data, data.get('collectionLayout', {})):
            if set(layout.get('artworkEdits', {})) - LAYERS[data['designId']]:
                raise serializers.ValidationError('Invalid template layer.')
        ids = [a['id'] for a in data.get('addedArtwork', [])]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError('Duplicate artwork.')
        if data['source'] == 'photo':
            if data['zoom'] < 100:
                raise serializers.ValidationError('Invalid photo crop.')
            match = re.fullmatch(r'data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)', data['photo'])
            try:
                if not match:
                    raise ValueError()
                with warnings.catch_warnings():
                    warnings.simplefilter('error', Image.DecompressionBombWarning)
                    with Image.open(BytesIO(base64.b64decode(match[2], validate=True))) as img:
                        if img.format.lower().replace('jpg','jpeg') != match[1] or img.width * img.height > 4_000_000:
                            raise ValueError()
                        img.verify()
            except Exception:
                raise serializers.ValidationError('Upload a valid JPG, PNG or WebP photo (up to 4 megapixels).')
        elif data['photo']:
            raise serializers.ValidationError('Unexpected photo in a collection design.')
        return data

class SinglePrintQuantity(serializers.Field):
    def to_internal_value(self, value):
        if type(value) is not int or value != 1:
            raise serializers.ValidationError('Printing supports exactly one copy per order.')
        return 1

    def to_representation(self, value):
        return value


from .courier import DeliveryAddress


class Checkout(StrictSerializer):
    quantity = SinglePrintQuantity(default=1)
    fulfillment_type = serializers.ChoiceField(choices=['pickup', 'courier', 'air'], default='pickup')
    delivery_address = DeliveryAddress(required=False)
    payment_mode = serializers.ChoiceField(choices=['demo', 'test', 'live'], default='demo')
    payment_provider = serializers.ChoiceField(choices=['demo', 'stripe', 'airwallex', 'free'], default='demo')
    request_key = serializers.UUIDField()
    accepted = serializers.BooleanField()
    expected_amount = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal('0'))
    customer_email = serializers.EmailField(allow_blank=True, required=False, default='')
    # An expected session identity, not a customer ID that clients may assign.
    customer_id = serializers.UUIDField(required=False, allow_null=True)
    snapshot = Snapshot()
    def validate_accepted(self, value):
        if not value:
            raise serializers.ValidationError('Confirm your design and payment first.')
        return value

class Revision(StrictSerializer):
    quantity = SinglePrintQuantity(default=1)
    revision = serializers.IntegerField(min_value=1)
    accepted = serializers.BooleanField()
    snapshot = Snapshot()
    def validate_accepted(self, value):
        if not value:
            raise serializers.ValidationError('Confirm the updated design first.')
        return value

class Action(StrictSerializer):
    revision = serializers.IntegerField(min_value=1)
    action = serializers.ChoiceField(choices=['start','ready','collect','cancel'])
    station_id = serializers.ChoiceField(choices=['DEMO-01','DEMO-02','DEMO-03'], required=False)
    code = serializers.CharField(max_length=30)


def owner(request):
    token = request.headers.get('X-Order-Key', '')
    if not re.fullmatch(r'[0-9a-f]{64}', token):
        raise PermissionDenied('This browser needs its order access key. Please reload.')
    return hashlib.sha256(token.encode()).hexdigest()


def require_single_print_payment(order):
    """Never pay an unreviewed legacy quantity or alter its frozen payment data.

    Missing quantity is the historical single-copy contract. Even when no local
    provider ID exists, an earlier timed-out write may exist remotely; this guard
    must not reprice, rotate the request key, or discard provider identifiers.
    """
    quantity = order.snapshot.get('quantity', 1)
    if type(quantity) is not int or quantity != 1:
        raise Conflict('This historical order needs single-print review before payment. '
                       'Its amount and payment records are preserved; do not create a duplicate payment.')


def order_data(order, detail=True):
    result = {key: getattr(order, key) for key in ('reference','model_name','case_material','customer_email','status','amount','currency','mode','revision','station_id','fulfillment_type','created_at','updated_at')}
    from .refunds import refund_data
    result['refund'] = refund_data(order)
    from .supplier_orders import public_state
    result['fulfillment'] = public_state(order)
    from .order_progress import order_progress
    result['progress'] = order_progress(order)
    result['code'] = order.snapshot.get('code', '')
    if detail:
        if order.fulfillment_type == 'courier':
            result['shipping_method'] = order.shipping_method
            result['tracking_number'] = order.tracking_number
        result['delivery_address'] = order.delivery_address
        result['shipping_quote'] = order.shipping_quote
        result['snapshot'] = order.snapshot
        if order.snapshot.get('_template'):
            result['phone_template'] = order.snapshot['_template']
    return result


def log(order, action):
    label = {'create':'确认订单','revise':'修改设计','start':'开始打印','ready':'打印完成，待取货','collect':'确认取货','cancel':'取消订单'}[action]
    AuditLog.objects.create(actor_name='顾客', action=action, resource='management_api.printorder', object_id=str(order.pk), summary=f'{order.mode} 订单 {order.reference} · {label}')

@method_decorator(never_cache, name='dispatch')
class StoreOrders(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []  # Browser key owns orders; customer session only supplies checkout identity.
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'orders'
    def get(self, request):
        from .order_progress import with_order_progress, order_progress
        from .refunds import refund_data
        qs = with_order_progress(PrintOrder.objects.filter(owner_hash=owner(request))).defer('snapshot').order_by('-created_at')
        try:
            page = max(1, min(10000, int(request.query_params.get('page', '1'))))
        except ValueError:
            raise serializers.ValidationError('Invalid page.')
        filters = {
            'pending': Q(status='pending', paid_at__isnull=True, refund__isnull=True),
            'printed': Q(_progress_code__in=['printed', 'delivering', 'dispensed']),
        }
        filters['paid'] = (Q(paid_at__isnull=False, status__in=['paid', 'printing', 'ready', 'completed'])
                           & ~Q(_progress_code__in=['printed', 'delivering', 'dispensed', 'cancelled'])
                           & ~Q(refund__status__in=['requested', 'pending', 'succeeded']))
        status = request.query_params.get('status', 'all')
        if status not in ('all', *filters):
            raise serializers.ValidationError('Invalid order filter.')
        search = request.query_params.get('q', '').strip()
        if len(search) > 120:
            raise serializers.ValidationError('Search is too long.')
        counts = qs.aggregate(all=Count('pk'), **{key: Count('pk', filter=value) for key, value in filters.items()})
        if status != 'all':
            qs = qs.filter(filters[status])
        if search:
            qs = qs.annotate(_reference_text=Replace(Cast('reference', CharField()), Value('-'), Value(''))).filter(
                Q(_reference_text__icontains=search.replace('-', '')) | Q(model_name__icontains=search))
        qs = qs.annotate(_design_id=F('snapshot__designId'), _design_source=F('snapshot__source'))
        rows = list(qs[(page-1)*20:page*20+1])
        # List responses exclude private photos and design codes.
        data = [{key: getattr(o, key) for key in ('reference','model_name','case_material','status','amount','currency','mode','fulfillment_type','created_at')} for o in rows[:20]]
        for item, order in zip(data, rows[:20]):
            item['progress'] = order_progress(order)
            item['refund'] = refund_data(order)
            item['design_id'] = order._design_id
            item['design_source'] = order._design_source
        return Response({'results':data, 'has_more':len(rows)>20, 'page':page, 'counts':counts})
    @transaction.atomic
    def post(self, request):
        owner_hash = owner(request)
        customer = customer_for(request)
        if customer:
            SessionAuthentication().enforce_csrf(request)
        # Serialize checkout/retry against the same pricing record. PostgreSQL's
        # unique request_key also guards simultaneous requests across workers.
        plan = PricingPlan.objects.select_for_update().filter(kind='print', active=True).first()
        if not isinstance(request.data, dict):
            raise serializers.ValidationError({'detail':'Expected an order object.'})
        # Validate the quantity envelope even on an idempotent retry. Do not
        # revalidate mutable inventory or reprice an already frozen order.
        SinglePrintQuantity().run_validation(request.data.get('quantity', 1))
        if set(request.data) - set(Checkout().fields):
            raise serializers.ValidationError({'detail': 'Unsupported order fields.'})
        snapshot = request.data.get('snapshot')
        if isinstance(snapshot, dict) and set(snapshot) - set(Snapshot().fields):
            raise serializers.ValidationError({'snapshot': 'Unsupported design fields.'})
        request_key = serializers.UUIDField().run_validation(request.data.get('request_key'))
        existing = PrintOrder.objects.filter(request_key=request_key).first()
        if existing:
            if existing.owner_hash != owner_hash:
                raise Conflict('This checkout key has already been used.')
            if request.data.get('fulfillment_type', 'pickup') != existing.fulfillment_type:
                raise Conflict('This order uses a different delivery method. Open it from My orders to review it.')
            if existing.fulfillment_type == 'courier':
                address = DeliveryAddress(data=request.data.get('delivery_address'))
                address.is_valid(raise_exception=True)
                if address.validated_data != existing.delivery_address:
                    raise Conflict('This order already has a saved delivery address. Open it from My orders to review it.')
            if existing.status == 'pending' and existing.mode.startswith(('stripe_', 'airwallex_')):
                expected_provider = existing.mode.rsplit('_', 1)[0]
                expected_mode = expected_provider + '_' + str(request.data.get('payment_mode', ''))
                if request.data.get('payment_provider') != expected_provider or expected_mode != existing.mode:
                    raise Conflict('This order uses a different payment environment. Open it from My orders to review it.')
            # Later edits must not make a retry overwrite the order snapshot.
            return Response(order_data(existing))
        payload = {**request.data, 'customer_email': customer.email} if customer else request.data
        serializer = Checkout(data=payload, context={'fulfillment_type': payload.get('fulfillment_type', 'pickup')})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        courier = data['fulfillment_type'] == PrintOrder.Fulfillment.COURIER
        if data['fulfillment_type'] not in ('pickup', 'courier'):
            from .fulfillment import SHIPPING_UNAVAILABLE
            raise Conflict(SHIPPING_UNAVAILABLE)
        if courier and not data.get('delivery_address'):
            raise serializers.ValidationError({'delivery_address': 'Complete your delivery address.'})
        if not courier and data.get('delivery_address'):
            raise serializers.ValidationError({'delivery_address': 'Recipient details are only used for courier delivery.'})
        if 'customer_id' in data and data['customer_id'] != (customer.pk if customer else None):
            raise Conflict('Your sign-in changed. Reload checkout to review your email.')
        if not plan:
            raise Conflict('Printing is unavailable. Please try again later.')
        from .courier import courier_quote
        quote = courier_quote(plan, lock=True) if courier else {}
        total = Decimal(quote['total_amount']) if courier else plan.price
        if data['expected_amount'] != total:
            raise Conflict(f'The order price changed to {plan.currency} {total}. Reload to review the new price.')
        from .payments import checkout_settings
        payment = checkout_settings(data['payment_provider'], data['payment_mode'], fulfillment_type=data['fulfillment_type'])
        if payment['mode'].startswith(('stripe_', 'airwallex_')) and total < Decimal('0.50'):
            raise Conflict('Online payment requires a print price of at least USD 0.50.')
        order = PrintOrder.objects.create(owner_hash=owner_hash, request_key=data['request_key'],
            fulfillment_type=data['fulfillment_type'], **payment, model_name=data['snapshot']['model'], case_material=data['snapshot'].get('caseMaterial', ''), amount=total, shipping_quote=quote, delivery_address=data.get('delivery_address', {}), currency=plan.currency, customer=customer, customer_email=data['customer_email'], snapshot=data['snapshot'])
        log(order, 'create')
        return Response(order_data(order), status=201)

@method_decorator(never_cache, name='dispatch')
class StoreOrder(StoreOrders):
    def get(self, request, reference):
        return Response(order_data(get_object_or_404(PrintOrder, reference=reference, owner_hash=owner(request))))
    @transaction.atomic
    def patch(self, request, reference):
        order = get_object_or_404(PrintOrder.objects.select_for_update(), reference=reference, owner_hash=owner(request))
        serializer = Revision(data=request.data, context={'fulfillment_type': order.fulfillment_type})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if order.snapshot.get('quantity', 1) != 1:
            raise Conflict('This historical multi-print order cannot be edited. Its original snapshot is preserved.')
        if order.mode != 'demo' or order.status != 'paid':
            raise Conflict('This order can no longer be edited. Create a new order.')
        if data['snapshot'] == order.snapshot and data['revision'] + 1 == order.revision:
            return Response(order_data(order))
        if data['revision'] != order.revision:
            raise Conflict()
        if data['snapshot']['code'] == order.snapshot.get('code'):
            raise Conflict('Save changes with a new design code.')
        order.snapshot = data['snapshot']
        order.model_name = data['snapshot']['model']
        order.case_material = data['snapshot'].get('caseMaterial', '')
        order.revision += 1
        order.save(update_fields=['snapshot','model_name','case_material','revision','updated_at'])
        log(order, 'revise')
        return Response(order_data(order))
    def post(self, request, reference):
        return Response(status=405)

class StoreOrderProgress(StoreOrders):
    http_method_names = ['get', 'head', 'options']

    def get(self, request, reference):
        from .order_progress import with_order_progress, progress_payload
        order = get_object_or_404(with_order_progress(PrintOrder.objects.all()).defer('snapshot'),
                                 reference=reference, owner_hash=owner(request))
        return Response(progress_payload(order))


class OrderFulfillment(StoreOrders):
    """Explicitly classify an untouched historical order; never move a supplier job."""
    http_method_names = ['post', 'options']

    @transaction.atomic
    def post(self, request, reference):
        if customer_for(request):
            SessionAuthentication().enforce_csrf(request)
        order = get_object_or_404(PrintOrder.objects.select_for_update(), reference=reference, owner_hash=owner(request))
        class Selection(StrictSerializer):
            fulfillment_type = serializers.ChoiceField(choices=['pickup', 'courier', 'air'])
            confirmed = serializers.BooleanField()
        serializer = Selection(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if data['confirmed'] is not True:
            raise serializers.ValidationError('Confirm your delivery method first.')
        if data['fulfillment_type'] == order.fulfillment_type:
            return Response(order_data(order))
        if data['fulfillment_type'] != PrintOrder.Fulfillment.PICKUP:
            from .fulfillment import SHIPPING_UNAVAILABLE
            raise Conflict(SHIPPING_UNAVAILABLE)
        from .models import SupplierOrder, PrintRefund
        if (order.fulfillment_type != PrintOrder.Fulfillment.UNSPECIFIED
                or order.status not in ('pending', 'paid') or order.station_id
                or SupplierOrder.objects.filter(order=order).exists()
                or PrintRefund.objects.filter(order=order).exclude(status='failed').exists()):
            raise Conflict('This order needs staff review before changing its delivery method.')
        order.fulfillment_type = PrintOrder.Fulfillment.PICKUP
        order.revision += 1
        order.save(update_fields=['fulfillment_type', 'revision', 'updated_at'])
        AuditLog.objects.create(actor_name='顾客', action='fulfillment', resource='management_api.printorder',
            object_id=str(order.pk), summary=f'{order.reference} · 确认设备现场自取')
        return Response(order_data(order))


class StoreOrderAction(StoreOrder):
    http_method_names = ['post','options']
    @transaction.atomic
    def post(self, request, reference):
        order = get_object_or_404(PrintOrder.objects.select_for_update(), reference=reference, owner_hash=owner(request))
        from .fulfillment import require_pickup
        require_pickup(order)
        serializer = Action(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        previous, target = {'start':('paid','printing'), 'ready':('printing','ready'), 'collect':('ready','completed'), 'cancel':('paid','cancelled')}[data['action']]
        if order.mode != 'demo' or data['code'] != order.snapshot.get('code'):
            raise Conflict('Use the latest design code for this test order.')
        if order.status == target and order.revision == data['revision'] + 1:
            return Response(order_data(order))
        if order.status != previous or order.revision != data['revision']:
            raise Conflict('Order status changed. Refresh before continuing.')
        if data['action'] == 'start':
            station = data.get('station_id')
            if station not in ('DEMO-01','DEMO-02') or (station == 'DEMO-02' and order.model_name not in ('iPhone 16 Pro','iPhone 16')):
                raise serializers.ValidationError('This demo station is offline or does not have the selected case.')
            order.station_id = station
        order.status = target
        order.revision += 1
        order.save(update_fields=['status','station_id','revision','updated_at'])
        log(order, data['action'])
        return Response(order_data(order))
