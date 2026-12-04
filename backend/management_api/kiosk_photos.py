"""Short-lived, private photo relay between a phone and a public kiosk."""
import hashlib
import io
import secrets
from datetime import timedelta

from django.http import HttpResponse
from django.utils import timezone
from PIL import Image, ImageOps, UnidentifiedImageError
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import Device, KioskPhotoTransfer


class TransferStartThrottle(AnonRateThrottle):
    scope = 'kiosk-photo-start'
    rate = '10/min'


class TransferUploadThrottle(AnonRateThrottle):
    scope = 'kiosk-photo-upload'
    rate = '15/min'


def digest(token):
    return hashlib.sha256(token.encode('ascii')).hexdigest()


def credential(request):
    scheme, _, token = request.headers.get('Authorization', '').partition(' ')
    if scheme != 'Bearer' or len(token) != 43 or not token.isascii():
        raise NotFound('Photo link expired or unavailable.')
    return digest(token)


def live_transfers():
    return KioskPhotoTransfer.objects.filter(expires_at__gt=timezone.now())


class KioskPhotoAPI(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response['Cache-Control'] = 'no-store'
        return response


class StartKioskPhoto(KioskPhotoAPI):
    parser_classes = [JSONParser]
    throttle_classes = [TransferStartThrottle]

    def post(self, request):
        if not isinstance(request.data, dict):
            raise ValidationError('A device and shop are required.')
        device_id, shop_id = (request.data.get(key) for key in ('device_id', 'shop_id'))
        if any(not isinstance(value, str) or not value.isascii() or not value.isdecimal()
               or len(value) > 40 for value in (device_id, shop_id)):
            raise ValidationError('A valid device and shop are required.')
        stations = Device.objects.filter(vendor_device_id=device_id, connection__shop_id=shop_id,
                                         active=True, connection__active=True).values_list('pk', flat=True)[:2]
        if len(list(stations)) != 1:
            raise NotFound('This station is unavailable.')
        now = timezone.now()
        KioskPhotoTransfer.objects.filter(expires_at__lte=now).delete()
        upload, receive = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
        KioskPhotoTransfer.objects.create(
            upload_digest=digest(upload), receive_digest=digest(receive),
            expires_at=now + timedelta(minutes=5),
        )
        return Response({'upload': upload, 'receive': receive, 'expires_in': 300}, status=201)


def jpeg_bytes(photo):
    if not photo or photo.size > 5 * 1024 * 1024:
        raise ValidationError('Choose a JPEG, PNG or WebP image under 5 MB.')
    try:
        with Image.open(photo, formats=('JPEG', 'PNG', 'WEBP')) as image:
            if image.width * image.height > 20_000_000:
                raise ValidationError('Choose a smaller image.')
            image = ImageOps.exif_transpose(image)
            image.thumbnail((1200, 1200))
            output = io.BytesIO()
            image.convert('RGB').save(output, 'JPEG', quality=85)
            return output.getvalue()
    except (Image.DecompressionBombError, UnidentifiedImageError, OSError, ValueError):
        raise ValidationError('The photo could not be read.') from None


class UploadKioskPhoto(KioskPhotoAPI):
    parser_classes = [MultiPartParser]
    throttle_classes = [TransferUploadThrottle]

    def post(self, request):
        target = live_transfers().filter(upload_digest=credential(request), photo__isnull=True)
        if not target.exists():
            raise NotFound('Photo link expired or already used.')
        photo = jpeg_bytes(request.FILES.get('photo'))
        if not live_transfers().filter(upload_digest=credential(request), photo__isnull=True).update(photo=photo):
            raise NotFound('Photo link expired or already used.')
        return Response(status=204)


class ReceiveKioskPhoto(KioskPhotoAPI):
    def get(self, request):
        transfer = live_transfers().filter(receive_digest=credential(request)).values('photo').first()
        if transfer is None:
            raise NotFound('Photo link expired or unavailable.')
        if transfer['photo'] is None:
            return Response(status=204)
        return HttpResponse(bytes(transfer['photo']), content_type='image/jpeg')

    def delete(self, request):
        live_transfers().filter(receive_digest=credential(request)).delete()
        return Response(status=204)
