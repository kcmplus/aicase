from django.core.management.base import BaseCommand
from django.utils import timezone

from design_shares.models import DesignShare
from management_api.ai_images import TERMINAL_STATUSES, cleanup_expired_images
from management_api.models import AIRender, KioskPhotoTransfer


class Command(BaseCommand):
    help = 'Clear expired design shares, kiosk transfers and AI images while preserving AI tasks, usage and costs.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true', help='Count due images without changing data.')

    def handle(self, *args, **options):
        now = timezone.now()
        expired_transfers = KioskPhotoTransfer.objects.filter(expires_at__lte=now)
        expired_shares = DesignShare.objects.filter(expires_at__lte=now)
        if options['dry_run']:
            self.stdout.write(f'{expired_shares.count()} expired design shares due for cleanup (dry run).')
            count = AIRender.objects.filter(status__in=TERMINAL_STATUSES, image_expires_at__lte=now, image_deleted_at__isnull=True).count()
            self.stdout.write(f'{count} image pairs and {expired_transfers.count()} kiosk transfers due for cleanup (dry run).')
        else:
            expired_transfers.delete()
            expired_shares.delete()
            count = cleanup_expired_images(now=now)
            self.stdout.write(f'Cleared images for {count} expired tasks; call records and costs retained.')
