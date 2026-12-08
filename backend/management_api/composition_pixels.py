"""Measure preview geometry using only pixels already present in a template mask."""
import math
import re
from collections import Counter

from PIL import Image, ImageChops, ImageDraw, ImageOps

ALPHA_THRESHOLD = 250
METRIC_SCALE = 10_000
SOLID_RUN = re.compile(b'\xff+')


def solid_alpha(alpha):
    return alpha.point(lambda value: 255 if value >= ALPHA_THRESHOLD else 0)


def isolate(mask, seed):
    filled = mask.copy()
    ImageDraw.floodfill(filled, seed, 128)
    return filled.point(lambda value: 255 if value == 128 else 0)


def case_component(alpha):
    """Anchor on the broad central back of the shell, discarding detached marks."""
    mask = solid_alpha(alpha)
    center = mask.crop((0, mask.height // 2, mask.width, mask.height // 2 + 1))
    spans = list(SOLID_RUN.finditer(center.tobytes()))
    if not spans:
        return None
    span = max(spans, key=lambda run: run.end() - run.start())
    case = isolate(mask, ((span.start() + span.end()) // 2, mask.height // 2))
    visible = case.histogram()[255]
    if visible == mask.width * mask.height or visible < mask.width * mask.height * .2:
        return None
    return case


def components(mask):
    """Label four-connected foreground runs in a single scan of the mask."""
    pixels = mask.tobytes()
    parents, runs = [], []
    previous = []

    def root(index):
        while parents[index] != index:
            parents[index] = parents[parents[index]]
            index = parents[index]
        return index

    for y in range(mask.height):
        offset = y * mask.width
        current = []
        cursor = 0
        for match in SOLID_RUN.finditer(pixels, offset, offset + mask.width):
            left, right = match.start() - offset, match.end() - offset
            index = len(runs)
            parents.append(index)
            runs.append((left, right, y))
            current.append((left, right, index))
            while cursor < len(previous) and previous[cursor][1] <= left:
                cursor += 1
            neighbor = cursor
            while neighbor < len(previous) and previous[neighbor][0] < right:
                parents[root(previous[neighbor][2])] = root(index)
                neighbor += 1
        previous = current

    bounds = {}
    for index, (left, right, y) in enumerate(runs):
        component = root(index)
        x0, y0, x1, y1, area = bounds.get(component, (left, y, right, y + 1, 0))
        bounds[component] = (min(left, x0), y0, max(right, x1), max(y + 1, y1), area + right - left)
    for x0, y0, x1, y1, area in bounds.values():
        yield (x0, y0, x1, y1), area


def union(boxes):
    return (min(box[0] for box in boxes), min(box[1] for box in boxes),
            max(box[2] for box in boxes), max(box[3] for box in boxes))


def camera_openings(case):
    """Measure closed holes and substantial asymmetric cutouts open to the edge.

    The opposite end supplies the visible contour for edge-connected notches.
    Arc-sized differences are filtered; edge notches remain review items.
    """
    width, height = case.size
    padded = ImageOps.expand(case, border=1)
    exterior = isolate(padded, (0, 0)).crop((1, 1, width + 1, height + 1))
    enclosed = ImageOps.invert(ImageChops.lighter(case, exterior))
    edges = ImageChops.subtract(ImageOps.flip(case), case)
    edges = ImageChops.darker(edges, exterior)
    found = []
    for kind, openings in (('enclosed', enclosed), ('edge_cutout', edges)):
        for (x0, y0, x1, y1), area in components(openings):
            bw, bh = x1 - x0, y1 - y0
            if kind == 'enclosed':
                significant = bw >= .015 * width and bh >= .012 * height and area >= .00035 * width * height
            else:
                significant = bw >= .045 * width and bh >= .022 * height and area >= .002 * width * height
            if significant:
                found.append(((x0, y0, x1, y1), kind))
    return found


def percent_rect(box, size, *, outward=False):
    """Quantize edges before taking differences, keeping coverage after rounding."""
    start = math.floor if outward else math.ceil
    end = math.ceil if outward else math.floor
    left, top, right, bottom = (
        convert(bound * METRIC_SCALE / extent)
        for convert, bound, extent in zip((start, start, end, end), box, size * 2)
    )
    return dict(x=left / 100, y=top / 100, width=(right - left) / 100, height=(bottom - top) / 100)


def avoid_box(camera, case_box, canvas_width):
    x, y, right, bottom = case_box
    width, height = right - x, bottom - y
    cx, cy, cr, cb = camera
    padx, pady = math.ceil(width * .0175), math.ceil(height * .0175)
    # A continuous head-sized area is needed alongside the expanded opening.
    remaining_right = width - min(width, cr + padx)
    full_row = cr - cx >= .45 * width or remaining_right < .40 * width
    left, top = max(x, x + cx - padx), max(y, y + cy - pady)
    right = min(right, x + cr + padx)
    bottom = min(bottom, y + cb + pady)
    return ((0, 0, canvas_width, bottom) if full_row else (left, top, right, bottom)), full_row


def safe_box(case, first_row):
    """Find a clear rectangle at the intended bottom inset and scan its full area."""
    width, height = case.size
    first_row = max(first_row, 0)
    bottom_min = math.ceil(height * .94)
    bottom_target = math.floor(height * .95)
    best = None
    for inset in (.06, .075, .09):
        x = math.ceil(width * inset)
        right = width - x
        if right <= x or first_row >= bottom_target:
            continue
        band = ImageOps.invert(case.crop((x, first_row, right, bottom_target)))
        end = bottom_target
        while end >= bottom_min and end > first_row and band.crop((0, end - first_row - 1, band.width, end - first_row)).getbbox():
            end -= 1
        if end < bottom_min or end <= first_row:
            continue
        hidden = band.crop((0, 0, band.width, end - first_row)).getbbox()
        start = first_row + hidden[3] if hidden else first_row
        area = (right - x) * (end - start)
        if area > 0 and (best is None or area > best[0]):
            best = area, (x, start, right, end)
    return best[1] if best else None


def measure(alpha):
    component = case_component(alpha)
    if component is None:
        return None
    bounds = component.getbbox()
    x, y, right, bottom = bounds
    case = component.crop(bounds)
    openings = camera_openings(case)
    top = [(box, kind) for box, kind in openings if box[1] + box[3] < case.height]
    lower = [box for box, _ in openings if box[1] + box[3] >= case.height]
    camera = union([box for box, _ in top]) if top else None
    avoid, full_row, first_row = [], False, 0
    if camera:
        blocked, full_row = avoid_box(camera, bounds, alpha.width)
        avoid = [percent_rect(blocked, alpha.size, outward=True)]
        blocked_bottom = round((avoid[0]['y'] + avoid[0]['height']) * 100)
        first_row = math.ceil(blocked_bottom * alpha.height / METRIC_SCALE + .0125 * case.height - y)
    safe = safe_box(case, first_row)
    return {
        'canvas_px': list(alpha.size),
        'case_px': list(bounds),
        'case_pct': percent_rect(bounds, alpha.size),
        'camera_pct_of_case': percent_rect(camera, case.size, outward=True) if camera else None,
        'camera_openings_px_of_case': [
            {'bounds': list(box), 'kind': kind} for box, kind in top
        ],
        'lower_openings_px_of_case': [list(box) for box in lower],
        'full_width_avoid': full_row,
        'avoid': avoid,
        'safe': percent_rect((x + safe[0], y + safe[1], x + safe[2], y + safe[3]), alpha.size)
        if safe else None,
    }


def ring_evidence(overlay, alpha, bounds, ring):
    """Check for coherent overlay contrast along the reference ellipse on visible mask pixels."""
    x, y, right, bottom = bounds
    width, height = right - x, bottom - y
    cx = x + width * ring['center_x_pct'] / 100
    cy = y + height * ring['center_y_pct'] / 100
    rx = width * ring['outer_width_pct'] / 200
    ry = height * ring['outer_height_pct'] / 200
    if min(rx, ry) <= 0:
        return None
    overlay = overlay.resize(alpha.size, Image.Resampling.LANCZOS)
    pixels, mask = overlay.load(), alpha.load()

    def sample(dx, dy, scale):
        px, py = round(cx + dx * rx * scale), round(cy + dy * ry * scale)
        if not (0 <= px < alpha.width and 0 <= py < alpha.height) or mask[px, py] < ALPHA_THRESHOLD:
            return None
        r, g, b, a = pixels[px, py]
        return (r * a / 255, g * a / 255, b * a / 255, a)

    best = 0
    for scale in (.82, .88, .94, 1, 1.06, 1.12):
        hits = Counter()
        for idx in range(72):
            angle = 2 * math.pi * idx / 72
            direction = math.cos(angle), math.sin(angle)
            inside = sample(*direction, scale - .10)
            line = sample(*direction, scale)
            outside = sample(*direction, scale + .10)
            if inside is None or line is None or outside is None or line[3] < 96:
                continue
            if any(abs(a - c) <= 28 and abs(b - (a + c) / 2) >= 28
                   for a, b, c in zip(inside, line, outside)):
                hits[idx // 18] += 1
        if min(hits[q] for q in range(4)) >= 7:
            best = max(best, sum(hits.values()))
    return round(best / 72, 2)
