#!/usr/bin/env bash
# Per-PR preview environments: one docker compose stack + one Traefik route per
# pull request, published at https://pr-<N>.preview.sauve-ton-spot.fr.
#
#   scripts/preview.sh up <pr>        build and start the PR's preview
#   scripts/preview.sh down <pr>      remove the stack, its volumes and its route
#   scripts/preview.sh list           running previews
#   scripts/preview.sh reconcile      tear down previews whose PR is no longer open
set -euo pipefail

export PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$HOME/.local/bin:$PATH"

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BASE_DOMAIN="${PREVIEW_BASE_DOMAIN:-preview.sauve-ton-spot.fr}"
TRAEFIK_DYNAMIC_DIR="${PREVIEW_TRAEFIK_DIR:-/opt/traefik/dynamic}"
HOST_GATEWAY_IP="${PREVIEW_GATEWAY_IP:-172.18.0.1}"
WORKTREE_ROOT="$REPO_DIR/.worktrees"

die() {
  echo "preview: $*" >&2
  exit 1
}

# A shell opened before the user joined the docker group, or a cron child, may
# not carry the group even though /etc/group lists it: re-exec under sg docker.
if ! docker info >/dev/null 2>&1; then
  if [[ -z "${PREVIEW_DOCKER_REEXEC:-}" ]] && command -v sg >/dev/null 2>&1; then
    exec sg docker -c "PREVIEW_DOCKER_REEXEC=1 $(printf '%q ' "$0" "$@")"
  fi
  die "docker is not reachable (is this user in the docker group?)"
fi

assert_pr() {
  [[ "$1" =~ ^[0-9]+$ ]] || die "PR number must be numeric: $1"
}

worktree_for() { echo "$WORKTREE_ROOT/preview-pr-$1"; }
project_for() { echo "maezik-pr-$1"; }
app_port() { echo $((8100 + $1)); }
db_port() { echo $((15400 + $1)); }
s3_port() { echo $((19000 + $1)); }
preview_url() { echo "https://pr-$1.$BASE_DOMAIN"; }

write_route() {
  local pr="$1" port="$2"
  local name="preview-pr-$pr"
  sudo -n tee "$TRAEFIK_DYNAMIC_DIR/$name.yml" >/dev/null <<EOF
# Managed by scripts/preview.sh; removed by \`scripts/preview.sh down $pr\`.
http:
  routers:
    $name:
      rule: "Host(\`pr-$pr.$BASE_DOMAIN\`)"
      entrypoints:
        - websecure
      service: $name
      tls:
        certresolver: letsencrypt
  services:
    $name:
      loadBalancer:
        servers:
          - url: "http://$HOST_GATEWAY_IP:$port"
EOF
}

wait_healthy() {
  local port="$1" i
  for i in $(seq 1 60); do
    if curl -fsS -m 3 "http://127.0.0.1:$port/up" >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  return 1
}

cmd_up() {
  local pr="$1"
  assert_pr "$pr"
  [[ -f "$REPO_DIR/.env" ]] || die "$REPO_DIR/.env is missing"

  local wt ap dp sp
  wt="$(worktree_for "$pr")"
  if [[ -d "$wt" ]]; then
    git -C "$wt" fetch --quiet --force origin "pull/$pr/head"
    git -C "$wt" reset --quiet --hard FETCH_HEAD
  else
    git -C "$REPO_DIR" fetch --quiet --force origin "pull/$pr/head"
    git -C "$REPO_DIR" worktree add --quiet --force --detach "$wt" FETCH_HEAD
  fi
  # compose reads ./.env from the worktree (gitignored): share the main checkout's.
  ln -sfn "$REPO_DIR/.env" "$wt/.env"

  ap="$(app_port "$pr")"
  dp="$(db_port "$pr")"
  sp="$(s3_port "$pr")"
  local override="$WORKTREE_ROOT/preview-pr-$pr.compose.yml"
  # Each preview builds its own image tag, even when the PR's compose.yaml still
  # names the shared `maezik-app:latest`.
  cat >"$override" <<EOF
services:
  migrate:
    image: maezik-app:pr-$pr
  app:
    image: maezik-app:pr-$pr
EOF
  (
    cd "$wt"
    APP_PORT="$ap" DB_PORT="$dp" S3_PORT="$sp" \
      docker compose -p "$(project_for "$pr")" -f compose.yaml -f "$override" --profile full up -d --build
  )
  wait_healthy "$ap" || die "preview app did not become healthy on port $ap"
  write_route "$pr" "$ap"
  echo "preview ready: $(preview_url "$pr")"
}

cmd_down() {
  local pr="$1"
  assert_pr "$pr"
  local wt
  wt="$(worktree_for "$pr")"
  (cd "$REPO_DIR" && docker compose -p "$(project_for "$pr")" --profile full down -v --remove-orphans >/dev/null 2>&1) || true
  rm -f "$WORKTREE_ROOT/preview-pr-$pr.compose.yml"
  sudo -n rm -f "$TRAEFIK_DYNAMIC_DIR/preview-pr-$pr.yml"
  if [[ -d "$wt" ]]; then
    git -C "$REPO_DIR" worktree remove --force "$wt" >/dev/null 2>&1 || true
  fi
  docker image rm "maezik-app:pr-$pr" >/dev/null 2>&1 || true
  echo "preview removed: pr-$pr"
}

projects() {
  docker ps -a --filter 'label=com.docker.compose.project' \
    --format '{{.Label "com.docker.compose.project"}}' | grep '^maezik-pr-' | sort -u || true
}

cmd_list() {
  local p pr
  local found=0
  while read -r p; do
    [[ -n "$p" ]] || continue
    pr="${p#maezik-pr-}"
    echo "pr-$pr  $(preview_url "$pr")  [$(docker ps -a --filter "label=com.docker.compose.project=$p" --format '{{.Service}}={{.Status}}' | paste -sd, -)]"
    found=1
  done < <(projects)
  [[ $found -eq 1 ]] || echo "no preview running"
}

cmd_reconcile() {
  local p pr state f
  while read -r p; do
    [[ -n "$p" ]] || continue
    pr="${p#maezik-pr-}"
    state="$(gh pr view "$pr" --json state -q .state 2>/dev/null || echo UNKNOWN)"
    case "$state" in
      OPEN) ;;
      UNKNOWN) echo "pr-$pr: unknown state, leaving it" ;;
      *)
        echo "pr-$pr: $state — tearing down"
        cmd_down "$pr"
        ;;
    esac
  done < <(projects)

  for f in "$TRAEFIK_DYNAMIC_DIR"/preview-pr-*.yml; do
    [[ -e "$f" ]] || continue
    pr="$(basename "$f" .yml)"
    pr="${pr#preview-pr-}"
    if ! projects | grep -qx "maezik-pr-$pr"; then
      echo "pr-$pr: stale route, removing"
      sudo -n rm -f "$f"
    fi
  done
}

case "${1:-}" in
  up)
    [[ $# -eq 2 ]] || die "usage: preview.sh up <pr>"
    cmd_up "$2"
    ;;
  down)
    [[ $# -eq 2 ]] || die "usage: preview.sh down <pr>"
    cmd_down "$2"
    ;;
  list)
    cmd_list
    ;;
  reconcile)
    cmd_reconcile
    ;;
  *)
    echo "usage: preview.sh up <pr> | down <pr> | list | reconcile" >&2
    exit 2
    ;;
esac
