#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
# shellcheck source-path=SCRIPTDIR
# shellcheck source=lib.sh
source "$SCRIPT_DIR/lib.sh"

if [[ "$EUID" -ne 0 ]]; then
  die "run bootstrap-server.sh as root"
fi

id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash --user-group deploy
usermod -aG docker deploy
deploy_group="$(id -gn deploy)"

install -d -m 700 -o deploy -g "$deploy_group" "$TILINK_ENV_DIR"
install -d -m 755 -o deploy -g "$deploy_group" /var/log/tilink

[[ "$(docker info --format '{{.Swarm.LocalNodeState}}' 2>/dev/null || true)" == "active" ]] ||
  die "Docker Swarm is not active; run 'docker swarm init' first"
ensure_network "$TILINK_DATA_NETWORK"
ensure_network "$TILINK_TRAEFIK_NETWORK" required
ensure_volume tilink-pgdata
ensure_volume tilink-rustfsdata
ensure_volume tilink-development-storage
ensure_volume tilink-staging-storage

generate_hex() {
  openssl rand -hex "$1"
}

generate_app_key() {
  printf 'base64:%s' "$(openssl rand -base64 32)"
}

env_value() {
  local key="$1" file="$2"
  sed -n "s|^${key}=||p" "$file" | head -n 1
}

replace_line() {
  local file="$1" key="$2" value="$3" escaped
  escaped="${value//\\/\\\\}"
  escaped="${escaped//&/\\&}"
  escaped="${escaped//|/\\|}"
  if grep -q "^${key}=" "$file"; then
    sed -i "s|^${key}=.*|${key}=${escaped}|" "$file"
  else
    printf '%s=%s\n' "$key" "$value" >>"$file"
  fi
}

needs_value() {
  local key="$1" file="$2" value
  value="$(env_value "$key" "$file")"
  [[ -z "$value" || "$value" == *CHANGE_ME* ]]
}

declare -A created=()
for name in infra development staging; do
  target="$(env_file_path "$name")"
  if [[ -f "$target" ]]; then
    log "keeping existing $target"
  else
    install -m 600 -o deploy -g "$deploy_group" "$BASE_DIR/env/$name.env.example" "$target"
    created["$name"]=1
  fi
done

infra_env="$(env_file_path infra)"
postgres_password="$(env_value POSTGRES_PASSWORD "$infra_env")"
rustfs_access_key="$(env_value RUSTFS_ACCESS_KEY "$infra_env")"
rustfs_secret_key="$(env_value RUSTFS_SECRET_KEY "$infra_env")"

[[ -n "$postgres_password" && "$postgres_password" != *CHANGE_ME* ]] ||
  postgres_password="$(generate_hex 24)"
[[ -n "$rustfs_access_key" && "$rustfs_access_key" != *CHANGE_ME* ]] ||
  rustfs_access_key="$(generate_hex 12)"
[[ -n "$rustfs_secret_key" && "$rustfs_secret_key" != *CHANGE_ME* ]] ||
  rustfs_secret_key="$(generate_hex 24)"

replace_line "$infra_env" POSTGRES_PASSWORD "$postgres_password"
replace_line "$infra_env" RUSTFS_ACCESS_KEY "$rustfs_access_key"
replace_line "$infra_env" RUSTFS_SECRET_KEY "$rustfs_secret_key"

postgres_user="$(env_value POSTGRES_USER "$infra_env")"
postgres_user="${postgres_user:-tilink}"

for name in development staging; do
  file="$(env_file_path "$name")"
  case "$name" in
    development) database="tilink_development" ;;
    staging) database="tilink_staging" ;;
  esac

  if [[ -n "${created[$name]:-}" ]] || needs_value DATABASE_URL "$file"; then
    replace_line "$file" DATABASE_URL \
      "postgres://${postgres_user}:${postgres_password}@postgres:5432/${database}"
  fi
  if [[ -n "${created[$name]:-}" ]] || needs_value APP_KEY "$file"; then
    replace_line "$file" APP_KEY "$(generate_app_key)"
  fi
  if [[ -n "${created[$name]:-}" ]] || needs_value AWS_ACCESS_KEY_ID "$file"; then
    replace_line "$file" AWS_ACCESS_KEY_ID "$rustfs_access_key"
  fi
  if [[ -n "${created[$name]:-}" ]] || needs_value AWS_SECRET_ACCESS_KEY "$file"; then
    replace_line "$file" AWS_SECRET_ACCESS_KEY "$rustfs_secret_key"
  fi
done

"$SCRIPT_DIR/install-server.sh"

cat <<'EOF'
Bootstrap complete. Next steps:

1. Install the CI public key in /home/deploy/.ssh/authorized_keys (plain key, no
   forced command) and set the DEPLOY_* GitHub secrets as described in deploy/README.md.
2. Log in to GHCR as deploy with a token scoped read:packages, then verify a pull.
3. Run /opt/tilink/scripts/deploy-infra.sh as deploy to start tilink-infra and
   initialize databases and buckets.
EOF
