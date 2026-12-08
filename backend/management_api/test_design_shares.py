from datetime import timedelta
from io import BytesIO, StringIO
from uuid import UUID, uuid4

from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from PIL import Image

from design_shares.models import DesignShare


class DesignShareTests(TestCase):
    url = '/api/preview-shares'

    def setUp(self):
        cache.clear()
        self.addCleanup(cache.clear)
        self.owner = {'HTTP_AUTHORIZATION': f'Bearer {uuid4()}'}
        image = BytesIO()
        # Uncompressed RGB exercises valid requests above Django's usual 2.5 MiB request.body limit.
        Image.new('RGB', (1080, 1350), '#aabbcc').save(image, format='PNG', compress_level=0)
        self.png = image.getvalue()

    def put(self, data=None, content_type='image/png', **headers):
        return self.client.put(self.url, self.png if data is None else data, content_type=content_type,
                               **(headers or self.owner))

    def test_publish_view_restore_and_revoke(self):
        self.assertEqual(self.client.get(self.url, **self.owner).status_code, 404)
        created = self.put()
        self.assertEqual(created.status_code, 201)
        share_id = created.json()['id']
        self.assertNotEqual(str(UUID(share_id)), self.owner['HTTP_AUTHORIZATION'][7:])
        poster = f'{self.url}/{share_id}/poster.png'
        image = self.client.get(poster, HTTP_ACCEPT='image/png')
        self.assertEqual(image.content, self.png)
        self.assertEqual(image['Content-Type'], 'image/png')
        self.assertIn('no-store', image['Cache-Control'])
        head = self.client.head(poster)
        self.assertEqual(head.content, b'')
        self.assertEqual(head['Content-Length'], str(len(self.png)))
        expiry = DesignShare.objects.values_list('expires_at', flat=True).get()
        self.assertAlmostEqual((expiry-timezone.now()).total_seconds(), 86400, delta=10)
        self.assertEqual(self.client.get(self.url, **self.owner).json(), created.json())
        self.assertEqual(self.put().status_code, 200)
        self.assertEqual(DesignShare.objects.values_list('expires_at', flat=True).get(), expiry)

        # A public link is not a management key.
        other = {'HTTP_AUTHORIZATION': f'Bearer {share_id}'}
        self.assertEqual(self.client.get(self.url, **other).status_code, 404)
        self.assertEqual(self.client.delete(self.url, **other).status_code, 204)
        self.assertEqual(self.client.get(poster).status_code, 200)
        for _ in range(2):
            self.assertEqual(self.client.delete(self.url, **self.owner).status_code, 204)
        self.assertEqual(self.client.get(poster).status_code, 404)
        self.assertEqual(self.client.get(self.url, **self.owner).status_code, 404)

    def test_expiry_and_republish(self):
        old = self.put().json()['id']
        DesignShare.objects.filter(pk=old).update(expires_at=timezone.now())
        self.assertEqual(self.client.get(f'{self.url}/{old}/poster.png').status_code, 404)
        self.assertEqual(self.client.get(self.url, **self.owner).status_code, 404)
        recreated = self.put()
        self.assertEqual(recreated.status_code, 201)
        self.assertNotEqual(recreated.json()['id'], old)
        self.assertEqual(DesignShare.objects.count(), 1)
        self.assertEqual(self.client.get(f'{self.url}/{old}/poster.png').status_code, 404)

    def test_cleanup_removes_only_expired_posters(self):
        live = self.put().json()['id']
        expired = DesignShare.objects.create(owner_hash='a'*64, poster=b'x', expires_at=timezone.now())
        call_command('cleanup_ai_images', dry_run=True, stdout=StringIO())
        self.assertTrue(DesignShare.objects.filter(pk=expired.pk).exists())
        call_command('cleanup_ai_images', stdout=StringIO())
        self.assertTrue(DesignShare.objects.filter(pk=live).exists())
        self.assertFalse(DesignShare.objects.filter(pk=expired.pk).exists())

    def test_rejects_invalid_uploads_and_missing_management_key(self):
        self.assertEqual(self.client.put(self.url, b'', content_type='image/png').status_code, 401)
        self.assertEqual(self.put(b'x', HTTP_AUTHORIZATION='Bearer bad').status_code, 401)
        self.assertEqual(self.put(b'x', 'application/octet-stream').status_code, 415)
        self.assertEqual(self.put(b'x'*(5*1024*1024+1)).status_code, 413)
        wrong_size = BytesIO()
        Image.new('RGB', (2, 2)).save(wrong_size, format='PNG')
        for invalid in (self.png[:40], b'not an image', wrong_size.getvalue()):
            self.assertEqual(self.put(invalid).status_code, 422)
        self.assertFalse(DesignShare.objects.exists())
