import hashlib
import re
import struct
from datetime import timedelta
from io import BytesIO

from django.db.models.functions import Length
from django.http import HttpResponse
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe
from PIL import Image
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import DesignShare


MAX_BYTES = 5 * 1024 * 1024
POSTER_SIZE = (1080, 1350)
OWNER = re.compile(r'Bearer ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})')


class ShareWriteThrottle(AnonRateThrottle):
    scope = 'design-share-create'
    rate = '20/min'

    def allow_request(self, request, view):
        return request.method != 'PUT' or super().allow_request(request, view)


def valid_poster(data):
    try:
        with Image.open(BytesIO(data), formats=['PNG']) as image:
            if image.size != POSTER_SIZE or image.is_animated:
                return False
            image.verify()
        # verify() checks chunk integrity; load() also checks the compressed pixels.
        with Image.open(BytesIO(data), formats=['PNG']) as image:
            image.load()
    except (OSError, ValueError, SyntaxError, EOFError, IndexError, struct.error, Image.DecompressionBombError):
        return False
    return True


@never_cache
@api_view(['GET', 'PUT', 'DELETE'])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([ShareWriteThrottle])
def manage_share(request):
    match = OWNER.fullmatch(request.headers.get('Authorization', ''))
    if not match:
        return Response(status=401, headers={'WWW-Authenticate': 'Bearer'})

    digest = hashlib.sha256(match[1].encode('ascii')).hexdigest()
    owned = DesignShare.objects.filter(owner_hash=digest)
    if request.method == 'DELETE':
        owned.delete()
        return Response(status=204)

    now = timezone.now()
    current_id = owned.filter(expires_at__gt=now).values_list('id', flat=True).first()
    if current_id:
        return Response({'id': str(current_id)})
    if request.method != 'PUT':
        return Response(status=404)
    if request.content_type != 'image/png':
        return Response(status=415)
    poster = request.read(MAX_BYTES + 1)
    if len(poster) > MAX_BYTES:
        return Response(status=413)
    if not valid_poster(poster):
        return Response(status=422)

    owned.filter(expires_at__lte=now).delete()
    share, created = DesignShare.objects.only('id').get_or_create(
        owner_hash=digest, defaults={'poster': poster, 'expires_at': now + timedelta(hours=24)},
    )
    return Response({'id': str(share.id)}, status=201 if created else 200)


@never_cache
@require_safe
def shared_poster(request, share_id):
    live = DesignShare.objects.filter(pk=share_id, expires_at__gt=timezone.now())
    if request.method == 'HEAD':
        size = live.annotate(size=Length('poster')).values_list('size', flat=True).first()
        body = b''
    else:
        body = live.values_list('poster', flat=True).first()
        size = len(body) if body is not None else None
    if size is None:
        return HttpResponse(status=404)
    return HttpResponse(body, content_type='image/png', headers={
        'Content-Length': str(size), 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex',
    })
