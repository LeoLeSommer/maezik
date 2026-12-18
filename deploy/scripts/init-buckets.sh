#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source-path=SCRIPTDIR
# shellcheck source=lib.sh
source "$SCRIPT_DIR/lib.sh"

if (( $# == 0 )); then
  environments=(development staging)
else
  environments=("$@")
fi

load_env infra
require_var RUSTFS_ACCESS_KEY RUSTFS_SECRET_KEY
wait_for_rustfs

for environment in "${environments[@]}"; do
  load_env "$environment"
  require_var AWS_BUCKET AWS_ENDPOINT AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY

  s3_cli s3api head-bucket --bucket "$AWS_BUCKET" >/dev/null 2>&1 ||
    s3_cli s3api create-bucket --bucket "$AWS_BUCKET" >/dev/null

  policy="$(printf '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject","Resource":"arn:aws:s3:::%s/*"}]}' "$AWS_BUCKET")"
  s3_cli s3api put-bucket-policy --bucket "$AWS_BUCKET" --policy "$policy" >/dev/null

  log "bucket $AWS_BUCKET is ready with public GET"
done
