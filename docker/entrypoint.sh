#!/bin/sh
set -eu

mkdir -p storage/app/private storage/app/public storage/logs

if [ "${INERTIA_SSR:-false}" = "true" ]; then
  if [ -f bootstrap/ssr/app.js ]; then
    (
      while true; do
        node bootstrap/ssr/app.js || true
        echo "ssr exited, restarting in 1s" >&2
        sleep 1
      done
    ) &

    attempts=0
    until node -e "fetch('http://127.0.0.1:13714/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null; do
      attempts=$((attempts + 1))
      if [ "$attempts" -ge 20 ]; then
        echo "ssr did not become healthy in 10s; continuing with client rendering" >&2
        break
      fi
      sleep 0.5
    done
  else
    echo "INERTIA_SSR=true but bootstrap/ssr/app.js is missing; falling back to client rendering" >&2
  fi
fi

exec ./tilink "$@"
