<div align="center">

# 🧗 FreeSolo

### Every street has a story. Play it.

**A history game for the city you're in.** Tell FreeSolo where you're travelling
and it turns the city into a walk of short levels: look closely at a real place,
answer the challenge, and unlock the story of what happened there. Earn stardust,
climb from Nebula to Black Hole, and — when you want company — join a small group
trip with other solo travelers.

<br />

[![Live demo](https://img.shields.io/badge/▶_Live_demo-freesolo.osas.cloud-C4A882?style=for-the-badge&labelColor=0D0D0D)](https://freesolo.osas.cloud)
[![API](https://img.shields.io/badge/⚙_Live_API-api.freesolo.osas.cloud-C4A882?style=for-the-badge&labelColor=0D0D0D)](https://api.freesolo.osas.cloud)
[![Docs](https://img.shields.io/badge/📖_Help_center-Read_the_docs-C4A882?style=for-the-badge&labelColor=0D0D0D)](https://freesolo.osas.cloud/docs)

[![iOS](https://img.shields.io/badge/iOS-Coming_soon-0D0D0D?style=for-the-badge&logo=apple&logoColor=white)](#mobile-apps)
[![Android](https://img.shields.io/badge/Android-Coming_soon-0D0D0D?style=for-the-badge&logo=android&logoColor=white)](#mobile-apps)

<br />

[![API CI](https://github.com/usmhic/freesolo/actions/workflows/api-ci.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/api-ci.yml)
[![Web CI](https://github.com/usmhic/freesolo/actions/workflows/web-ci.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/web-ci.yml)
[![Mobile CI](https://github.com/usmhic/freesolo/actions/workflows/mobile-ci.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/mobile-ci.yml)
[![Docker](https://github.com/usmhic/freesolo/actions/workflows/docker.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/docker.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

<sub>Java 21 · Spring Boot · Next.js · Expo · PostgreSQL · MinIO · one <code>docker compose up</code></sub>

</div>

---

Setup, tests and workflows for contributors: [Local development](./docs/development.md).

## 🎬 Try the demo

| Where | Link | What you'll see |
|---|---|---|
| 🌍 **Web app** | **[freesolo.osas.cloud](https://freesolo.osas.cloud)** | The public site, the experience feed, and the booking flow |
| ⚙️ **API** | **[api.freesolo.osas.cloud](https://api.freesolo.osas.cloud)** | The live Spring Boot API the web and mobile clients talk to |
| 📖 **Help center** | **[freesolo.osas.cloud/docs](https://freesolo.osas.cloud/docs)** | End-user guides: joining, exploring, booking, hosting, reviews |
| 🔐 **Admin** | [freesolo.osas.cloud/admin](https://freesolo.osas.cloud/admin) | Application review, bookings, and the Swagger API reference |

> 💡 **FreeSolo is invite-gated by design.** Joining starts with a short application that a real
> person reads — so every member has been looked at by a human. Running the stack locally makes
> you the admin (see [`ADMIN_EMAIL`](#-configuration)), which is the fastest way to click through
> the whole flow end to end.

## ✨ How it works, in one breath

1. **Tell it where.** Pick your city and how many days you're there.
2. **Get your journey.** The city's levels, ordered into a walk and split across your days.
3. **Solve on the spot.** Type what you found or snap a photo — answers are matched, and with AI
   checking switched on, your own words, other languages and photos count too.
4. **Learn and light a star.** The sourced story unlocks, you earn stardust, and your sky fills up.
   Want company? Apply to join and travel with a small, vetted group.

Playable now: Tangier, Porto, Córdoba, Rotterdam and Salzburg. The first levels in every city are free with no account. City packs unlock the rest (free during
the pilot). Play in English, French, Spanish or Arabic. Lessons live in
[`api/src/main/resources/play/cities`](./api/src/main/resources/play/cities), one JSON file per mission,
and every fact cites a source. See the [content guide](./api/src/main/resources/play/README.md) to add a city or mission.

## 🗺️ What's inside

| | Surface | Highlights |
|---|---|---|
| 🌍 | **Web** | The city history game (Play, levels, My sky), group trip pages with route maps, a route planner, Fumadocs help center |
| 🔐 | **Admin** | Applications, businesses, experiences, bookings, reviews, users, media, marketing |
| 📱 | **Mobile** | Expo app with the trip and experience feed, trip routes, hosting and join requests, maps, notifications, and camera uploads |
| ⚙️ | **API** | Spring Boot REST API — sole owner of auth, business rules, and the PostgreSQL schema |
| 📦 | **Storage** | MinIO (S3-compatible) for every uploaded photo and document |

## 🧱 Tech stack

| Surface | Stack |
| --- | --- |
| API | Java 21, Spring Boot, Spring Security, Flyway, PostgreSQL |
| Web | Next.js, React, TypeScript, Tailwind CSS, Leaflet, Fumadocs |
| Maps | OpenRouteService (routing and place search, called by the API), OpenStreetMap tiles |
| AI | Any model on OpenRouter (optional) judges game answers and photos, called by the API |
| Mobile | Expo and React Native |
| Storage | MinIO (S3-compatible) |
| Delivery | Docker Compose, GitHub Actions, GHCR |

## 🚀 Quick start

Docker Compose is the supported full-stack development path. It starts PostgreSQL, MinIO, the API,
and the web app, and creates the object-storage bucket automatically.

```bash
git clone https://github.com/usmhic/freesolo.git && cd freesolo
cp .env.example .env       # PowerShell: Copy-Item .env.example .env
# Fill the empty secret values in .env (keep safe localhost defaults), then:
docker compose up --build
```

`.env.example` already carries working localhost defaults for everything that is not a secret, so
the only values you need to invent are the passwords and the JWT secret. `.env` is gitignored;
never commit it.

🗺️ Route planning works out of the box with straight-line estimates. For real road and trail
times and place search, add a free [OpenRouteService](https://openrouteservice.org/dev/#/signup)
key as `ORS_API_KEY`. The API calls OpenRouteService, so the key never reaches a browser or the app.

☕ Grab a coffee for the first build, then open (ports from `.env.example`):

| Service | URL |
|---|---|
| 🌍 Web | http://localhost:3002 |
| ❤️ API health | http://localhost:8080/actuator/health |
| 📖 API reference | http://localhost:8080/swagger-ui.html |
| 📦 MinIO console | http://localhost:9021 |
| 🐘 PostgreSQL | localhost:5434 |

🔑 Sign in at http://localhost:3002/admin/sign-in with `admin@freesolo.local` (`ADMIN_EMAIL`).
Without an email key the sign-in code goes to the API log:
`docker compose logs api | grep "sign-in code"`.

Useful commands:

```bash
docker compose logs -f api web
docker compose down
docker compose down --volumes  # also deletes local database and uploads
```

## 🏛️ Architecture at a glance

```
Browser / Mobile app
        │  HTTPS
        ▼
┌───────────────────┐
│   Next.js (web)   │  :3000
│   Public + Admin  │──── proxies /api/** ────▶  Spring Boot (api)  :8080
│   JWT cookie      │                            REST · JWT + OAuth
└───────────────────┘                            MinIO · Resend · PostgreSQL
Mobile (Expo) ───────── Bearer token ─────────▶
```

The API is the single source of truth. The web app never touches the database directly — it
proxies `/api/**` and verifies the JWT cookie locally with the same `AUTH_SECRET`. The mobile app
skips the proxy entirely and calls the API with a Bearer token.

Full breakdown in [ARCHITECTURE.md](./ARCHITECTURE.md). The web app and API keep no session state,
so both scale out behind a load balancer; [docs/scaling.md](./docs/scaling.md) plans the hosting
from one server to many, and an optional `observability` Compose profile adds Prometheus and Grafana.

## 📁 Repository layout

| Path | Purpose |
|---|---|
| [`api/`](./api) | Java 21 and Spring Boot API; owns auth, business logic, and the PostgreSQL schema |
| [`web/`](./web) | Next.js web app and API proxy |
| [`mobile/`](./mobile) | Expo SDK 57 mobile client |
| [`examples/`](./examples) | Runnable examples: an API client and a production Compose overlay |
| [`docs/`](./docs) | Configuration, deployment, development and mobile delivery guides |
| [`scripts/`](./scripts) | Environment, brand-asset, mission and CI helper scripts |
| [`docker-compose.yml`](./docker-compose.yml) | Complete local stack |
| [`.env.example`](./.env.example) | The only environment template |

## 🔧 Configuration

All configuration lives in the ignored root `.env` (local) and `.env.prod` (production), which share
the tracked [`.env.example`](./.env.example) layout. Copy the template, fill `POSTGRES_PASSWORD`,
`DATABASE_URL`, `AUTH_SECRET` and `MINIO_SECRET_KEY`, and run `node scripts/check-env.mjs`.
The template is grouped by what each setting is for, and every variable is described in
[docs/configuration.md](./docs/configuration.md):

| Group | Variables |
|---|---|
| App | `APP_URL` (public web URL), `API_URL` and `EXPO_PUBLIC_API_URL` |
| Local ports | Host ports for native and Compose runs |
| Database | `POSTGRES_PASSWORD` and `DATABASE_URL` (`postgresql://user:password@host:port/database`) |
| Auth | `AUTH_SECRET` (shared by the API and web app), `ADMIN_EMAIL` (gets the admin role), `GOOGLE_*` / `APPLE_*` (optional social sign-in) |
| Storage | `MINIO_*`; `MINIO_PUBLIC_URL` is returned for uploaded files |
| Optional | `RESEND_API_KEY` / `EMAIL_FROM` (email), `OPENROUTER_*` (AI answer checking), `ORS_API_KEY` and `NEXT_PUBLIC_MAP_TILE_*` (maps), `EXPO_ACCESS_TOKEN` (push) |
| Advanced | Commented out, with working defaults: CORS, cookies, session length, service endpoints |

Optional services stay off while their keys are empty. ⚠️ Change every password and secret before
deployment.

## Mobile apps

<div align="center">

[![iOS](https://img.shields.io/badge/iOS-Coming_soon-0D0D0D?style=for-the-badge&logo=apple&logoColor=white)](#mobile-apps)
[![Android](https://img.shields.io/badge/Android-Coming_soon-0D0D0D?style=for-the-badge&logo=android&logoColor=white)](#mobile-apps)

</div>

📱 **The App Store and Play Store listings aren't live yet** — the Expo app is built and running,
and the delivery pipelines are wired up (see [docs/mobile-delivery.md](./docs/mobile-delivery.md)):
`dev` ships Android builds to testers via Firebase App Distribution, and store uploads are started by hand from `main` through the production environment.
Until the listings go live, running it locally takes about a minute:

```bash
docker compose up -d db minio minio-init api   # backend in Compose
cd mobile && pnpm install && pnpm start        # app on your host
```

Scan the QR code with **Expo Go** and you're in. Set `EXPO_PUBLIC_API_URL` in your shell when a
simulator or physical device cannot reach `http://localhost:8080` — use the computer's LAN address
for a physical device. See [mobile/README.md](./mobile/README.md).

| | Identifier |
|---|---|
| 🍎 iOS bundle | `com.freesolo.app` |
| 🤖 Android package | `com.osascloud.freesolo` |

## 🌐 Deployment

The API and web app ship as images on GHCR, and the API migrates its database on start. For one
server, the [production Compose example](./examples/production-compose) adds HTTPS through Caddy
and keeps PostgreSQL and MinIO off the host's ports:

```bash
docker compose -f docker-compose.yml -f examples/production-compose/compose.production.yml \
  --env-file .env.prod --env-file examples/production-compose/hosts.env up -d --build
```

Images, production settings, migrations and the Dokploy setup behind the live demo are in
[docs/deployment.md](./docs/deployment.md). Never commit `.env.prod`.

## 🧪 Examples

| Example | What it shows |
|---|---|
| [`examples/play-api`](./examples/play-api) | A dependency-free Node script that plays a city through the public API |
| [`examples/production-compose`](./examples/production-compose) | Running the full stack on one server behind Caddy with automatic HTTPS |

CI runs both: the API client against the API container, and the overlay through `docker compose config`.

## 🤖 CI/CD

| Workflow | Purpose |
| --- | --- |
| `api-ci.yml` | Maven tests and Compose validation |
| `web-ci.yml` | Type-check, lint, unit and example tests, production build |
| `docker.yml` | Builds both images; smoke-tests them on pull requests (the API with the example client), publishes them from `dev`, `main` and version tags, and redeploys the live demo from `dev` |
| `mobile-ci.yml` | Type-check and Android and iOS JavaScript bundles on pull requests |
| `mobile-android-dev.yml` | Signed APK to testers via Firebase App Distribution, on pushes to `dev` |
| `mobile-ios-dev.yml` | Signed Ad Hoc IPA to testers via Firebase App Distribution (manual) |
| `mobile-android-release.yml` | Signed AAB to Google Play Console (manual, from `main`) |
| `mobile-ios-release.yml` | Signed IPA to App Store Connect (manual, from `main`) |
| `release.yml` | Create a GitHub release from a `vX.Y.Z` tag on `main` |

Images are published as `ghcr.io/usmhic/freesolo-api` and `ghcr.io/usmhic/freesolo-web`:

| Event | Tags |
|---|---|
| Push to `dev` | `dev`, `sha-<commit>` (the live demo deploys this) |
| Push to `main` | `main`, `sha-<commit>` |
| Tag `vX.Y.Z` | `X.Y.Z`, `X.Y`, `latest`, `sha-<commit>` (amd64 and arm64) |

## 📚 Documentation

| Doc | What's in it |
|---|---|
| [Guided tour](./docs/tutorial/README.md) | An afternoon from `docker compose up` to your first pull request, in seven levels |
| [Architecture](./ARCHITECTURE.md) | Service boundaries, data flow, and directory purposes |
| [Hosting and scaling](./docs/scaling.md) | Where each part runs at each stage, rough costs, and which services to add when |
| [Observability](./docs/observability.md) | Optional Prometheus metrics and a Grafana dashboard |
| [Configuration](./docs/configuration.md) | Every environment variable: default, whether it's required, what it does |
| [Deployment](./docs/deployment.md) | Images, production settings, migrations, Dokploy, releases |
| [Local development](./docs/development.md) | Native setup, signing in locally, tests, workflows |
| [API guide](./api/README.md) | Spring Boot modules, endpoints, migrations, and optional integrations |
| [Web guide](./web/README.md) | Next.js app, proxy layer, and the help center |
| [Mobile guide](./mobile/README.md) | Expo setup, device testing, and builds |
| [Mobile delivery](./docs/mobile-delivery.md) | Signing secrets, App Distribution, and store submission |
| [Game content guide](./api/src/main/resources/play/README.md) | Adding a city or a mission |
| [Engineering standards](./STANDARDS.md) | Shared conventions across every usmhic project |
| [Package naming](./docs/package-naming.md) | Public package, namespace, and app identifiers |
| [Coding-agent guide](./AGENTS.md) | Map, commands, code conventions and guardrails for AI assistants (`CLAUDE.md` imports it) |
| [Security policy](./SECURITY.md) | Private vulnerability reporting and deployment notes |

## 🤝 Contributing

Issues and pull requests are welcome — focused fixes, bold ideas, and thoughtful docs improvements
all count. Start with [CONTRIBUTING.md](./CONTRIBUTING.md) and follow the
[Code of Conduct](./CODE_OF_CONDUCT.md).

## 📄 License

[MIT](./LICENSE) © [usmhic](https://github.com/usmhic)

<div align="center"><sub>Built for people who travel alone but don't want to <em>be</em> alone. ⛰️</sub></div>
