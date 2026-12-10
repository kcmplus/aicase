"""Generate or apply reviewed, preview-only composition regions."""
import json
from collections import defaultdict
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from management_api.ai_composition import resolve_template
from management_api.composition_calibration import References, evaluate, template_entries
from management_api.composition_report import preview_tile, write_report
from management_api.models import PhoneModel
from management_api.phone_templates import ASSET_ROOT

REPO = ASSET_ROOT.parents[1]


class Command(BaseCommand):
    help = 'Measure case masks and compare phone references. Default: read-only database dry-run.'

    def add_arguments(self, parser):
        modes = parser.add_mutually_exclusive_group()
        modes.add_argument('--dry-run', action='store_true', help='Generate an inspection report without database writes.')
        modes.add_argument('--apply', action='store_true', help='Write only the passing profiles in a reviewed dry-run.')
        parser.add_argument('--reviewed-report', type=Path, help='Reviewed report.json required for --apply.')
        parser.add_argument('--auto-confirm', action='store_true', help='Mark pass profiles confirmed in the report and apply.')
        parser.add_argument('--reference-dir', type=Path, default=REPO.parent / '项目文档')
        parser.add_argument('--output-dir', type=Path, default=REPO / 'test-results' / 'composition-calibration')

    def handle(self, *args, **options):
        apply = options['apply']
        reviewed_path = options['reviewed_report']
        if apply != bool(reviewed_path):
            raise CommandError('--apply 与 --reviewed-report 必须一起使用。')
        try:
            references = References(options['reference_dir'])
            reviewed = json.loads(reviewed_path.read_text(encoding='utf-8')) if apply else None
        except (OSError, ValueError, KeyError, TypeError) as exc:
            raise CommandError(f'无法读取机型参考或验收报告：{exc}') from exc
        tiles, rows = [], []
        for entry in template_entries():
            row, overlay = evaluate(entry, references, options['auto_confirm'])
            rows.append(row)
            if not apply and (overlay is not None or row['template_id']):
                tiles.append(preview_tile(row, overlay))
        report = {'version': 1, 'auto_confirm': options['auto_confirm'], 'entries': rows}
        if apply:
            if reviewed != report:
                raise CommandError('模板像素、参考结果、当前配置或确认参数已变化，请重新 dry-run 并验收。')
            count = self.apply_passing(rows)
            self.stdout.write(f'已写入 {count} 个构图配置。')
            return
        directory = options['output_dir'].resolve()
        write_report(directory, report, tiles)
        self.stdout.write(f'已生成 {len(rows)} 条 dry-run 核对记录。输出目录 {directory}')

    @staticmethod
    @transaction.atomic
    def apply_passing(rows):
        updates = defaultdict(list)
        for row in rows:
            if row['status'] == 'pass' and row['selectable'] and row['new']:
                updates[row['model_id']].append(row)
        count = 0
        for pk, profiles in sorted(updates.items()):
            model = PhoneModel.objects.select_for_update().filter(pk=pk).first()
            if not model or model.composition_revision != profiles[0]['revision']:
                raise CommandError('机型或构图版本已变化，请重新 dry-run。')
            regions = dict(model.composition_regions)
            for row in profiles:
                resolve_template(model, row['case_material'], row['template_id'])
                key = row['profile_key']
                if regions.get(key) != row['new']:
                    regions[key] = row['new']
                    count += 1
            if regions != model.composition_regions:
                changed = PhoneModel.objects.filter(pk=pk, composition_revision=model.composition_revision).update(
                    composition_regions=regions, composition_revision=model.composition_revision + 1,
                )
                if not changed:
                    raise CommandError('构图版本已变化，请重新 dry-run。')
        return count
