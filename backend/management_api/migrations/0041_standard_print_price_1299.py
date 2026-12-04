from decimal import Decimal

from django.db import migrations


def update_standard_print_price(apps, schema_editor):
    pricing_plan = apps.get_model("management_api", "PricingPlan")
    pricing_plan.objects.using(schema_editor.connection.alias).filter(
        code="standard-print", kind="print", price=Decimal("10.00"),
    ).update(price=Decimal("12.99"))


class Migration(migrations.Migration):
    dependencies = [("management_api", "0040_merge_signup_credits_kiosk_photo")]
    operations = [migrations.RunPython(update_standard_print_price, migrations.RunPython.noop)]
