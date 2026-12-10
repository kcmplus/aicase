"""Render portable evidence for composition calibration review."""
import json
import math
import textwrap
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from .case_materials import LABELS
from .composition_calibration import STATUS_ORDER


def font(size):
    for path in (Path('C:/Windows/Fonts/msyh.ttc'),
                 Path('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')):
        if path.is_file():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size)


def boxes_on_canvas(region, canvas):
    x, y, width, height = canvas
    return (x + width * region['x'] / 100, y + height * region['y'] / 100,
            x + width * (region['x'] + region['width']) / 100,
            y + height * (region['y'] + region['height']) / 100)


def dashed(draw, box, color):
    left, top, right, bottom = box
    for y in (top, bottom):
        for x in range(round(left), round(right), 10):
            draw.line((x, y, min(x + 5, right), y), fill=color, width=2)
    for x in (left, right):
        for y in range(round(top), round(bottom), 10):
            draw.line((x, y, x, min(y + 5, bottom)), fill=color, width=2)


def preview_tile(row, overlay):
    tile = Image.new('RGBA', (308, 424), '#f1f5f9')
    draw = ImageDraw.Draw(tile)
    name = textwrap.shorten(row['model_name'], width=29, placeholder='…')
    draw.text((14, 10), name, fill='#111827', font=font(20))
    draw.text((14, 39), f"{LABELS.get(row['case_material'], '款式未知')}  ·  {row['status']}",
              fill='#334155', font=font(14))
    template = row['template_id'] or '—'
    draw.text((14, 396), textwrap.shorten(template, width=36, placeholder='…'), fill='#334155', font=font(12))
    if overlay is None:
        draw.text((14, 198), '缺少可读模板底图', fill='#475569', font=font(16))
        return tile

    overlay.thumbnail((280, 315), Image.Resampling.LANCZOS)
    x, y = (tile.width - overlay.width) // 2, 65 + (315 - overlay.height) // 2
    canvas = x, y, overlay.width, overlay.height
    draw.rectangle((x, y, x + overlay.width - 1, y + overlay.height - 1), fill='#e2e8f0')
    tile.alpha_composite(overlay, (x, y))
    region = row['new']
    if region:
        layer = Image.new('RGBA', tile.size)
        marks = ImageDraw.Draw(layer)
        for avoid in region['avoid']:
            marks.rectangle(boxes_on_canvas(avoid, canvas), fill=(248, 50, 58, 65), outline='#dc2029', width=2)
        safe = region['safe']
        marks.rectangle(boxes_on_canvas(safe, canvas), fill=(36, 196, 99, 45), outline='#137a45', width=2)
        margin = region['margin']
        subject = dict(x=safe['x'] + margin, y=safe['y'] + margin,
                       width=safe['width'] - 2 * margin, height=safe['height'] - 2 * margin)
        dashed(marks, boxes_on_canvas(subject, canvas), '#094f36')
        tile.alpha_composite(layer)
    return tile


def write_montages(tiles, directory):
    names = []
    for start in range(0, len(tiles), 12):
        group = tiles[start:start + 12]
        columns = min(len(group), 4)
        height = math.ceil(len(group) / columns) * 436 + 44
        page = Image.new('RGB', (columns * 320 + 12, height), '#dbe4ef')
        ImageDraw.Draw(page).text((12, 12), '红框 镜头避让   绿框 主体安全区   绿虚线 AI 主体框',
                                  fill='#172434', font=font(15))
        for offset, tile in enumerate(group):
            page.paste(tile, (12 + offset % columns * 320, 44 + offset // columns * 436))
        name = f'preview-{start // 12 + 1:03}.png'
        page.save(directory / name)
        names.append(name)
    return names


def region_text(region):
    if not region:
        return '—'
    def coordinates(rectangle):
        return '/'.join(f'{rectangle[key]:.2f}' for key in ('x', 'y', 'width', 'height'))
    avoid = '；'.join(coordinates(zone) for zone in region['avoid']) or '—'
    return f"{coordinates(region['safe'])}<br>避让 {avoid}<br>margin {region['margin']}"


def write_report(directory, report, tiles):
    directory.mkdir(parents=True, exist_ok=True)
    previews = write_montages(tiles, directory)
    rows = report['entries']
    counts = Counter(row['status'] for row in rows)
    text = ['# 手机壳 AI 构图校准', '',
            '本报告来自 dry-run。壳体和矩形按底图画布测量，镜头比对以壳体为坐标。矩形顺序为 x / y / 宽 / 高，单位为百分比。'
            '预置模板在底图与遮罩分辨率不同时按画布百分比对齐。', '',
            f"数据库机型 {len({row['model_id'] for row in rows if row['model_id']})} 个，"
            f"供应商模板记录 {len({row['device_product_id'] for row in rows if row['device_product_id']})} 条，"
            f"共 {len(rows)} 行。" + '　'.join(f'{status} {counts[status]}' for status in STATUS_ORDER),
            '',
            '预览中的虚线表示安全区按 margin 内缩后的画布坐标。JSON 同时记录映射到 1024×1536 生图后的 image_safe。'
            '只有当前可选且状态为 pass 的条目可通过本命令入库。', '',
            ' | '.join(f'[{name}]({name})' for name in previews) or '没有可展示的模板底图。',
            '', '| 机型 · 款式 | 模板 ID | 实测与参考差异 | 旧默认 | 当前生效值 | 新校准 | 状态及原因 |',
            '|---|---|---|---|---|---|---|']
    for row in rows:
        metrics = row['measurements'] or {}
        reference = row['official_reference']
        comparison = '—'
        if reference:
            comparison = f"{reference['model_name']}（{reference['confidence'] or '未标级别'}）"
        if 'aspect_deviation_pct' in metrics:
            comparison += (f"<br>宽高比 {metrics['case_width_height_ratio']:.5f} / "
                           f"{metrics['official_width_height_ratio']:.5f}，偏差 {metrics['aspect_deviation_pct']:.2f}%")
        if 'camera_deviation_pp' in metrics:
            delta = metrics['camera_deviation_pp']
            comparison += (f"<br>镜头偏差（百分点）底边 {delta['bottom']:.2f}，"
                           f"横向中心 {delta['center_x']:.2f}，纵向中心 {delta['center_y']:.2f}")
        reasons = '<br>'.join(row['reasons']) or '通过'
        cells = [f"{row['model_name']} · {LABELS.get(row['case_material'], '款式未知')}",
                 row['template_id'] or '—', comparison, region_text(row['old_default']),
                 region_text(row['old_effective']), region_text(row['new']), f"{row['status']}<br>{reasons}"]
        text.append('| ' + ' | '.join(str(cell).replace('|', '\\|').replace('\n', ' ') for cell in cells) + ' |')
    (directory / 'report.md').write_text('\n'.join(text) + '\n', encoding='utf-8')
    (directory / 'report.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
