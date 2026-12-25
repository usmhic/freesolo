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

`.github/workflows/docker.yml` ("Docker images") builds both images the same
way, with one build cache per image, following the naming and tagging scheme
shared by the usmhic projects:

| Event | What happens | Tags |
| --- | --- | --- |
| Pull request | Builds each image, starts it, waits for its health check, and runs `examples/play-api` against the API | `pr-<number>`, not pushed |
| Push to `main` | Publishes, then redeploys the live demo | `main`, `sha-<commit>`, and `dev` (see below) |
| Tag `vX.Y.Z` | Publishes a release for `linux/amd64` and `linux/arm64` | `X.Y.Z`, `X.Y`, `latest`, `sha-<commit>` |

`sha-<commit>` tags never move, so they are the safest choice for a deployment.
Only a version tag moves `latest`. Branch builds are `linux/amd64` only, to stay
fast. `main` is the only branch. The live demo was set up to run the `dev`
images from an earlier `dev` branch, so pushes to `main` also move the `dev`
tag. Once both Dokploy apps use the `main` tag, remove the
`type=raw,value=dev` line from `docker.yml`.

Locally, Compose and the commands below name the images `freesolo-api:local`
and `freesolo-web:local`.

To build the images yourself:

```bash
docker build -t freesolo-api:local ./api
docker build -t freesolo-web:local \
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
[Dokploy](https://dokploy.com) (today the `dev` tag, which pushes to `main`
keep up to date; `main` is the tag to use). After a push to `main` publishes them,
`docker.yml` posts the commit, branch and image digest to each app's Dokploy
webhook, which redeploys it:

| Secret | Image |
| --- | --- |
| `DOKPLOY_API_WEBHOOK_URL` | `freesolo-api` |
| `DOKPLOY_WEB_WEBHOOK_URL` | `freesolo-web` |

Without a secret the step is skipped. `DEPLOY_BRANCH` (repository variable,
default `main`) names the branch whose pushes redeploy the demo. The web image's build arguments come
from the repository variables `APP_URL` and `API_URL`, defaulting to the demo's
URLs.

## Object storage

Compose runs `pgsty/minio`, a community-maintained build of MinIO (MinIO no
longer publishes its images on Docker Hub), and `minio-init` creates the bucket
with public read access. Any S3-compatible service works instead: set
`MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` and `MINIO_BUCKET`, make
the bucket's objects publicly readable, and set `MINIO_PUBLIC_URL` to the URL
browsers should load them from.

## Workflows

| Workflow | Purpose |
| --- | --- |
| `api-ci.yml` | Maven tests against PostgreSQL and Compose validation |
| `web-ci.yml` | Type check, lint, unit and example tests, production build |
| `mobile-ci.yml` | Type check and Android and iOS JavaScript bundles |
| `mobile-native.yml` | Unsigned native builds for Android and iOS, no credentials needed |
| `docker.yml` | Builds both images; on pull requests it smoke-tests them (the API with the example client), and it publishes from `main` and version tags and redeploys the live demo from `main` |
| `codeql.yml` | CodeQL code scanning for Java, TypeScript and the workflows, weekly and on every change |
| `docs.yml` | Checks that relative links in the Markdown docs point at files that exist |
| `mobile-android-dev.yml` | Signed APK to testers through Firebase App Distribution, on pushes to `main` |
| `mobile-ios-dev.yml` | Signed Ad Hoc IPA to testers through Firebase App Distribution (manual) |
| `mobile-android-release.yml` | Signed AAB to Google Play Console (manual, from `main`) |
| `mobile-ios-release.yml` | Signed IPA to App Store Connect (manual, from `main`) |
| `release.yml` | GitHub release from a `vX.Y.Z` tag on `main` |

## Releases

Tag a commit on `main` as `vX.Y.Z` and push the tag; `release.yml` creates the
GitHub release with generated notes, grouped by the labels in `.github/release.yml`. Update `CHANGELOG.md` in the pull request
before tagging.
