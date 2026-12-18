#!/usr/bin/env bash

: "${TILINK_ENV_DIR:=/etc/tilink}"
: "${TILINK_BASE_DIR:=/opt/tilink}"
: "${TILINK_DATA_NETWORK:=tilink-data}"
: "${TILINK_TRAEFIK_NETWORK:=traefik-public}"
: "${TILINK_POSTGRES_IMAGE:=postgres:17-alpine}"
: "${TILINK_RUSTFS_IMAGE:=rustfs/rustfs:1.0.4}"
: "${TILINK_AWS_CLI_IMAGE:=amazon/aws-cli:latest}"

export TILINK_ENV_DIR TILINK_BASE_DIR TILINK_DATA_NETWORK TILINK_TRAEFIK_NETWORK
export TILINK_POSTGRES_IMAGE TILINK_RUSTFS_IMAGE TILINK_AWS_CLI_IMAGE

log() {
  printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"
}

die() {
  printf 'error: %s\n' "$*" >&2
  exit 1
}

require_var() {
  local name
  for name in "$@"; do
    if [[ -z "${!name:-}" ]]; then
      die "$name must be set"
    fi
  done
}

reject_placeholder() {
  local name value
  for name in "$@"; do
    value="${!name:-}"
    case "$value" in
      *CHANGE_ME*) die "$name still contains a CHANGE_ME placeholder" ;;
    esac
  done
}

env_file_path() {
  printf '%s/%s.env' "$TILINK_ENV_DIR" "$1"
}

load_env() {
  local name="$1" file
  file="$(env_file_path "$name")"
  [[ -f "$file" ]] || die "missing env file: $file"
  set -a
  # shellcheck disable=SC1090
  source "$file"
  set +a
}

