# Deployments

Branch-based deployments on the existing single-node Docker Swarm host, with
private GHCR images, Traefik routes on the `traefik-public` overlay network, one
shared infrastructure stack, and one app stack per environment.

## Topology

```text
Traefik (existing, network traefik-public, entrypoints web/websecure)
  dev.preview.sauve-ton-spot.fr      -> tilink-development_app:8000
  staging.preview.sauve-ton-spot.fr  -> tilink-staging_app:8000
  s3.preview.sauve-ton-spot.fr       -> tilink-infra_rustfs:9000

tilink-infra
  postgres (postgres:17-alpine) -> tilink-data, volume tilink-pgdata
  rustfs   (rustfs/rustfs:1.0.4) -> tilink-data + traefik-public, volume tilink-rustfsdata

tilink-development / tilink-staging
  one app service from stack.app.yml on traefik-public + tilink-data,
  storage volume tilink-development-storage / tilink-staging-storage
```

Databases on the shared Postgres: `tilink_development`, `tilink_staging`.
Buckets on the shared RustFS: `tilink-development`, `tilink-staging`, both with
a public `s3:GetObject` bucket policy. The app reaches Postgres at
`postgres:5432` and RustFS at `http://rustfs:9000`; media URLs are served from
`https://s3.preview.sauve-ton-spot.fr/<bucket>`.

External network: `tilink-data` (created once). External volumes:
`tilink-pgdata`, `tilink-rustfsdata`, `tilink-development-storage`,
`tilink-staging-storage`.

The PR previews keep using local Docker Compose and Traefik file routes; they
are independent from these Swarm stacks.

## Branches and images

| Branch | Role | Image tag | Deployed |
| --- | --- | --- | --- |
| `development` | default branch | `development-<full-sha>` | development |
| `staging` | promoted from development | `staging-<full-sha>` | staging |
| `release` | reserved, no automation | none | none |

Images live in the private GHCR package `ghcr.io/leolesommer/tilink` and are
built after the reusable `Rust` and `Frontend` checks pass. Tags are immutable
and include the full commit SHA.

`.github/workflows/deploy-development.yml` and `deploy-staging.yml` run on push
to their branch and on `workflow_dispatch`: checks (`ci.yml` via `workflow_call`)
-> build and push the environment tag -> SSH deploy as `deploy`.

### Promote to staging

Run the **Promote to staging** workflow (`promote-staging.yml`, manual dispatch
from the default branch `development`). It merges `development` into `staging`
with a merge commit through the GitHub merges API. An already up-to-date
`staging` succeeds, a merge conflict fails the run with a clear error, and no
pull request is created. After the merge it always dispatches
`deploy-staging.yml` on `staging`, because pushes made with `GITHUB_TOKEN` do
not trigger `push` workflows. Because the branch ruleset requires `Rust` and
`Frontend` on `staging` and a personal-account ruleset cannot list GitHub
Actions as a bypass actor, the merge step authenticates with the
`PROMOTE_TOKEN` secret (a fine-grained PAT of a repository admin) instead of
`GITHUB_TOKEN`.

## Repository layout

```text
deploy/
  stack.infra.yml              shared Postgres and RustFS stack
  stack.app.yml                reusable app stack template
  env/*.env.example            server env templates (no secrets)
  bin/tilink-deploy            server-side deploy entry point
  scripts/lib.sh               shared shell helpers and validation
  scripts/bootstrap-server.sh  one-time root bootstrap
  scripts/install-server.sh    copy stack files/scripts to /opt/tilink
  scripts/deploy-infra.sh      deploy tilink-infra and initialize DBs/buckets
  scripts/init-db.sh           idempotent database creation
  scripts/init-buckets.sh      bucket creation and public-read policy
```

Installed paths: `/opt/tilink` (owned by `deploy`), `/etc/tilink` (mode 700,
`deploy`-owned env files with mode 600), `/var/log/tilink`, and the symlink
`/usr/local/bin/tilink-deploy`.

## Server bootstrap

Prerequisites: Docker Swarm active, Traefik running with the `traefik-public`
overlay network, `web`/`websecure` entrypoints and the `letsencrypt` resolver,
plus `curl`, `flock`, and `openssl` on the host.

Run as root from a checkout of this repository:

```bash
sudo deploy/scripts/bootstrap-server.sh
```

