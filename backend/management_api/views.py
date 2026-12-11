import uuid
import warnings
import json
from io import BytesIO
from django.http import HttpResponse
from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.contrib.auth.models import User, Group
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models import Prefetch
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.cache import never_cache
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import api_view, permission_classes, authentication_classes, action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from . import models as m
from . import serializers as s
from .audit import audit
from .permissions import ModelPermissions, AccessAdministration


def identity(user):
    return {"id": user.id, "username": user.username, "name": user.first_name or user.username, "is_superuser": user.is_superuser, "roles": list(user.groups.values_list("name", flat=True)), "permissions": sorted(user.get_all_permissions())}

@ensure_csrf_cookie
@api_view(["GET"])
@permission_classes([AllowAny])
@authentication_classes([])
def csrf(request):
    return Response({"csrfToken": get_token(request)})

@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"
    def post(self, request):
        username, password = request.data.get("username"), request.data.get("password")
        if not isinstance(username, str) or not isinstance(password, str) or len(username) > 150 or len(password) > 1024:
            return Response({"detail": "账号或密码不正确。"}, status=400)
        user = authenticate(request, username=username, password=password)
        if user is None or not user.is_staff:
            return Response({"detail": "账号或密码不正确，或该账号没有后台访问权限。"}, status=400)
        login(request, user)
        audit(request, "login", "auth.user", user, "管理员登录")
        return Response({"user": identity(user), "csrfToken": get_token(request)})

class SessionView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        return Response(identity(request.user))
    def delete(self, request):
        audit(request, "logout", "auth.user", request.user, "管理员退出")
        logout(request)
        return Response(status=204)

class PasswordView(APIView):
    permission_classes = [IsAdminUser]
    def post(self, request):
        old, new = request.data.get("old_password"), request.data.get("new_password")
        if not isinstance(old, str) or not request.user.check_password(old):
            raise serializers.ValidationError({"old_password": "当前密码不正确。"})
        if not isinstance(new, str) or len(new) > 1024:
            raise serializers.ValidationError({"new_password": "请输入有效密码。"})
        try:
            validate_password(new, request.user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"new_password": exc.messages})
        request.user.set_password(new)
        request.user.save(update_fields=["password"])
        update_session_auth_hash(request, request.user)
        audit(request, "password", "auth.user", request.user, "修改本人密码")
        return Response({"detail": "密码已更新。"})

class AuditedViewSet(viewsets.ModelViewSet):
    ordering_fields = ["id", "created_at", "updated_at", "name", "sort_order"]
    def get_queryset(self):
        qs = super().get_queryset()
        if hasattr(qs.model, "active") and self.request.query_params.get("active") in ("true", "false"):
            qs = qs.filter(active=self.request.query_params["active"] == "true")
        if qs.model == m.PhoneModel and self.request.query_params.get("brand", "").isdigit():
            qs = qs.filter(brand_id=self.request.query_params["brand"])
        return qs
    @transaction.atomic
    def perform_create(self, serializer):
        obj = serializer.save()
        audit(self.request, "create", obj._meta.label_lower, obj, f"新增 {obj}")
    @transaction.atomic
    def perform_update(self, serializer):
        obj = serializer.save()
        # Record changed field names, never passwords, session tokens or private snapshots.
        fields = ", ".join(k for k in serializer.validated_data if k != "password")
        audit(self.request, "update", obj._meta.label_lower, obj, f"修改字段: {fields}")
    @transaction.atomic
    def perform_destroy(self, instance):
        if getattr(instance, "legacy_index", None):
            raise serializers.ValidationError({"detail": "此记录关联旧版设计码，请改为停用，不能删除。"})
        audit(self.request, "delete", instance._meta.label_lower, instance, f"删除 {instance}")
        instance.delete()

class BrandViewSet(AuditedViewSet):
    queryset = m.Brand.objects.all()
    serializer_class = s.BrandSerializer
    search_fields = ["name", "code"]

