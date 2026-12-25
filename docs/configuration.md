# Configuration

FreeSolo reads its settings from environment variables. The root
[`.env.example`](../.env.example) lists all of them, grouped as below, with safe
local defaults and empty secrets.

- **Local development:** `cp .env.example .env`, fill the required secrets, and
  run `docker compose up --build`. The web, API and Expo scripts load the root
  `.env` through `scripts/with-root-env.mjs`; values already in your shell win.
- **Production:** copy the template to `.env.prod` (or set the same variables in
  your platform), use strong secrets and public HTTPS URLs, and leave the local
  ports empty. See [deployment.md](./deployment.md).
- `.env`, `.env.prod` and `.env.example` keep the same keys on the same lines.
  `node scripts/check-env.mjs` checks that, that template secrets are empty, and
  that the required values are set in `.env` and `.env.prod`.

Required means the stack does not start without it. Build-time means the value
is baked into the web bundle or the app when it is built, so changing it needs a
rebuild.

## App

| Variable | Default | Required | Used by | Meaning |
| --- | --- | --- | --- | --- |
| `APP_URL` | `http://localhost:3002` | Yes | API, web (build-time) | Public URL of the web app. Used in email links and OAuth redirects, and exposed to the browser as `NEXT_PUBLIC_APP_URL`. |
| `API_URL` | `http://localhost:8080` | Yes | web (build-time) | Public URL of the API. The web app's `/api/**` proxy forwards to it unless `API_INTERNAL_URL` is set. |
| `EXPO_PUBLIC_API_URL` | `http://localhost:8080` | No | mobile (build-time) | API the Expo app calls. Without it, the app uses the live API. Use a LAN address for a physical phone, `http://10.0.2.2:8080` in an Android emulator. |
| `EXPO_PUBLIC_SITE_URL` | `https://freesolo.osas.cloud` | No | mobile (build-time) | Website that trips shared from the app open on. |

## Local ports

Host ports for the native dev servers and the services Compose publishes. Leave
them empty in `.env.prod`. PostgreSQL and MinIO bind to `127.0.0.1` only.

| Variable | Default | Meaning |
| --- | --- | --- |
| `WEB_PORT` | `3002` | Web app (Compose and `pnpm --dir web dev`) |
| `API_PORT` | `8080` | API (Compose and `with-root-env.mjs --api`) |
| `EXPO_PORT` | `8083` | Expo dev server |
| `POSTGRES_PORT` | `5434` | PostgreSQL |
| `MINIO_PORT` | `9020` | MinIO S3 API |
| `MINIO_CONSOLE_PORT` | `9021` | MinIO web console |

## Database

| Variable | Default | Required | Meaning |
| --- | --- | --- | --- |
| `POSTGRES_PASSWORD` | empty | Yes | Password of the `freesolo` PostgreSQL user. Generate with `openssl rand -base64 24`. |
| `DATABASE_URL` | empty | For a native API run | `postgresql://freesolo:<password>@localhost:5434/freesolo`. Compose builds its own URL for the API container. The API creates the database if it is missing and runs the Flyway migrations on start. |

## Auth

| Variable | Default | Required | Meaning |
| --- | --- | --- | --- |
| `AUTH_SECRET` | empty | Yes | Signs session tokens (HMAC-signed JWTs). Shared by the API and the web app, which verifies the session cookie itself. At least 32 characters: `openssl rand -base64 32`. |
| `ADMIN_EMAIL` | `admin@freesolo.local` | No | Account created, or promoted, with the admin role every time the API starts. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | empty | No | Google sign-in. Create an OAuth client in Google Cloud Console and add `<APP_URL>/api/auth/oauth/google/callback` as a redirect URI. |
| `APPLE_CLIENT_ID`, `APPLE_CLIENT_SECRET` | empty | No | Sign in with Apple. The client id is your Services ID; the secret is the client-secret JWT signed with your Sign in with Apple key (Apple accepts one for up to six months). Register `<APP_URL>/api/auth/oauth/apple/callback` as the return URL. |

Sign-in is passwordless: users get a six-digit code by email. Google or Apple
buttons answer "not configured" until their client id is set.

## Storage

Uploaded photos and documents go to MinIO, or any S3-compatible service.

| Variable | Default | Required | Meaning |
| --- | --- | --- | --- |
| `MINIO_ENDPOINT` | `http://localhost:9020` | Yes | S3 endpoint for a native API run. Compose uses `http://minio:9000`. |
| `MINIO_PUBLIC_URL` | `http://localhost:9020` | No | Base URL browsers load files from; the API returns `<MINIO_PUBLIC_URL>/<bucket>/<key>`. |
| `MINIO_BUCKET` | `freesolo` | No | Bucket for uploads. Compose creates it with public read access. |
| `MINIO_ACCESS_KEY` | `freesolo` | Yes | MinIO root user and S3 access key. |
| `MINIO_SECRET_KEY` | empty | Yes | MinIO root password and S3 secret key, at least 8 characters. |