The script creates the `deploy` user (in the `docker` group) if needed, the
directories, the `tilink-data` network, and the four external volumes. It
writes `/etc/tilink/{infra,development,staging}.env` from the examples with
generated Postgres, RustFS, and `APP_KEY` secrets, keeps existing env files
(filling only empty or `CHANGE_ME` secret values), and installs the deploy
assets in `/opt/tilink`.

### GHCR access

Log in as `deploy` with a token scoped `read:packages`, then verify a pull:

```bash
sudo -u deploy docker login ghcr.io -u <github-user>
sudo -u deploy docker pull ghcr.io/leolesommer/tilink:development-<sha>
```

`docker stack deploy --with-registry-auth` forwards that credential to the
Swarm tasks.

### SSH deploy key and GitHub secrets

Generate a dedicated key pair for the tilink deployments and add the **plain**
public key line to `/home/deploy/.ssh/authorized_keys` (no forced command, no
restrictions). Leave the existing `sauve-ton-spot` key and the `PREVIEW_*`
secrets untouched.

Add these repository secrets:

| Secret | Value |
| --- | --- |
| `DEPLOY_HOST` | server hostname or IP |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_SSH_KEY` | private key whose public half is authorized |
| `DEPLOY_KNOWN_HOSTS` | pinned `ssh-keyscan -H <host>` output |
| `PROMOTE_TOKEN` | fine-grained PAT (Contents: read and write) of a repository admin, used by **Promote to staging** to merge into `staging` past the ruleset |

The workflows connect directly as `deploy` and run
`/opt/tilink/bin/tilink-deploy deploy <env> <tag> <full-sha>`.

## First deploy

After bootstrap, run the infrastructure stack as `deploy`:

```bash
sudo -u deploy /opt/tilink/scripts/deploy-infra.sh
```

It validates `infra.env`, creates missing networks/volumes, fixes the RustFS
volume ownership, deploys `tilink-infra`, waits for Postgres and RustFS, creates
the databases and buckets, and applies the public-read bucket policy.

The first application deployment happens on the first push to `development`
(after the pull request merges). Check it with:

```bash
curl -fsS https://dev.preview.sauve-ton-spot.fr/up
```

## Manual deploy and rollback

```bash
tilink-deploy status
tilink-deploy deploy development development-<full-sha> <full-sha>
tilink-deploy deploy staging staging-<full-sha> <full-sha>
```

The deploy script validates the environment, tag, and full SHA, takes a `flock`
deploy lock, loads `/etc/tilink/<env>.env`, and pulls the image. It runs the
migrations once with the **new** image before touching the app:

```bash
docker run --rm --network tilink-data --env-file /etc/tilink/<env>.env \
  --entrypoint /app/tilink ghcr.io/leolesommer/tilink:<tag> migrate --force
```

It then deploys `deploy/stack.app.yml` with `docker stack deploy
--with-registry-auth`, waits for `tilink-<env>_app` to report `1/1`, and probes
`https://<host>/up` with `curl --resolve <host>:443:127.0.0.1`, expecting HTTP
200. On failure it runs `docker service rollback tilink-<env>_app` and exits
non-zero. Runs are appended to `/var/log/tilink/deploy.log` without secrets.

Roll back manually by deploying the previous immutable tag, for example:

```bash
tilink-deploy deploy staging staging-<previous-full-sha> <previous-full-sha>
```

## Environment files

`/etc/tilink/<env>.env` is self-contained and deploy-owned (mode 600):
`APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY`, `APP_URL=https://<host>`,
`SERVER_HOST=0.0.0.0`, `SERVER_PORT=8000`, `DATABASE_URL` on `postgres:5432`
with the environment database, `FILESYSTEM_DISK=s3` with the RustFS endpoint and
environment bucket, `AWS_URL=https://s3.preview.sauve-ton-spot.fr/<bucket>`,
`INERTIA_SSR=true`, `TRUSTED_PROXIES=*` (the app has no host-published port and
is only reachable through Traefik), and an empty `DEV_LOGIN_EMAIL`. Optional
integrations (`BREVO_API_KEY`, `SENTRY_DSN`, Stripe, Google sign-in) stay empty
until configured.

The deploy script exports the loaded env file plus `TILINK_IMAGE`, `ENV_NAME`,
`APP_HOST`, and `STORAGE_VOLUME` for the stack template. Templates live in
`deploy/env/*.env.example` with `CHANGE_ME` placeholders; real secrets exist
only on the server.