class PhoneModelViewSet(AuditedViewSet):
    queryset = m.PhoneModel.objects.select_related("brand").prefetch_related(
        Prefetch('supplierproduct_set__device_products', queryset=m.DeviceProduct.objects.select_related('product', 'device')))
    serializer_class = s.PhoneModelSerializer
    search_fields = ["name", "code", "brand__name"]

    def get_permissions(self):
        if self.action in ('import_template', 'composition'):
            return [IsAdminUser()]
        return super().get_permissions()

    @action(detail=True, methods=['get', 'put'], url_path='composition')
    def composition(self, request, pk=None):
        from .ai_composition import RegionInput, admin_regions, resolve_template, profile_key, composition_snapshot
        required = ['management_api.view_phonemodel']
        if request.method == 'PUT':
            required.append('management_api.change_phonemodel')
        if not request.user.has_perms(required):
            raise PermissionDenied('需要相应的机型查看 / 修改权限。')
        model = self.get_object()
        if request.method == 'GET':
            return Response(admin_regions(model))
        data = RegionInput(data=request.data)
        data.is_valid(raise_exception=True)
        v = data.validated_data
        with transaction.atomic():
            model = m.PhoneModel.objects.select_for_update().get(pk=model.pk)
            if model.composition_revision != v['revision']:
                return Response({'detail': '构图区域已更新，请重新加载后再修改。'}, status=409)
            template = resolve_template(model, v['case_material'], v['template_id'])
            if not v['template_id'] and template:
                raise serializers.ValidationError('此机型已有模板，请选择对应模板进行设置。')
            key = profile_key(v['template_id'], v['case_material'])
            regions = dict(model.composition_regions)
            if v['reset']:
                regions.pop(key, None)
            else:
                regions[key] = {k: v[k] for k in ('safe', 'avoid', 'margin', 'source_url', 'note', 'confirmed')}
                regions[key]['origin'] = 'manual'
            model.composition_regions = regions
            composition_snapshot(model, template, v['case_material'], v['template_id'])
            model.composition_revision += 1
            model.save(update_fields=['composition_regions', 'composition_revision', 'updated_at'])
            audit(request, 'update', 'management_api.phonemodel', model, '更新 AI 构图区域（不改变打印模板或库存）')
        return Response(admin_regions(model))

    @action(detail=True, methods=['post'], url_path='import-template')
    def import_template(self, request, pk=None):
        from .supplier_templates import import_template, template_info, TemplateError
        if not request.user.has_perms(['management_api.view_phonemodel', 'management_api.change_phonemodel']):
            raise PermissionDenied('需要查看和修改机型权限。')
        if not isinstance(request.data, dict) or set(request.data) - {'source', 'refresh'}:
            raise serializers.ValidationError({'detail': '模板同步参数不正确。'})
        source_id = serializers.IntegerField(min_value=1).run_validation(request.data.get('source'))
        refresh = serializers.BooleanField().run_validation(request.data.get('refresh', False))
        model = self.get_object()
        if not m.DeviceProduct.objects.filter(pk=source_id, product__phone_model=model, present=True).exists():
            raise serializers.ValidationError({'detail': '模板来源不属于此机型，或商品已移除。'})
        try:
            stock = import_template(source_id, model.pk, refresh=refresh)
        except TemplateError as exc:
            raise serializers.ValidationError({'detail': str(exc)}) from None
        audit(request, 'sync', 'management_api.phonemodel', model,
              f'导入供应商底图：设备商品 {stock.pk}；预览遮罩：{"已生成" if stock.template_mask else "待补充"}')
        return Response(template_info(stock))

class GraphicViewSet(AuditedViewSet):
    queryset = m.Graphic.objects.all()
    serializer_class = s.GraphicSerializer
    search_fields = ["name", "code", "category"]

class DesignTemplateViewSet(AuditedViewSet):
    queryset = m.DesignTemplate.objects.all()
    serializer_class = s.DesignTemplateSerializer
    search_fields = ["name", "code", "category"]

class AIStyleViewSet(AuditedViewSet):
    queryset = m.AIStyle.objects.all()
    serializer_class = s.AIStyleSerializer
    search_fields = ["name", "code"]

class AIExampleViewSet(AuditedViewSet):
    queryset = m.AIExample.objects.prefetch_related("results__style", "results__phone_model")
    serializer_class = s.AIExampleSerializer
    search_fields = ["name", "code", "subject"]

class PricingPlanViewSet(AuditedViewSet):
    queryset = m.PricingPlan.objects.all()
    serializer_class = s.PricingPlanSerializer
    search_fields = ["name", "code"]

@never_cache
@api_view(['POST'])
@permission_classes([IsAdminUser])
def courier_print_file(request, pk):
    from django.shortcuts import get_object_or_404
    from .supplier_orders import MAX_PRINT_BYTES, png, supplier_print_png
    if not request.user.has_perm('management_api.view_printorder'):
        raise PermissionDenied()
    order = get_object_or_404(m.PrintOrder, pk=pk, fulfillment_type='courier')
    template = order.snapshot.get('_template')
    if not template or template.get('id') != order.snapshot.get('phoneTemplateId'):
        return Response({'detail': '订单缺少对应的供应商底图。'}, status=409)
    artwork = png(request.FILES.get('artwork_image'),
                  (template['printWidth'], template['printHeight']), MAX_PRINT_BYTES)
    data = supplier_print_png(artwork, template)
    response = HttpResponse(data, content_type='image/png')
    response['X-Content-Type-Options'] = 'nosniff'
    return response