## Email

| Variable | Default | Meaning |
| --- | --- | --- |
| `RESEND_API_KEY` | empty | [Resend](https://resend.com) API key. Without it, emails, sign-in codes included, are written to the API log instead of sent. |
| `EMAIL_FROM` | `FreeSolo <noreply@freesolo.app>` | Sender. Its domain must be verified in Resend. |

## AI answer checking

| Variable | Default | Meaning |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | empty | [OpenRouter](https://openrouter.ai) key. With a key and a model, an AI model also judges free-text and photo answers in the game; without them, answers are matched against each level's accepted answers. |
| `OPENROUTER_MODEL` | `openai/gpt-4o-mini` | Any vision-capable model id on OpenRouter. |

## Maps

| Variable | Default | Meaning |
| --- | --- | --- |
| `ORS_API_KEY` | empty | [OpenRouteService](https://openrouteservice.org) key for road and trail routes and place search. Server-only; without it, routes are straight-line estimates. |
| `NEXT_PUBLIC_MAP_TILE_URL` | empty | Tile URL template for web maps (`{z}/{x}/{y}`). Empty uses OpenStreetMap's public tiles, which are fine for development but not for heavy production traffic. Build-time. |
| `NEXT_PUBLIC_MAP_TILE_DARK_URL` | empty | Tile URL template for the dark theme; empty reuses the light tiles. Build-time. |
| `NEXT_PUBLIC_MAP_TILE_ATTRIBUTION` | empty | Attribution shown for a custom tile provider. Build-time. |

## Push notifications

| Variable | Default | Meaning |
| --- | --- | --- |
| `EXPO_ACCESS_TOKEN` | empty | Expo access token used to send push notifications to the mobile app. |

## Advanced

These are commented out in the template. The API uses the defaults shown until
you set them; Compose passes them through with the same defaults.

| Variable | Default | Meaning |
| --- | --- | --- |
| `CORS_ORIGINS` | `http://localhost:*,http://127.0.0.1:*,exp://*,freesolo://*` | Origin patterns allowed to call the API from a browser. Pin it to your web URL in production. |
| `COOKIE_SECURE` | `false` | Marks the session cookie `Secure`. Use `true` behind HTTPS. |
| `COOKIE_SAME_SITE` | `Lax` | Session cookie `SameSite`. Use `None` (with `COOKIE_SECURE=true`) when the web app and API are on different sites. |
| `JWT_EXPIRATION_MS` | `2592000000` | Session lifetime (30 days). |
| `APP_STORE_URL`, `PLAY_STORE_URL` | store home pages | Store links in emails. |
| `ORS_BASE_URL`, `ORS_TIMEOUT_MS` | `https://api.openrouteservice.org`, `8000` | OpenRouteService endpoint and timeout. |
| `OPENROUTER_BASE_URL`, `OPENROUTER_TIMEOUT_MS` | `https://openrouter.ai/api/v1`, `20000` | OpenRouter endpoint and timeout. |
| `MANAGEMENT_ENDPOINTS` | `health,info` | Actuator endpoints the API exposes. Add `prometheus` for metrics; keep that path private ([observability.md](./observability.md)). |
| `PROMETHEUS_PORT`, `GRAFANA_PORT` | `9090`, `3003` | Host ports for the `observability` Compose profile, bound to 127.0.0.1. |

## Set by Compose or the scripts

You normally don't set these yourself.

| Variable | Set by | Meaning |
| --- | --- | --- |
| `API_INTERNAL_URL` | Compose (`http://api:8080`) | Private API address for the web app's server-side calls and proxy. Falls back to `API_URL`. |
| `PORT` | `with-root-env.mjs` | Port the API or web dev server listens on, from `API_PORT` or `WEB_PORT`. |
| `SPRING_PROFILES_ACTIVE` | the [production overlay](../examples/production-compose) (`production`) | The `production` profile sets secure, cross-site cookies and defaults `CORS_ORIGINS` to the live site. |

## CI and delivery

GitHub Actions needs no secrets to check pull requests; it generates throwaway
credentials for each run. Publishing and delivery use these, all optional until
you use that pipeline:

| Name | Kind | Used by |
| --- | --- | --- |
| `DOKPLOY_API_WEBHOOK_URL`, `DOKPLOY_WEB_WEBHOOK_URL` | secret | `docker.yml`: redeploy the live demo after its images are published |
| `DEPLOY_BRANCH` | variable | `docker.yml`: the branch whose pushes redeploy the live demo; defaults to `main` |
| `APP_URL`, `API_URL` | variable | `docker.yml`: build arguments for the published web image |
| Mobile signing and store credentials | environment secrets | the mobile workflows; see [mobile-delivery.md](./mobile-delivery.md) |
