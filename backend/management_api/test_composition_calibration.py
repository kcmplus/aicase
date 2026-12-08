import json
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.core.management import CommandError, call_command
from django.test import SimpleTestCase, TestCase, override_settings
from django.utils import timezone
from PIL import Image, ImageDraw

from .ai_composition import RegionInput, overlaps, profile_key
from .composition_calibration import REFERENCE_NAMES, References, compare_reference, evaluate
from .composition_pixels import measure
from .models import Brand, Device, DeviceProduct, DeviceProviderConnection, PhoneModel, SupplierProduct


def shell_mask(camera=(40, 40, 118, 118), *, radius=42):
    alpha = Image.new('L', (320, 640))
    draw = ImageDraw.Draw(alpha)
    draw.rounded_rectangle((20, 20, 299, 619), radius=radius, fill=255)
    if camera:
        draw.rectangle(camera, fill=0)
    return alpha


def reference_record(name='iPhone 14', **overrides):
    return {
        'model_name': name, 'model_aliases': ['iPhone 14 Test Alias'],
        'body_mm': {'width': 70, 'height': 150}, 'magsafe_supported': False,
        'composition_config': {'blocked_zones': [
            {'name': 'rear_camera', 'left_pct': 7.14, 'top_pct': 3.33,
             'width_pct': 28.22, 'height_pct': 13.17},
        ]},
        'source_url': 'https://example.com/reference', **overrides,
    }


def save_mask(alpha, name='mask'):
    image = Image.new('RGBA', alpha.size, '#dde9ed')
    image.putalpha(alpha)
    buffer = BytesIO()
    image.save(buffer, format='PNG')
    return default_storage.save(f'supplier-templates/{name}.png', ContentFile(buffer.getvalue()))