class OrderViewSet(AuditedViewSet):
    queryset = m.PrintOrder.objects.select_related('refund')
    serializer_class = s.PrintOrderSerializer
    search_fields = ["customer_email", "model_name", "reference"]
    ordering_fields = ["created_at", "amount", "status"]
    http_method_names = ["get", "patch", "head", "options"]
    def get_serializer_class(self):
        if self.action == "partial_update":
            return s.PrintOrderUpdateSerializer
        return s.PrintOrderDetailSerializer if self.action == "retrieve" else s.PrintOrderSerializer
    def get_queryset(self):
        from .order_progress import with_order_progress, GROUPS
        qs = with_order_progress(super().get_queryset())
        group = self.request.query_params.get("progress")
        if group:
            if group not in GROUPS:
                raise serializers.ValidationError({"progress": "未知打印进度筛选。"})
            qs = qs.filter(_progress_code__in=GROUPS[group])
        if self.action == "list":
            qs = qs.defer("snapshot", "owner_hash", "request_key")
        if self.request.query_params.get("status"):
            qs = qs.filter(status=self.request.query_params["status"])
        return qs
    @action(detail=True, methods=['get'])
    def progress(self, request, pk=None):
        from .order_progress import progress_payload
        order = self.get_object()
        data = progress_payload(order, private=True)
        data['can_refund'] = s.PrintOrderDetailSerializer(context={'request': request}).get_can_refund(order)
        return Response(data)

    @action(detail=True, methods=['get'], url_path='print-file')
    @method_decorator(never_cache)
    def print_file(self, request, pk=None):
        from PIL import Image
        order = self.get_object()
        dispatch = getattr(order, 'supplier_order', None)
        data = bytes(dispatch.print_image) if dispatch and dispatch.print_image else None
        if not data:
            return Response({'detail': '此订单尚无留存的推单打印文件。'}, status=404)
        try:
            with Image.open(BytesIO(data)) as image:
                if image.format != 'PNG':
                    raise ValueError()
                width, height = image.size
                # Pillow only populates PNG dpi for pHYs with a physical unit.
                dpi = image.info.get('dpi')
                image.verify()
        except (OSError, SyntaxError, ValueError, Image.DecompressionBombError):
            return Response({'detail': '留存的打印文件无法解析。'}, status=422)
        spec = {'width': width, 'height': height, 'dpi': None, 'size_cm': None}
        if isinstance(dpi, tuple) and len(dpi) == 2 and all(isinstance(axis, (int, float)) and axis > 0 for axis in dpi):
            spec.update(dpi=dpi, size_cm=[width * 2.54 / dpi[0], height * 2.54 / dpi[1]])
        response = HttpResponse(data, content_type='image/png')
        response['X-Print-Spec'] = json.dumps(spec)
        response['Content-Disposition'] = f'inline; filename="order-{order.reference}-print.png"'
        response['X-Content-Type-Options'] = 'nosniff'
        return response

    def update(self, request, *args, **kwargs):
        if set(request.data) - {"notes", "shipping_method", "tracking_number"}:
            raise serializers.ValidationError({"detail": "可修改客服备注或快递物流信息，付款和打印状态由业务服务更新。"})
        return super().update(request, *args, **kwargs)

class AuditViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = m.AuditLog.objects.all()
    serializer_class = s.AuditLogSerializer
    search_fields = ["actor_name", "action", "resource", "summary"]
    ordering_fields = ["created_at"]

class UserViewSet(AuditedViewSet):
    queryset = User.objects.prefetch_related("groups").order_by("id")
    serializer_class = s.UserSerializer
    permission_classes = [IsAdminUser, ModelPermissions, AccessAdministration]
    search_fields = ["username", "first_name", "email"]
    ordering_fields = ["id", "username", "date_joined"]
    http_method_names = ["get", "post", "patch", "head", "options"]
    def perform_update(self, serializer):
        super().perform_update(serializer)
        if serializer.instance.pk == self.request.user.pk and "password" in serializer.validated_data:
            update_session_auth_hash(self.request, serializer.instance)

class RoleViewSet(AuditedViewSet):
    queryset = Group.objects.prefetch_related("permissions").order_by("id")
    serializer_class = s.RoleSerializer
    permission_classes = [IsAdminUser, ModelPermissions, AccessAdministration]
    search_fields = ["name"]
    ordering_fields = ["id", "name"]
    def perform_destroy(self, instance):
        if instance.user_set.exists():
            raise serializers.ValidationError({"detail": "该角色仍关联管理员，请先调整账号角色。"})
        super().perform_destroy(instance)

class PermissionsView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        if not (request.user.is_superuser or request.user.has_perm("auth.view_group")):
            return Response(status=403)
        return Response(s.PermissionSerializer(s.manageable_permissions().order_by("content_type__model", "codename"), many=True).data)

