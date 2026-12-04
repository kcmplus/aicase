#!/usr/bin/env bash
# Provision a new dev site on the Debian 12 production host.
# Stage the old dev environment and the dev Actions public key in a root-only directory first.
set -Eeuo pipefail
[[ $EUID -eq 0 && $# -eq 2 ]] || { echo 'Usage: bootstrap.sh /absolute/backend.env /absolute/ci.pub' >&2; exit 2; }
env_source=$(realpath -e "$1")
ci_key=$(realpath -e "$2")
ssh-keygen -lf "$ci_key" >/dev/null
cd "$(dirname "$0")"
domain=devpopomoshop.chunpat.cc
config=/etc/aicase-dev
state=/var/lib/aicase-dev
base=/opt/aicase-dev
home_dir=/var/lib/aicase-dev-login
vhost="/www/server/panel/vhost/nginx/$domain.conf"
[[ ! -e $base && ! -e $state && ! -e $config && ! -e $vhost && ! -e $home_dir ]]
! id aicase-dev >/dev/null 2>&1 || exit 1
for tool in certbot nginx pg_dump pg_restore sudo visudo flock; do command -v "$tool" >/dev/null; done
nginx -t
if grep -Eq 'server_name[^;]*devpopomoshop\.chunpat\.cc([[:space:];]|$)' /www/server/panel/vhost/nginx/*.conf; then
    echo 'The dev hostname already has a virtual host.' >&2
    exit 1
fi
[[ -z $(ss -ltnH 'sport = :18011') ]]
useradd --system --no-create-home --home-dir "$home_dir" --shell /bin/bash aicase-dev
install -d -m 755 "$home_dir" "$home_dir/.ssh" /usr/local/lib/aicase-dev
awk 'NR==1 && $1 ~ /^ssh-/ && NF >= 2 { print "restrict,command=\"/usr/local/lib/aicase-dev/receive.sh\" " $1 " " $2; valid=1 } END { if (!valid || NR!=1) exit 1 }' "$ci_key" > "$home_dir/.ssh/authorized_keys"
chmod 644 "$home_dir/.ssh/authorized_keys"
install -m 755 deploy.sh receive.sh /usr/local/lib/aicase-dev/
install -d -m 755 -o aicase-dev -g aicase-dev "$base" "$base/releases" "$state" "$state/media"
install -d -m 700 -o aicase-dev -g aicase-dev "$state/backups"
install -d -m 755 "$state/acme"
install -d -m 750 -g aicase-dev "$config"
install -m 640 -g aicase-dev "$env_source" "$config/backend.env"
python3 - <<'PY'
from pathlib import Path
import subprocess
path = Path('/etc/aicase-dev/backend.env')
old, new = 'aicase.chunpat.cc', 'devpopomoshop.chunpat.cc'
lines = path.read_text().splitlines(keepends=True)
public_keys = {'DJANGO_ALLOWED_HOSTS', 'DJANGO_CSRF_TRUSTED_ORIGINS', 'SUPPLIER_ORDER_PUBLIC_URL'}
def site_setting(line):
    key = line.partition('=')[0]
    if key == 'DJANGO_CSRF_TRUSTED_ORIGINS':
        return line.replace('https://' + old, 'https://' + old + ',https://' + new)
    return line.replace(old, new) if key in public_keys else line
path.write_text(''.join(site_setting(line) for line in lines))
values = dict(line.rstrip('\n').split('=', 1) for line in lines if line.strip() and not line.startswith('#'))
assert values['POSTGRES_DB'] == values['POSTGRES_USER'] == 'aicase_dev'
assert values['POSTGRES_HOST'] == '127.0.0.1' and values['POSTGRES_PORT'] == '5432'
def sql(statement):
    return subprocess.check_output(['runuser', '-u', 'postgres', '--', 'psql', '-XAtq', '-v', 'ON_ERROR_STOP=1'], input=statement, text=True).strip()
if sql("SELECT 1 FROM pg_roles WHERE rolname='aicase_dev'") or sql("SELECT 1 FROM pg_database WHERE datname='aicase_dev'"):
    raise SystemExit('Target dev role or database already exists.')
password = values['POSTGRES_PASSWORD'].replace("'", "''")
sql(f"CREATE ROLE aicase_dev LOGIN PASSWORD '{password}';")
sql("CREATE DATABASE aicase_dev OWNER aicase_dev;")
PY
install -m 644 aicase-dev*.service aicase-dev*.timer /etc/systemd/system/
install -m 644 nginx.locations.conf "$config/nginx.locations.conf"
install -o aicase-dev -g aicase-dev -m 644 /dev/null "$state/deploying"
sudoers=$(mktemp)
trap 'rm -f "$sudoers"' EXIT
{
    for action in start stop restart; do echo "aicase-dev ALL=(root) NOPASSWD: /usr/bin/systemctl $action aicase-dev"; done
    for task in supplier-orders inventory ai-cleanup; do echo "aicase-dev ALL=(root) NOPASSWD: /usr/bin/systemctl stop aicase-dev-$task.service"; done
} > "$sudoers"
visudo -cf "$sudoers"
install -m 440 "$sudoers" /etc/sudoers.d/aicase-dev-release
systemctl daemon-reload
cat > "$vhost" <<'NGINX'
server {
    listen 80;
    server_name devpopomoshop.chunpat.cc;
    location ^~ /.well-known/acme-challenge/ { root /var/lib/aicase-dev/acme; }
    location / { return 503; }
}
NGINX
nginx -t && nginx -s reload
certbot certonly --webroot -w "$state/acme" -d "$domain" --non-interactive --agree-tos --register-unsafely-without-email --keep-until-expiring
install -m 644 nginx.site.conf "$vhost"
nginx -t && nginx -s reload
echo 'Restore and verify the old dev database, media and release before starting the API and timers.'
