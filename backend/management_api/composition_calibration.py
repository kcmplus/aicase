"""Dry-run calibration of the editor's per-template composition profiles."""
import hashlib
import json
import math
import re
import unicodedata
from copy import copy
from pathlib import Path
from types import SimpleNamespace

from django.core.files.storage import default_storage
from django.utils.encoding import force_str
from PIL import Image
from rest_framework.exceptions import ValidationError

from .ai_composition import (
    RegionInput, chosen_regions, composition_snapshot, profile_key, rect,
    suggestion, template_choices,
)
from .case_materials import MATERIALS, stock_material
from .composition_pixels import measure, ring_evidence
from .models import DeviceProduct, PhoneModel
from .phone_templates import ASSET_ROOT, PHONE_TEMPLATES
from .store_catalog import stock_template

REFERENCE_NAMES = (
    '苹果机型尺寸与AI构图区域数据-谷歌抓取.json',
    '三星最新机型尺寸与AI构图区域数据-谷歌抓取.json',
)
REGION_FIELDS = ('safe', 'avoid', 'margin', 'source_url', 'note', 'confirmed')
STATUS_ORDER = {'pass': 0, 'warning': 1, 'mismatch': 2, 'no_mask': 3}
RING_FIELDS = ('center_x_pct', 'center_y_pct', 'outer_width_pct', 'outer_height_pct')


def normalized_name(name):
    # Normalize typography and brand prefixes without losing Plus, Pro, SE
    # generations or Ultra. Nearby names can use different camera molds.
    name = unicodedata.normalize('NFKC', name).casefold().replace('+', ' plus ')
    name = re.sub(r'^(apple|samsung|galaxy)\s*', '', name)
    name = re.sub(r'^galaxy\s*', '', name)
    return re.sub(r'[\W_]+', '', name)


class References:
    def __init__(self, directory):
        self.index = {}
        for name in REFERENCE_NAMES:
            rows = json.loads((directory / name).read_text(encoding='utf-8-sig'))
            if not isinstance(rows, list) or not rows:
                raise ValueError(f'参考文件应包含非空机型数组：{name}')
            for row in rows:
                canonical = normalized_name(row['model_name'])
                aliases = [row['model_name'], *row.get('model_aliases', [])]
                for alias in aliases:
                    self.index.setdefault(normalized_name(alias), {})[canonical] = row

    def match(self, name, code):
        by_name = self.index.get(normalized_name(name), {})
        by_code = self.index.get(normalized_name(code), {})
        # A code that contradicts an independently recognized name is ambiguous.
        hits = by_name | by_code
        return next(iter(hits.values())) if len(hits) == 1 else None, len(hits) > 1


def template_entries():
    """Enumerate backend choices and surface current records lacking valid masks."""
    models = list(PhoneModel.objects.select_related('brand').order_by('pk'))
    stocks_by_model = {}
    stocks = DeviceProduct.objects.select_related('product__phone_model').exclude(
        template_url='', template_image='', template_mask='',
    ).order_by('pk')
    for stock in stocks:
        stocks_by_model.setdefault(stock.product.phone_model_id, []).append(stock)

    def supplier_entry(model, stock, material, template, selectable):
        current = stock.template_imported_url == stock.template_url
        return (model, material, template, selectable, 'supplier', stock.template_image if current else '',
                stock.template_mask if current else '', stock.pk)

    model_names = {model.name for model in models}
    for model in models:
        linked = {stock.pk: stock for stock in stocks_by_model.get(model.pk, [])}
        for material in MATERIALS:
            choices = template_choices(model, material)
            reported = False
            for template in choices:
                stock_id = template.get('inventoryItemId')
                if stock_id:
                    yield supplier_entry(model, linked.pop(stock_id), material, template, True)
                else:
                    yield model, material, template, True, 'preset', template['overlay'], template['mask'], None
                reported = True
            for stock in list(linked.values()):
                if stock_material(stock) == material:
                    yield supplier_entry(model, stock, material, stock_template(stock), False)
                    linked.pop(stock.pk)
                    reported = True
            if not reported:
                yield model, material, None, False, 'missing', '', '', None
        for stock in linked.values():
            yield supplier_entry(model, stock, '', stock_template(stock), False)

    for stock in stocks_by_model.get(None, []):
        # No stable profile key exists until inventory has a model mapping.
        candidate = {
            'id': f'supplier-{stock.pk}', 'printWidth': stock.template_width,
            'printHeight': stock.template_height,
        }
        yield supplier_entry(None, stock, stock_material(stock), candidate, False)

    for template in PHONE_TEMPLATES:
        if template['model'] not in model_names:
            for material in MATERIALS:
                yield None, material, template, False, 'preset', template['overlay'], template['mask'], None


