from django.db import migrations, models


def update_existing_default(apps, schema_editor):
    config = apps.get_model('management_api', 'SMTPConfig')
    config.objects.using(schema_editor.connection.alias).filter(pk=1, signup_credits=1).update(
        signup_credits=10, revision=models.F('revision') + 1,
    )


class Migration(migrations.Migration):
    dependencies = [('management_api', '0038_merge_social_composition')]
    operations = [
        migrations.AlterField(
            model_name='smtpconfig',
            name='signup_credits',
            field=models.PositiveIntegerField(default=10),
        ),
        migrations.RunPython(update_existing_default, migrations.RunPython.noop),
    ]
