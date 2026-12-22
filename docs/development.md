# Local development

Use the Java, Maven, Node and pnpm versions in `mise.toml` (Java 21, Maven 3.9,
Node 24, pnpm 11). Docker 24+ with Compose v2 runs the full stack. Every
environment variable is described in [configuration.md](./configuration.md).

## Environment

skaddosh, Expenn and FreeSolo share one environment layout:

- `.env.example` is the tracked template. Copy it to `.env` for local development and to
  `.env.prod` for production values; neither copy is committed.
- All three files keep the same keys on the same lines. Run `node scripts/check-env.mjs`
  after editing any of them; it also checks that the required values are set.
- Each value has one name, and the apps read those names directly, so the same file works
  natively, in Compose, and in a deployment. Template secrets stay empty.
- Optional services stay off while their keys are empty.

| Group | Keys |
| --- | --- |
| App | `APP_URL`, `API_URL` (Expenn and FreeSolo; skaddosh serves its API from `APP_URL`), `EXPO_PUBLIC_API_URL` |
| Local ports | `WEB_PORT`, `API_PORT`, `EXPO_PORT`, `POSTGRES_PORT`, `MINIO_PORT`, `MINIO_CONSOLE_PORT` (empty in `.env.prod`) |
| Database | `POSTGRES_PASSWORD`, `DATABASE_URL` as `postgresql://user:password@host:port/database` |
| Auth | `AUTH_SECRET` (32+ random characters, e.g. `openssl rand -base64 32`), optional Google and Apple sign-in |
| Storage | `MINIO_ENDPOINT`, `MINIO_PUBLIC_URL` (Expenn and FreeSolo), `MINIO_BUCKET`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` |
| Email | `RESEND_API_KEY`, `EMAIL_FROM`: Resend is the only email provider |
| AI | `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`: OpenRouter is the only AI provider (skaddosh and FreeSolo) |
| Maps | `ORS_API_KEY` (OpenRouteService, server-only); FreeSolo also has `NEXT_PUBLIC_MAP_TILE_*` for custom web map tiles |

Product-specific groups come last: Paddle, identity verification and on-chain Kudos in
skaddosh, RabbitMQ in Expenn, and Expo push notifications in FreeSolo.
FreeSolo's template ends with an Advanced group of commented-out settings that
already have working defaults (CORS, cookies, session length, service endpoints).

The workspace uses distinct ports so all three products can run together:

| Product | Web | API | Expo | PostgreSQL | S3 | S3 console |
| --- | --- | --- | --- | --- | --- | --- |
| skaddosh | 3000 | 3000 | 8081 | 5432 | 9000 | 9001 |
| Expenn | 3001 | 5000 | 8082 | 5433 | 9010 | 9011 |
| FreeSolo | 3002 | 8080 | 8083 | 5434 | 9020 | 9021 |

Database and storage usernames match the product (`skaddosh`, `expenn`, or
`freesolo`). Keep the password in `DATABASE_URL` equal to `POSTGRES_PASSWORD`, and
update public URLs when you change a port. For a physical phone, set
`EXPO_PUBLIC_API_URL` to your computer's LAN address; Android emulators can use
`10.0.2.2` in place of `localhost`. Do not put server secrets in `NEXT_PUBLIC_*` or
`EXPO_PUBLIC_*` values.

## Start

From this repository root, `docker compose up --build` runs the web/API, database,
and storage services. For native development, start PostgreSQL and S3 storage
first, then run:

```sh
node scripts/with-root-env.mjs --api mvn -f api/pom.xml spring-boot:run
pnpm --dir web install --frozen-lockfile
pnpm --dir web dev
pnpm --dir mobile install --frozen-lockfile
pnpm --dir mobile start
```

Run each development server in its own terminal. The API creates and migrates its
local database on startup. Web scripts and Expo startup load the root environment
automatically; external environment variables take precedence. FreeSolo's web
port is separate from the API's `PORT`.


## Brand assets

`web/public/new-logo.png` is the untouched source logo. Run
`node scripts/generate-brand.mjs` after installing dependencies to regenerate
the compact UI mark, transparent browser favicons (`favicon.ico` with 16/32/48 px
frames, `icon-16/32/48.png`, `app/icon.png`), transparent and maskable PWA icons, Apple
touch icon, web manifest, 1200×630 social card, mobile launcher, padded adaptive
foreground, and splash asset. Favicons, marks, logos, splash and adaptive foregrounds
are transparent; Apple touch icons, maskable icons, launcher icons and the social card
are opaque because their platforms crop them or fill transparency with black. The original
logo is preserved. Android foreground artwork stays inside its safe area, and
launcher icons are opaque 1024×1024 images.

New to the codebase? The [guided tour](./tutorial/README.md) walks through
running, signing in, playing through the API, tracing a request and writing a
mission. To see metrics while you work, add the `observability` profile
([observability.md](./observability.md)).

## Signing in locally

Sign-in is passwordless: the API emails a six-digit code. Without
`RESEND_API_KEY` the email is written to the API log instead, so read the code
there:

```sh
docker compose logs api | grep "sign-in code"
```

`ADMIN_EMAIL` (default `admin@freesolo.local`) is created with the admin role
when the API starts, so signing in with it opens `/admin`.

## Tests and checks

Run the checks for the parts you changed; CI runs the same commands.

```sh
# API: unit and integration tests (needs PostgreSQL; see below)
mvn -f api/pom.xml verify