def read_image(path, origin, *, mask=False):
    if not path:
        return None
    if origin == 'preset':
        prefix = '/assets/phone-templates/'
        if not path.startswith(prefix):
            return None
        asset = (ASSET_ROOT / path.lstrip('/')).resolve()
        root = (ASSET_ROOT / prefix.lstrip('/')).resolve()
        if not asset.is_relative_to(root):
            return None
        open_file = asset.open
    else:
        open_file = lambda mode: default_storage.open(path, mode)
    try:
        with open_file('rb') as file, Image.open(file) as image:
            if (not 32 <= min(image.size) <= max(image.size) <= 4096
                    or image.width * image.height > 8_000_000 or getattr(image, 'n_frames', 1) != 1):
                return None
            if mask:
                return image.getchannel('A') if 'A' in image.getbands() else None
            return image.convert('RGBA')
    except (OSError, ValueError, Image.DecompressionBombError):
        return None


def numbers(data, fields):
    return isinstance(data, dict) and all(
        type(data.get(field)) in (float, int) and math.isfinite(data[field])
        for field in fields
    )


def compare_reference(reference, metrics, flag):
    body = reference.get('body_mm')
    left, top, right, bottom = metrics['case_px']
    measured_ratio = (right - left) / (bottom - top)
    metrics['case_width_height_ratio'] = round(measured_ratio, 5)
    if numbers(body, ('width', 'height')) and min(body['width'], body['height']) > 0:
        ratio = body['width'] / body['height']
        difference = abs(measured_ratio / ratio - 1) * 100
        metrics['official_width_height_ratio'] = round(ratio, 5)
        metrics['aspect_deviation_pct'] = round(difference, 2)
        if difference > 12:
            flag('mismatch', '壳体宽高比与参考机身偏差超过 12%。')
        elif difference > 6:
            flag('warning', '壳体宽高比与参考机身偏差超过 6%。')
    else:
        flag('warning', '参考机身长宽数据缺失。')

    data = reference.get('composition_config', {}).get('blocked_zones', [])
    fields = ('left_pct', 'top_pct', 'width_pct', 'height_pct')
    camera_zones = [zone for zone in data if isinstance(zone, dict) and 'camera' in zone.get('name', '').lower()]
    official = [zone for zone in camera_zones if numbers(zone, fields) and
                zone['width_pct'] > 0 and zone['height_pct'] > 0]
    camera = metrics['camera_pct_of_case']
    if not official:
        flag('warning', '参考资料缺少可比对的镜头遮挡区。')
    if official and camera:
        x = min(zone['left_pct'] for zone in official)
        y = min(zone['top_pct'] for zone in official)
        right = max(zone['left_pct'] + zone['width_pct'] for zone in official)
        bottom = max(zone['top_pct'] + zone['height_pct'] for zone in official)
        metrics['official_camera_pct_of_case'] = {
            'x': x, 'y': y, 'width': round(right - x, 2), 'height': round(bottom - y, 2),
        }
        differences = {
            'bottom': abs(camera['y'] + camera['height'] - bottom),
            'center_x': abs(camera['x'] + camera['width'] / 2 - (x + right) / 2),
            'center_y': abs(camera['y'] + camera['height'] / 2 - (y + bottom) / 2),
        }
        metrics['camera_deviation_pp'] = {axis: round(gap, 2) for axis, gap in differences.items()}
        if max(differences.values()) > 8:
            flag('warning', '镜头底边或中心与参考偏差超过 8 个百分点。')


