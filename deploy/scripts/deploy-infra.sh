#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
# shellcheck source-path=SCRIPTDIR
# shellcheck source=lib.sh
source "$SCRIPT_DIR/lib.sh"

[[ "$(docker info --format '{{.Swarm.LocalNodeState}}' 2>/dev/null || true)" == "active" ]] ||
  die "Docker Swarm is not active; run 'docker swarm init' first"

load_env infra
validate_infra_env

ensure_network "$TILINK_DATA_NETWORK"
ensure_network "$TILINK_TRAEFIK_NETWORK" required
ensure_volume tilink-pgdata
ensure_volume tilink-rustfsdata

docker run --rm -v tilink-rustfsdata:/data alpine:3 chown -R 10001:10001 /data >/dev/null

cd "$BASE_DIR"

docker stack deploy \
  --compose-file "$BASE_DIR/stack.infra.yml" \
  --with-registry-auth \
  tilink-infra

wait_for_postgres
"$SCRIPT_DIR/init-db.sh"
wait_for_rustfs
"$SCRIPT_DIR/init-buckets.sh"

log "infrastructure stack converged"
