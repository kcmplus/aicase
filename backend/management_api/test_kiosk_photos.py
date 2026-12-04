import io
from datetime import timedelta

from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase
from django.utils import timezone
from PIL import Image

from .models import Device, DeviceProviderConnection, KioskPhotoTransfer


class KioskPhotoTests(TestCase):
    url = '/api/v1/store/kiosk-photos/'

    def setUp(self):
        cache.clear()
        connection = DeviceProviderConnection.objects.create(
            name='Test', shop_id='146', base_url='https://supplier.example')
        Device.objects.create(connection=connection, vendor_device_id='401', name='Kiosk')

    def create(self, device_id='401'):
        return self.client.post(self.url, {'device_id': device_id, 'shop_id': '146'},
                                content_type='application/json')

    def test_independent_clients_can_relay_one_private_photo(self):
        start = self.create()
        self.assertEqual(start.status_code, 201, start.content)
        self.assertEqual(start['Cache-Control'], 'no-store')
        upload, receive = (start.json()[key] for key in ('upload', 'receive'))
        phone = Client()
        phone_auth = {'HTTP_AUTHORIZATION': f'Bearer {upload}'}
        kiosk_auth = {'HTTP_AUTHORIZATION': f'Bearer {receive}'}
        self.assertEqual(phone.get(self.url+'receive/', **phone_auth).status_code, 404)
        self.assertEqual(self.client.get(self.url+'receive/', **kiosk_auth).status_code, 204)

        image = io.BytesIO()
        Image.new('RGB', (64, 48), 'pink').save(image, 'PNG')
        def upload_image():
            return SimpleUploadedFile('photo.png', image.getvalue(), 'image/png')

        self.assertEqual(phone.post(self.url+'upload/', {'photo': upload_image()},
                                    **kiosk_auth).status_code, 404)
        self.assertEqual(phone.post(self.url+'upload/', {'photo': upload_image()},
                                    **phone_auth).status_code, 204)
        self.assertEqual(phone.post(self.url+'upload/', {'photo': upload_image()},
                                    **phone_auth).status_code, 404)
        response = self.client.get(self.url+'receive/', **kiosk_auth)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'image/jpeg')
        self.assertEqual(response['Cache-Control'], 'no-store')
        with Image.open(io.BytesIO(response.content)) as received:
            self.assertEqual(received.size, (64, 48))
        self.assertEqual(self.client.delete(self.url+'receive/', **kiosk_auth).status_code, 204)
        self.assertEqual(self.client.get(self.url+'receive/', **kiosk_auth).status_code, 404)

    def test_expired_and_invalid_transfers_are_rejected(self):
        self.assertEqual(self.create(device_id='999').status_code, 404)
        session = self.create().json()
        auth = {'HTTP_AUTHORIZATION': f"Bearer {session['upload']}"}
        wrong_file = SimpleUploadedFile('photo.jpg', b'<html>', 'image/jpeg')
        self.assertEqual(self.client.post(self.url+'upload/', {'photo': wrong_file}, **auth).status_code, 400)
        KioskPhotoTransfer.objects.update(expires_at=timezone.now()-timedelta(seconds=1))
        auth = {'HTTP_AUTHORIZATION': f"Bearer {session['receive']}"}
        self.assertEqual(self.client.get(self.url+'receive/', **auth).status_code, 404)
        self.assertEqual(self.create().status_code, 201)
        self.assertEqual(KioskPhotoTransfer.objects.count(), 1)
