#!/usr/bin/env bash
# Forced command for the CI public key. Only a verified release is accepted.
set -Eeuo pipefail
umask 077
[[ ${SSH_ORIGINAL_COMMAND:-} =~ ^deploy\ ([0-9]+-[0-9]+-[0-9a-f]{40})\ ([0-9a-f]{64})$ ]] || exit 2
release_id=${BASH_REMATCH[1]}
digest=${BASH_REMATCH[2]}
incoming=$(mktemp -d)
trap 'rm -rf -- "$incoming"' EXIT
cd "$incoming"
cat > release.tar.gz
printf '%s  release.tar.gz\n' "$digest" | sha256sum --check --status
/usr/local/lib/aicase-dev/deploy.sh "$release_id"