class CompositionPixelTests(SimpleTestCase):
    def test_bounds_exclude_faint_bleed_and_detached_outline(self):
        alpha = shell_mask(camera=(75, 47, 200, 170))
        draw = ImageDraw.Draw(alpha)
        draw.line((0, 0, 319, 0), fill=255)
        draw.line((2, 4, 317, 4), fill=249)
        metrics = measure(alpha)
        self.assertEqual(metrics['case_px'], [20, 20, 300, 620])
        self.assertEqual(metrics['case_pct'], dict(x=6.25, y=3.13, width=87.5, height=93.74))
        self.assertIsNone(measure(Image.new('L', (100, 200), 249)))
        self.assertIsNone(measure(Image.new('L', (100, 200), 255)))

    def test_wide_opening_narrow_right_and_small_left(self):
        for camera, full_width in (
            ((50, 48, 187, 160), True),
            ((196, 48, 260, 160), True),
            ((40, 40, 118, 118), False),
        ):
            with self.subTest(camera=camera):
                metrics = measure(shell_mask(camera))
                self.assertEqual(metrics['full_width_avoid'], full_width)
                avoid = metrics['avoid'][0]
                if full_width:
                    self.assertEqual((avoid['x'], avoid['y'], avoid['width']), (0, 0, 100))
                self.assertFalse(overlaps(metrics['safe'], avoid))
                gap = metrics['safe']['y'] - (avoid['y'] + avoid['height'])
                self.assertGreaterEqual(gap, 1.25 * 600 / 640)

    def test_rounded_bottom_and_all_pixels_remain_in_mask(self):
        alpha = shell_mask(radius=104)
        metrics = measure(alpha)
        safe = metrics['safe']
        width, height = alpha.size
        x0, y0, x1, y1 = (
            round(safe['x'] * width / 100), round(safe['y'] * height / 100),
            round((safe['x'] + safe['width']) * width / 100),
            round((safe['y'] + safe['height']) * height / 100),
        )
        self.assertGreaterEqual(620 - y1, .045 * 600)
        self.assertGreaterEqual(x0 - 20, .06 * 280)
        self.assertGreaterEqual(300 - x1, .06 * 280)
        self.assertEqual(alpha.crop((x0, y0, x1, y1)).getextrema()[0], 255)

    def test_open_notch_and_inverted_hole_are_detected(self):
        notch = measure(shell_mask(camera=(80, 0, 214, 132)))
        self.assertTrue(notch['full_width_avoid'])
        self.assertIn('edge_cutout', {entry['kind'] for entry in notch['camera_openings_px_of_case']})
        upside_down = measure(shell_mask().transpose(Image.Transpose.FLIP_TOP_BOTTOM))
        self.assertIsNone(upside_down['camera_pct_of_case'])
        self.assertTrue(upside_down['lower_openings_px_of_case'])

    def test_alias_does_not_guess_nearby_generations(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            for path in REFERENCE_NAMES:
                (root / path).write_text(json.dumps([reference_record()]), encoding='utf-8')
            references = References(root)
            self.assertEqual(references.match('Apple iPhone 14 Test-Alias', '')[0]['model_name'], 'iPhone 14')
            self.assertEqual(references.match('iPhone 13', ''), (None, False))
            self.assertEqual(references.match('iPhone 14 Plus', ''), (None, False))

    def test_reference_mismatch_and_camera_deviation_are_reported(self):
        for body_width, severity in ((65, 'warning'), (60, 'mismatch')):
            with self.subTest(body_width=body_width):
                reference = reference_record(body_mm={'width': body_width, 'height': 150})
                metrics = measure(shell_mask(camera=(40, 45, 136, 206)))
                messages = []
                compare_reference(reference, metrics, lambda status, reason: messages.append((status, reason)))
                self.assertTrue(any(status == severity and '宽高比' in reason for status, reason in messages))
                self.assertGreater(metrics['camera_deviation_pp']['bottom'], 8)
                self.assertTrue(any(status == 'warning' and '镜头' in reason for status, reason in messages))

    def test_edge_cutout_uses_position_check_when_reference_is_available(self):
        alpha = shell_mask(camera=(80, 0, 214, 132))
        overlay = Image.new('RGBA', alpha.size, '#a5a5a5')
        model = PhoneModel(pk=77, name='iPhone 14', code='iphone-14')
        template = {'id': 'fixture', 'printWidth': 320, 'printHeight': 640, 'mask': '/unused-mask'}
        entry = model, 'standard', template, True, 'supplier', 'overlay', 'mask', 1
        for left, expected in ((22, 'pass'), (52, 'warning')):
            with self.subTest(reference_left=left):
                reference = reference_record(composition_config={'blocked_zones': [
                    {'name': 'rear_camera', 'left_pct': left, 'top_pct': 1, 'width_pct': 48, 'height_pct': 18},
                ]})
                with patch('management_api.composition_calibration.read_image', side_effect=[overlay, alpha]), \
                     patch('management_api.composition_calibration.suggestion', return_value={}):
                    references = type('Reference', (), {'match': lambda self, name, code: (reference, False)})()
                    row, _ = evaluate(entry, references, True)
                self.assertIn('edge_cutout', {item['kind'] for item in row['measurements']['camera_openings_px_of_case']})
                self.assertEqual(row['status'], expected, row['reasons'])
                self.assertEqual(row['confirmed'], expected == 'pass')


    def test_magnetic_ring_only_affects_its_own_profile(self):
        alpha = shell_mask()
        overlay = Image.new('RGBA', alpha.size, '#a5a5a5')
        # Exact official ellipse: .5 of shell width and .24 of shell height.
        ImageDraw.Draw(overlay).ellipse((90, 308, 230, 452), outline='white', width=8)
        reference = reference_record(
            magsafe_supported=True, magsafe_ring_pct={
                'center_x_pct': 50, 'center_y_pct': 60, 'outer_width_pct': 50, 'outer_height_pct': 24,
            },
        )
        model = PhoneModel(pk=77, name='iPhone 14', code='iphone-14')
        template = {'id': 'fixture', 'printWidth': 320, 'printHeight': 640, 'mask': '/unused-mask'}
        with patch('management_api.composition_calibration.read_image', side_effect=[overlay, alpha, overlay, alpha]), \
             patch('management_api.composition_calibration.suggestion', return_value={}):
            references = type('Reference', (), {'match': lambda self, name, code: (reference, False)})()
            normal, _ = evaluate((model, 'standard', template, True, 'supplier', 'a', 'b', 1), references, True)
            magnetic, _ = evaluate((model, 'magnetic', template, True, 'supplier', 'a', 'b', 2), references, True)
        self.assertEqual(normal['status'], 'pass', normal['reasons'])
        self.assertTrue(normal['confirmed'])
        self.assertEqual(magnetic['status'], 'warning')
        self.assertFalse(magnetic['confirmed'])
        self.assertIn('磁吸款含可见磁环', magnetic['new']['note'])
        self.assertEqual(magnetic['new']['safe'], normal['new']['safe'])
        self.assertIsNotNone(magnetic['image_safe'])
        payload = {key: value for key, value in magnetic['new'].items() if key != 'origin'}
        payload.update(revision=0, case_material='magnetic', template_id=template['id'])
        RegionInput(data=payload).is_valid(raise_exception=True)
        payload['avoid'] = [payload['safe']]
        self.assertFalse(RegionInput(data=payload).is_valid())


class CompositionCalibrationCommandTests(TestCase):
    def test_dry_run_stages_real_template_keys_and_apply_keeps_other_fields(self):
        with TemporaryDirectory() as folder, override_settings(MEDIA_ROOT=Path(folder) / 'media'):
            root = Path(folder)
            for path in REFERENCE_NAMES:
                (root / path).write_text(json.dumps([reference_record()]), encoding='utf-8')
            brand = Brand.objects.create(name='Apple', code='apple-calibration')
            model = PhoneModel.objects.create(name='iPhone 14', code='iphone-14-cali', brand=brand,
                                             composition_regions={'standard:generic': {'historic': True}})
            connection = DeviceProviderConnection.objects.create(
                name='Fixture', base_url='https://example.com', shop_id='104',
                api_key_ciphertext='unused', key_last_four='0000',
            )
            device = Device.objects.create(connection=connection, vendor_device_id='1', name='Fixture')
            records = []
            for index, material_label in enumerate(('普通款', '磁吸款', '普通款'), start=1):
                product = SupplierProduct.objects.create(
                    connection=connection, goods_id=str(index), name='Fixture', phone_model=model,
                    active=True, specs=[{'spec_name': '版本', 'spec_value': material_label}],
                )
                overlay = save_mask(shell_mask(), f'overlay-{index}')
                records.append(DeviceProduct.objects.create(
                    device=device, product=product, template_url='https://example.com/case.png',
                    template_imported_url='https://example.com/case.png',
                    template_image=overlay, template_mask='' if index == 3 else save_mask(shell_mask(), f'mask-{index}'),
                    template_width=320, template_height=640, stock=2, source_price=19, observed_at=timezone.now(),
                ))
            output = root / 'out'
            report_path = output / 'report.json'
            command = 'calibrate_composition_regions'
            options = {'reference_dir': root, 'output_dir': output, 'auto_confirm': True, 'verbosity': 0}

            call_command(command, **options)
            model.refresh_from_db()
            self.assertEqual(model.composition_revision, 0)
            self.assertEqual(model.composition_regions, {'standard:generic': {'historic': True}})
            rows = [row for row in json.loads(report_path.read_text(encoding='utf-8'))['entries']
                    if row['model_id'] == model.pk]
            self.assertEqual({row['status'] for row in rows}, {'pass', 'no_mask'})
            self.assertEqual(len(rows), 3)
            self.assertTrue((output / 'report.md').is_file())
            self.assertTrue((output / 'preview-001.png').is_file())
            with self.assertRaises(CommandError):
                call_command(command, '--apply', **options)
            call_command(command, '--apply', reviewed_report=report_path, **options)
            model.refresh_from_db()
            self.assertEqual(model.composition_revision, 1)
            self.assertEqual(model.composition_regions['standard:generic'], {'historic': True})
            for row in rows:
                key = profile_key(row['template_id'], row['case_material'])
                if row['status'] == 'pass':
                    self.assertEqual(model.composition_regions[key], row['new'])
                    self.assertTrue(model.composition_regions[key]['confirmed'])
                else:
                    self.assertNotIn(key, model.composition_regions)
            for record in records:
                current = DeviceProduct.objects.get(pk=record.pk)
                self.assertEqual(current.stock, record.stock)
                self.assertEqual(current.source_price, record.source_price)
                self.assertEqual(current.template_image, record.template_image)
                self.assertEqual(current.template_mask, record.template_mask)
            with self.assertRaises(CommandError):
                call_command(command, '--apply', reviewed_report=report_path, **options)