# Web: types, lint, unit tests, production build
pnpm --dir web install --frozen-lockfile
pnpm --dir web types:check
pnpm --dir web lint
pnpm --dir web test
pnpm --dir web build

# Mobile: types, and the JavaScript bundles for both platforms
pnpm --dir mobile install --frozen-lockfile
pnpm --dir mobile types:check
pnpm --dir mobile exec expo export --platform android --platform ios --output-dir dist

# Examples and repository scripts
node --test "examples/**/*.test.mjs"
node --test scripts/ci-check.test.mjs
node scripts/check-env.mjs
docker compose config --quiet
```

The API tests expect a PostgreSQL database named `freesolo_test` that the
`freesolo` user can reach without a password, as in CI:

```sh
docker run -d --name freesolo-test-db -p 5432:5432 -e POSTGRES_DB=freesolo_test \
  -e POSTGRES_USER=freesolo -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16-alpine
DATABASE_URL=postgresql://freesolo@localhost:5432/freesolo_test \
  AUTH_SECRET=$(openssl rand -hex 32) mvn -f api/pom.xml verify
```

## Branches and GitHub workflows

`main` is the only long-lived branch, and the default. Work happens on short
branches (`feat/…`, `fix/…`, `docs/…`, `chore/…`) opened as pull requests into
`main`; a release is a `vX.Y.Z` tag on `main`. Delete a branch once it is merged.

- `api-ci.yml`, `web-ci.yml` and `mobile-ci.yml` run on every pull request that
  touches their part of the repository, and on pushes to `main`.
- `docker.yml` builds `ghcr.io/usmhic/freesolo-api` and
  `ghcr.io/usmhic/freesolo-web`. On pull requests it starts each image and
  smoke-tests it. Pushes to `main` publish `main` and `sha-<commit>` (and move
  the older `dev` tag the live demo still follows) and redeploy the demo; a `vX.Y.Z`
  tag publishes `X.Y.Z`, `X.Y` and `latest`. See [deployment.md](./deployment.md).
- Android tester builds run on pushes to `main`; iOS tester builds and store
  builds are started by hand (see [mobile-delivery.md](./mobile-delivery.md)).
- A `vX.Y.Z` tag on a commit in `main` creates a GitHub release.

Local checks and setup never require a commit or push.

## Check logs and maintenance

Web CI retains check output and a GitHub job summary; logs are uploaded as
`web-check-logs` for 14 days, including failures. Local logs under `ci-logs/`
are ignored. `scripts/ci-check.mjs` preserves the child exit status and redacts
known secret environment values; do not deliberately print credentials.
Scheduled dependency version PRs are paused; review dependency and security
alerts by hand. [review-2026-10.md](./review-2026-10.md) records an earlier
repository review.

Run `node scripts/check-brand.mjs` after artwork changes to verify all generated
exports against `web/public/new-logo.png` without modifying the working files.