def evaluate(entry, references, auto_confirm):
    model, material, template, selectable, origin, overlay_path, mask_path, stock_id = entry
    name = model.name if model else (template.get('model') or '未映射机型')
    template_id = template['id'] if template else ''
    old_default = suggestion(template if selectable or origin == 'preset' else None)
    row = {
        'model_id': model.pk if model else None, 'model_name': name, 'model_code': model.code if model else None,
        'case_material': material or None, 'template_id': template_id, 'source': origin, 'device_product_id': stock_id,
        'profile_key': profile_key(template_id, material) if material and template_id and (model or origin == 'preset') else None,
        'revision': model.composition_revision if model else None, 'selectable': selectable,
        'status': 'pass', 'reasons': [], 'confirmed': False, 'official_reference': None, 'measurements': None,
        'old_default': old_default, 'old_effective': old_default, 'new': None, 'image_safe': None,
        'asset_fingerprint': None,
    }
    if model and material and (selectable or template is None):
        row['old_effective'] = chosen_regions(model, template, material)

    def flag(status, reason):
        if STATUS_ORDER[status] > STATUS_ORDER[row['status']]:
            row['status'] = status
        row['reasons'].append(reason)

    reference, ambiguous = references.match(name, model.code if model else '')
    if reference:
        row['official_reference'] = {
            key: reference.get(key) for key in
            ('model_name', 'body_mm', 'source_url', 'source_tier', 'confidence', 'magsafe_supported')
        }
    else:
        flag('warning', '参考名称与别名匹配有歧义。' if ambiguous else '两份参考资料均未匹配到该机型。')
    reference_name = reference['model_name'] if reference else name
    if re.search(r'fold|flip|duo', normalized_name(reference_name)):
        flag('warning', '折叠屏或特殊形态，需人工判定壳体。')
    if not material:
        flag('warning', '供应商规格未明确标出普通款或磁吸款。')
    if not model:
        flag('warning', '模板尚未绑定数据库机型。')
    elif template and not selectable:
        flag('warning', '该记录不属于当前后台可选模板。')

    overlay = read_image(overlay_path, origin)
    alpha = read_image(mask_path, origin, mask=True)
    metrics = measure(alpha) if alpha else None
    if metrics is None:
        flag('no_mask', '缺少有效 Alpha 遮罩，无法实测可印壳体。')
        return row, overlay
    row['measurements'] = metrics
    digest = hashlib.sha256(alpha.tobytes())
    if overlay:
        digest.update(str(overlay.size).encode())
        digest.update(overlay.tobytes())
    row['asset_fingerprint'] = digest.hexdigest()
    overlay_available = overlay is not None
    if not overlay_available:
        flag('warning', '底图不可读，拼图仅展示遮罩。')
        overlay = Image.new('RGBA', alpha.size, '#dbe3ec')
        overlay.putalpha(alpha)
    elif abs((overlay.width / overlay.height) / (alpha.width / alpha.height) - 1) > .005:
        flag('mismatch', '底图与遮罩的画布比例不同，无法可靠叠合。')

    print_width, print_height = template['printWidth'], template['printHeight']
    if not print_width or not print_height or abs((print_width / print_height) / (alpha.width / alpha.height) - 1) > .005:
        flag('mismatch', '后台模板画布比例与遮罩不同。')
    if reference:
        compare_reference(reference, metrics, flag)
    camera = metrics['camera_pct_of_case']
    if camera is None:
        flag('warning', '壳体上半区无可辨识的镜头镂空。')
    elif camera['y'] + camera['height'] > 50:
        flag('warning', '镜头开孔跨过壳体中线，需复核。')
    edge_cutout = any(item['kind'] == 'edge_cutout' for item in metrics['camera_openings_px_of_case'])
    # Supplier masks often place the opening against the outer contour. Use
    # the measured position checks above when there is a comparable reference.
    if edge_cutout and 'camera_deviation_pp' not in metrics:
        flag('warning', '镜头开孔与壳体外缘连通，缺少可核对的镜头位置参考。')
    if metrics['lower_openings_px_of_case']:
        flag('warning', '壳体下半区存在明显缺口，需复核方向或壳型。')
    if metrics['safe'] is None:
        flag('warning', '在指定侧边和底边留白内找不到完整可见的安全矩形。')
    if material == 'magnetic' and reference and reference.get('magsafe_supported') is True:
        ring = reference.get('magsafe_ring_pct')
        if numbers(ring, RING_FIELDS) and overlay_available and row['status'] != 'mismatch':
            score = ring_evidence(overlay, alpha, metrics['case_px'], ring)
            metrics['magnetic_ring_score'] = score
            if score is None:
                flag('warning', '磁环参考坐标不可用，需人工确认。')
            elif score >= .55:
                flag('warning', '磁吸款含可见磁环，建议人工确认构图避让。')
        else:
            flag('warning', '磁吸款的底图或磁环参考坐标不可用，需人工确认。')
    if not (camera and metrics['safe'] and material and print_width and print_height):
        return row, overlay

    x, y, right, bottom = metrics['case_px']
    older = re.match(r'^iphone(?:[678x]|11|se)(?!\d)', normalized_name(reference_name))
    margin = 3.5 if older or (right - x) / (bottom - y) > .53 else 3
    source_url = (reference or {}).get('source_url') or ''
    if reference and not source_url.startswith('https://'):
        flag('warning', '参考链接缺失或未使用 HTTPS。')
        source_url = ''
    payload = {
        'revision': row['revision'] or 0, 'template_id': template_id, 'case_material': material,
        'safe': metrics['safe'], 'avoid': metrics['avoid'], 'margin': margin, 'source_url': source_url,
        'note': ' '.join(row['reasons'])[:500] or '按当前模板 Alpha 像素实测，并核对机型参考尺寸与镜头位置。',
        'confirmed': bool(auto_confirm and row['status'] == 'pass'),
    }
    try:
        serializer = RegionInput(data=payload)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data
        region = {field: validated[field] for field in REGION_FIELDS}
        region['origin'] = 'pixel_calibration'
        shadow = copy(model) if model else SimpleNamespace(name=name, composition_revision=0)
        shadow.composition_regions = {profile_key(template_id, material): region}
        snapshot = composition_snapshot(shadow, template, material, template_id)
        rect(snapshot['image_safe'])
    except ValidationError as exc:
        flag('warning', f'后端校验未通过：{force_str(exc.detail)}')
        return row, overlay
    row.update(new=region, image_safe=snapshot['image_safe'], confirmed=validated['confirmed'])
    return row, overlay
