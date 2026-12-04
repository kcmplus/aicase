from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('management_api', '0038_merge_social_composition')]

    operations = [
        migrations.CreateModel(
            name='KioskPhotoTransfer',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('upload_digest', models.CharField(max_length=64, unique=True)),
                ('receive_digest', models.CharField(max_length=64, unique=True)),
                ('expires_at', models.DateTimeField(db_index=True)),
                ('photo', models.BinaryField(editable=False, null=True)),
            ],
        ),
    ]
