#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
# shellcheck source-path=SCRIPTDIR
# shellcheck source=lib.sh
source "$SCRIPT_DIR/lib.sh"

target="$TILINK_BASE_DIR"

install -d -m 755 "$target" "$target/bin" "$target/scripts" "$target/env"
install -m 755 "$BASE_DIR/bin/tilink-deploy" "$target/bin/tilink-deploy"
install -m 755 "$BASE_DIR/scripts/"*.sh "$target/scripts/"
install -m 644 "$BASE_DIR/stack.infra.yml" "$target/stack.infra.yml"
install -m 644 "$BASE_DIR/stack.app.yml" "$target/stack.app.yml"
install -m 644 "$BASE_DIR/env/"*.example "$target/env/"

if [[ "$EUID" -eq 0 ]] && id deploy >/dev/null 2>&1; then
  chown -R "deploy:$(id -gn deploy)" "$target"
fi

if [[ "$EUID" -eq 0 ]]; then
  ln -sfn "$target/bin/tilink-deploy" /usr/local/bin/tilink-deploy
fi

log "installed deploy assets in $target"
