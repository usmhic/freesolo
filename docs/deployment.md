# Deployment

FreeSolo ships as two container images plus the services they need:

| Component | Image | Port | Health |
| --- | --- | --- | --- |
| API | `ghcr.io/usmhic/freesolo-api` | 8080 | `GET /actuator/health` |
| Web | `ghcr.io/usmhic/freesolo-web` | 3000 | `GET /` (container `HEALTHCHECK`) |
| Database | `postgres:16` | 5432 | `pg_isready` |
| Object storage | MinIO or any S3-compatible service | 9000 | |

The mobile app is built and shipped separately; see
[mobile-delivery.md](./mobile-delivery.md).

## Images

`api-ci.yml` and `web-ci.yml` publish both images on every push to `main`, after
the checks pass, with these tags:

- `main`: the latest build of `main`;
- `sha-<short commit>`: one immutable tag per build, best for deployments;
- `dev`: the same build as `main`, kept because the live demo still pulls it.
  Point the deployment at `main` or a `sha-` tag, then remove the
  `type=raw,value=dev` line from both workflows.

There is no `latest` tag. To build the images yourself:

```bash
docker build -t freesolo-api ./api
docker build -t freesolo-web \
  --build-arg APP_URL=https://freesolo.example.org \
  --build-arg API_URL=https://api.freesolo.example.org \
  ./web
```

The web image bakes `APP_URL`, `API_URL` and the `NEXT_PUBLIC_MAP_TILE_*` values
in at build time (Next.js inlines them), so build it once per environment. The
API image reads everything at runtime.

## Configuration

Set the variables in [configuration.md](./configuration.md) in your platform or
in `.env.prod`. For production:

- generate new `POSTGRES_PASSWORD`, `AUTH_SECRET` and `MINIO_SECRET_KEY`
  (`openssl rand -base64 32`) and keep them out of Git;
- set `APP_URL`, `API_URL`, `EXPO_PUBLIC_API_URL` and `MINIO_PUBLIC_URL` to
  public HTTPS URLs, and leave the local ports empty;
- pin `CORS_ORIGINS` to the web app's URL and set `COOKIE_SECURE=true`. When the
  web app and API are on different sites, also use `COOKIE_SAME_SITE=None`, or
  `SPRING_PROFILES_ACTIVE=production`, which sets both cookie flags;
- set `RESEND_API_KEY` and a verified `EMAIL_FROM`, or nobody can receive a
  sign-in code.

## Database migrations

The API runs its Flyway migrations (`api/src/main/resources/db/migration`) on
start, and Hibernate only validates the schema. It also creates the database if
it is missing and the database user may do so. There is no separate migration
step; back up the database before deploying a release that adds migrations.

## Docker Compose on one server

[`examples/production-compose`](../examples/production-compose) runs the whole
stack on one machine behind Caddy, with automatic HTTPS and no database or
storage ports on the host:

```bash
docker compose -f docker-compose.yml -f examples/production-compose/compose.production.yml \
  --env-file .env.prod --env-file examples/production-compose/hosts.env up -d --build
```

Without the overlay, `docker compose up -d --build` also works, but it publishes
PostgreSQL and MinIO on `127.0.0.1` and the API and web app on all interfaces;
put a TLS-terminating reverse proxy in front of the web app and API.

## Dokploy (the live demo)

The demo at freesolo.osas.cloud runs the published images on
[Dokploy](https://dokploy.com). After publishing, each workflow posts the commit,
branch and image digest to a Dokploy webhook, which redeploys the app:

| Secret | Workflow |
| --- | --- |
| `DOKPLOY_API_WEBHOOK_URL` | `api-ci.yml` |
| `DOKPLOY_WEB_WEBHOOK_URL` | `web-ci.yml` |

Without these secrets the step is skipped. The web image's build arguments come
from the repository variables `APP_URL` and `API_URL`, defaulting to the demo's
URLs.

## Object storage

Compose runs `pgsty/minio`, a community-maintained build of MinIO (MinIO no
longer publishes its images on Docker Hub), and `minio-init` creates the bucket
with public read access. Any S3-compatible service works instead: set
`MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` and `MINIO_BUCKET`, make
the bucket's objects publicly readable, and set `MINIO_PUBLIC_URL` to the URL
browsers should load them from.

## Releases

Tag a commit on `main` as `vX.Y.Z` and push the tag; `release.yml` creates the
GitHub release with generated notes. Update `CHANGELOG.md` in the pull request
before tagging.