@method_decorator(never_cache, name="dispatch")
class DashboardView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        models = [("brands", m.Brand), ("phone_models", m.PhoneModel), ("designs", m.DesignTemplate), ("graphics", m.Graphic), ("ai_styles", m.AIStyle), ("ai_examples", m.AIExample), ("plans", m.PricingPlan), ("orders", m.PrintOrder), ("customers", m.Customer)]
        counts = {key: model.objects.count() for key, model in models if request.user.has_perm(f"management_api.view_{model._meta.model_name}")}
        logs = m.AuditLog.objects.all()[:6] if request.user.has_perm("management_api.view_auditlog") else []
        from .ai_service import dashboard_status
        from .payments import configured_channel
        ai = dashboard_status()
        payment = configured_channel()
        return Response({
            "counts": counts, "activity": s.AuditLogSerializer(logs, many=True).data,
            "storefront_connected": True, "connected_resources": ["plans", "ai_styles", "ai_examples", "orders"],
            "payment": payment, "payments_connected": payment["provider"] in ("stripe", "airwallex") and payment["available"],
            "ai": ai, "ai_connected": ai["state"] in ("ok", "untested"),
        })

class UploadView(APIView):
    permission_classes = [IsAdminUser]
    def post(self, request):
        from PIL import Image, UnidentifiedImageError
        from .image_processing import normalized_image
        from .images import save_display_variants
        if not any(request.user.has_perm(f"management_api.{action}_{model}") for action in ("add", "change") for model in ("graphic", "designtemplate", "aistyle", "aiexample")):
            return Response(status=403)
        uploaded = request.FILES.get("file")
        if not uploaded or uploaded.size > 10 * 1024 * 1024:
            raise serializers.ValidationError({"file": "请上传不超过 10 MB 的 JPG / PNG / WebP 图片。"})
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("error", Image.DecompressionBombWarning)
                with Image.open(uploaded) as img:
                    if img.format not in ("JPEG", "PNG", "WEBP") or img.width * img.height > 20_000_000:
                        raise ValueError("Unsupported image")
                    img.load()
                    safe = normalized_image(img)
                    out = BytesIO()
                    safe.save(out, format="PNG")
        except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError, Image.DecompressionBombWarning):
            raise serializers.ValidationError({"file": "无法读取此图片；仅支持有效的 JPG / PNG / WebP，最多 2000 万像素。"})
        path = default_storage.save(f"uploads/{uuid.uuid4().hex}.png", ContentFile(out.getvalue()))
        previews = save_display_variants(path, safe)
        audit(request, "upload", "asset", summary="上传图库图片")
        url = default_storage.url(path)
        return Response({"path": url, "image_variants": {url: previews}}, status=201)

@never_cache
@api_view(["GET"])
@permission_classes([AllowAny])
@authentication_classes([])
def public_phone_models(request):
    from .store_catalog import store_models
    return Response(store_models(request.query_params))

@never_cache
@api_view(["GET"])
@permission_classes([AllowAny])
@authentication_classes([])
def public_catalog(request):
    from .images import image_variants
    from .ai_generation import generation_available
    from .ai_service import current_config
    from .customer_auth import signup_credits
    # Stable legacy indexes are never reassigned. This is an integration API, not a payment API.
    data = {
        "version": 2,
        "signupCredits": signup_credits(),
        "ai_generation_connected": generation_available(),
        "ai_provider": current_config().provider,
        "brands": s.BrandSerializer(m.Brand.objects.filter(active=True), many=True).data,
        "phone_models": s.PublicPhoneModelSerializer(m.PhoneModel.objects.filter(active=True, brand__active=True), many=True).data,
        "designs": s.DesignTemplateSerializer(m.DesignTemplate.objects.filter(active=True), many=True).data,
        "graphics": s.GraphicSerializer(m.Graphic.objects.filter(active=True), many=True).data,
        "ai_styles": list(m.AIStyle.objects.filter(active=True).values("code", "name", "name_zh", "description", "description_zh", "image_path")),
        "ai_examples": [
            {"code": example.code, "name": example.name, "name_zh": example.name_zh, "subject": example.subject, "subject_zh": example.subject_zh, "original_path": example.original_path,
             "results": [{"style_code": result.style.code, "image_path": result.image_path} for result in example.results.all() if result.style.active]}
            for example in m.AIExample.objects.filter(active=True, results__style__active=True).distinct().prefetch_related("results__style")
        ],
        "plans": s.PricingPlanSerializer(m.PricingPlan.objects.filter(active=True, kind__in=["print", "ai_monthly"]), many=True).data,
    }
    paths = [style["image_path"] for style in data["ai_styles"]]
    for example in data["ai_examples"]:
        paths.append(example["original_path"])
        paths.extend(result["image_path"] for result in example["results"])
    data["image_variants"] = image_variants(paths)
    return Response(data)