validate_infra_env() {
  require_var POSTGRES_USER POSTGRES_PASSWORD POSTGRES_DB
  require_var RUSTFS_ACCESS_KEY RUSTFS_SECRET_KEY

  reject_placeholder POSTGRES_PASSWORD RUSTFS_ACCESS_KEY RUSTFS_SECRET_KEY
  [[ "$RUSTFS_ACCESS_KEY" != "minioadmin" ]] || die "RUSTFS_ACCESS_KEY must not be minioadmin"
  [[ "$RUSTFS_SECRET_KEY" != "minioadmin" ]] || die "RUSTFS_SECRET_KEY must not be minioadmin"
  (( ${#POSTGRES_PASSWORD} >= 16 )) || die "POSTGRES_PASSWORD must be at least 16 characters"
  (( ${#RUSTFS_SECRET_KEY} >= 16 )) || die "RUSTFS_SECRET_KEY must be at least 16 characters"
}

validate_app_env() {
  local env_name="$1" expected_host expected_bucket expected_db

  case "$env_name" in
    development)
      expected_host="dev.preview.sauve-ton-spot.fr"
      expected_bucket="tilink-development"
      expected_db="tilink_development"
      ;;
    staging)
      expected_host="staging.preview.sauve-ton-spot.fr"
      expected_bucket="tilink-staging"
      expected_db="tilink_staging"
      ;;
    *)
      die "unknown environment: $env_name"
      ;;
  esac

  require_var APP_ENV APP_DEBUG APP_KEY APP_URL SERVER_HOST SERVER_PORT
  require_var DATABASE_URL FILESYSTEM_DISK
  require_var AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_BUCKET AWS_ENDPOINT
  require_var AWS_URL INERTIA_SSR

  [[ "$APP_ENV" == "production" ]] || die "APP_ENV must be production"
  [[ "$APP_DEBUG" == "false" ]] || die "APP_DEBUG must be false"
  [[ "$APP_URL" == "https://${expected_host}" ]] ||
    die "APP_URL must be https://${expected_host} for $env_name"
  [[ "$APP_KEY" == base64:* ]] || die "APP_KEY must be a base64: key"
  (( ${#APP_KEY} >= 32 )) || die "APP_KEY is too short"
  [[ "$DATABASE_URL" == postgres://*@postgres:5432/"${expected_db}" ]] ||
    die "DATABASE_URL must target postgres:5432/${expected_db}"
  [[ "$FILESYSTEM_DISK" == "s3" ]] || die "FILESYSTEM_DISK must be s3"
  [[ "$AWS_BUCKET" == "$expected_bucket" ]] ||
    die "AWS_BUCKET must be $expected_bucket for $env_name"
  [[ "$AWS_ENDPOINT" == "http://rustfs:9000" ]] ||
    die "AWS_ENDPOINT must be http://rustfs:9000"
  [[ "$AWS_USE_PATH_STYLE_ENDPOINT" == "true" ]] ||
    die "AWS_USE_PATH_STYLE_ENDPOINT must be true"
  [[ "$AWS_URL" == "https://s3.preview.sauve-ton-spot.fr/${expected_bucket}" ]] ||
    die "AWS_URL must be https://s3.preview.sauve-ton-spot.fr/${expected_bucket}"
  [[ "$INERTIA_SSR" == "true" ]] || die "INERTIA_SSR must be true"
  [[ "${TRUSTED_PROXIES:-}" == "*" ]] || die "TRUSTED_PROXIES must be *"
  [[ -z "${DEV_LOGIN_EMAIL:-}" ]] || die "DEV_LOGIN_EMAIL must be empty"

  [[ "$AWS_ACCESS_KEY_ID" != "minioadmin" ]] || die "AWS_ACCESS_KEY_ID must not be minioadmin"
  [[ "$AWS_SECRET_ACCESS_KEY" != "minioadmin" ]] || die "AWS_SECRET_ACCESS_KEY must not be minioadmin"

  reject_placeholder APP_KEY DATABASE_URL AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
}

psql_exec() {
  local database="$1"
  shift
  docker run --rm -i --network "$TILINK_DATA_NETWORK" \
    -e "PGPASSWORD=${POSTGRES_PASSWORD}" \
    "$TILINK_POSTGRES_IMAGE" \
    psql -h postgres -U "$POSTGRES_USER" -d "$database" -v ON_ERROR_STOP=1 "$@"
}

rustfs_cli() {
  require_var RUSTFS_ACCESS_KEY RUSTFS_SECRET_KEY
  docker run --rm --network "$TILINK_DATA_NETWORK" \
    -e "AWS_ACCESS_KEY_ID=${RUSTFS_ACCESS_KEY}" \
    -e "AWS_SECRET_ACCESS_KEY=${RUSTFS_SECRET_KEY}" \
    -e "AWS_DEFAULT_REGION=us-east-1" \
    "$TILINK_AWS_CLI_IMAGE" --endpoint-url http://rustfs:9000 "$@"
}

s3_cli() {
  require_var AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_ENDPOINT
  docker run --rm --network "$TILINK_DATA_NETWORK" \
    -e "AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}" \
    -e "AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}" \
    -e "AWS_DEFAULT_REGION=${AWS_DEFAULT_REGION:-us-east-1}" \
    "$TILINK_AWS_CLI_IMAGE" --endpoint-url "$AWS_ENDPOINT" "$@"
}

wait_for_postgres() {
  local attempts="${1:-60}" attempt
  for ((attempt = 1; attempt <= attempts; attempt++)); do
    if docker run --rm --network "$TILINK_DATA_NETWORK" \
      -e "PGPASSWORD=${POSTGRES_PASSWORD}" \
      "$TILINK_POSTGRES_IMAGE" pg_isready -h postgres -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  die "postgres did not become ready on $TILINK_DATA_NETWORK"
}

wait_for_rustfs() {
  local attempts="${1:-60}" attempt
  for ((attempt = 1; attempt <= attempts; attempt++)); do
    if rustfs_cli s3api list-buckets >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  die "rustfs did not become ready on $TILINK_DATA_NETWORK"
}

ensure_network() {
  local name="$1" required="${2:-optional}"
  if docker network inspect "$name" >/dev/null 2>&1; then
    return 0
  fi
  if [[ "$required" == "required" ]]; then
    die "network $name is missing; create it before deploying"
  fi
  docker network create --driver overlay --attachable "$name" >/dev/null
  log "created network $name"
}

ensure_volume() {
  local name="$1"
  if ! docker volume inspect "$name" >/dev/null 2>&1; then
    docker volume create "$name" >/dev/null
    log "created volume $name"
  fi
}

log_deploy() {
  local line
  line="$(date -u +%Y-%m-%dT%H:%M:%SZ) $*"
  printf '%s\n' "$line"
  if [[ -w /var/log/tilink ]]; then
    printf '%s\n' "$line" >>/var/log/tilink/deploy.log
  fi
}
