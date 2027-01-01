<div align="center">

<img src="./web/public/icon-192.png" alt="FreeSolo logo" width="88" />

# FreeSolo

**Solo-travel discovery and community.**

FreeSolo is an open-source app for people who travel alone. Tell it where you're going and it turns
the city into a walk of short history missions: look closely at a real place, answer the challenge,
and unlock the sourced story of what happened there. Earn miles, collect a stamp in your passport
for every place, climb from Day Tripper to Cartographer, and when you want company, join a small group trip with other solo travelers.

The whole stack (API, web app, mobile app, game content and deployment files) is open source under the
[AGPL](./LICENSE) and runs on your machine with one command. Contributions are welcome.

[![API CI](https://github.com/usmhic/freesolo/actions/workflows/api-ci.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/api-ci.yml)
[![Web CI](https://github.com/usmhic/freesolo/actions/workflows/web-ci.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/web-ci.yml)
[![Mobile CI](https://github.com/usmhic/freesolo/actions/workflows/mobile-ci.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/mobile-ci.yml)
[![Docker images](https://github.com/usmhic/freesolo/actions/workflows/docker.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/docker.yml)
[![CodeQL](https://github.com/usmhic/freesolo/actions/workflows/codeql.yml/badge.svg)](https://github.com/usmhic/freesolo/actions/workflows/codeql.yml)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue.svg)](./LICENSE)
[![Open source](https://img.shields.io/badge/open%20source-yes-brightgreen.svg)](./CONTRIBUTING.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

[Website](https://usmhic.github.io/freesolo/) ·
[How it's built](https://usmhic.github.io/freesolo/tech/) ·
[Guides](https://usmhic.github.io/freesolo/docs/) ·
[Guided tour](./docs/tutorial/README.md)

<sub>Java 21 · Spring Boot · Next.js · Expo · PostgreSQL · MinIO · one <code>docker compose up</code></sub>

</div>

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Quick start with Docker](#quick-start-with-docker)
- [Local development](#local-development)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Contributing, security and license](#contributing-security-and-license)

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="./docs/images/screenshots/landing.webp" alt="Landing page with a sample mission card" /></td>
    <td width="50%"><img src="./docs/images/screenshots/play.webp" alt="City gallery with Tangier, Porto, Córdoba, Rotterdam and Salzburg" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Landing page</sub></td>
    <td align="center"><sub>Pick a city</sub></td>
  </tr>
  <tr>
    <td><img src="./docs/images/screenshots/play-city.webp" alt="Tangier journey split across days, next to a route map" /></td>
    <td><img src="./docs/images/screenshots/play-lesson.webp" alt="A mission: the photo stays blurred until you solve the challenge" /></td>
  </tr>
  <tr>
    <td align="center"><sub>A city journey, split across your days</sub></td>
    <td align="center"><sub>A mission, solved on the spot</sub></td>
  </tr>
  <tr>
    <td><img src="./docs/images/screenshots/play-solved.webp" alt="A solved mission: a new passport stamp and a new travel rank" /></td>
    <td><img src="./docs/images/screenshots/passport.webp" alt="My passport: travel rank, miles and a page of stamps for each city" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Solved: a new stamp and a new rank</sub></td>
    <td align="center"><sub>My passport, city by city</sub></td>
  </tr>
  <tr>
    <td><img src="./docs/images/screenshots/trips.webp" alt="Group trips list" /></td>
    <td><img src="./docs/images/screenshots/admin.webp" alt="Admin dashboard" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Small group trips</sub></td>
    <td align="center"><sub>Admin dashboard</sub></td>
  </tr>
</table>

<p align="center">
  <img src="./docs/images/screenshots/landing-mobile.webp" alt="Landing page on a phone" width="19%" />
  <img src="./docs/images/screenshots/play-lesson-mobile.webp" alt="A mission on a phone" width="19%" />
  <img src="./docs/images/screenshots/passport-mobile.webp" alt="My passport on a phone" width="19%" />
  <img src="./docs/images/screenshots/trips-mobile.webp" alt="Group trips on a phone" width="19%" />
  <img src="./docs/images/screenshots/admin-mobile.webp" alt="The admin dashboard on a phone" width="19%" />
  <br />
  <sub>On a phone</sub>
</p>

<details>
<summary>More screenshots: Arabic, a trip page, the ranking, admin listings and the help center</summary>

| | |
|---|---|
| ![Landing page in Arabic, right to left](./docs/images/screenshots/landing-ar.webp) | ![A group trip page](./docs/images/screenshots/trip.webp) |
| ![Global ranking](./docs/images/screenshots/ranking.webp) | ![Admin experiences list](./docs/images/screenshots/admin-experiences.webp) |
| ![Help center](./docs/images/screenshots/help.webp) | |

</details>

The screenshots come from a local stack with three fictional sample trips, whose covers are the
game's own Commons photos of their cities. Map tiles are missing
because the capture ran offline. [docs/images/README.md](./docs/images/README.md) explains how to
retake them.

## Features

**How a game goes**

1. **Tell it where.** Pick your city and how many days you're there.
2. **Get your journey.** The city's missions, ordered into a walk and split across your days.
3. **Solve on the spot.** Type what you found or snap a photo. Answers are matched, and with AI
   checking switched on, your own words, other languages and photos count too.
4. **Learn and get stamped.** The sourced story unlocks, you earn miles, and your passport gets a
   stamp. Stamp every mission in a city and you're a local there.

Playable now: Tangier, Porto, Córdoba, Rotterdam and Salzburg. The first missions in every city
are free with no account, and city packs unlock the rest (free during the pilot). Play in English,
French, Spanish or Arabic. Missions live in
[`api/src/main/resources/play/cities`](./api/src/main/resources/play/cities), one JSON file each,
and every fact cites a source. The [content guide](./api/src/main/resources/play/README.md)
explains how to add a city or a mission.

**What's in the box**

| Part | Highlights |
|---|---|
| Web | The game (Play, missions, My passport, ranking), group trip pages with route maps, a route planner and a Fumadocs help center |
| Admin | Applications, businesses, experiences, bookings, reviews, users, media, email campaigns and the Swagger reference |
| Mobile | Expo app built on native iOS and Android components, in light and dark: trip and experience feed, routes, hosting and join requests, group chat, maps and notifications |
| API | Spring Boot REST API, the only owner of auth, business rules and the PostgreSQL schema |
| Storage | MinIO (S3-compatible) for every uploaded photo and document |

FreeSolo is invite-gated by design: joining starts with a short application that a person reads.
Running the stack locally makes you the admin (`ADMIN_EMAIL`), which is the quickest way to click
through the whole flow.

**Tech stack**

| Part | Stack |
| --- | --- |
| API | Java 21, Spring Boot, Spring Security, Flyway, PostgreSQL |
| Web | Next.js, React, TypeScript, Tailwind CSS, Leaflet, Fumadocs |
| Mobile | Expo and React Native |
| Maps | OpenRouteService (routing and place search, called by the API), OpenStreetMap tiles |
| AI (optional) | Any OpenRouter model judges answers and photos, called by the API |
| Storage | MinIO (S3-compatible) |
| Delivery | Docker Compose, GitHub Actions, GHCR |

## Quick start with Docker

You need Docker 24+ with Compose v2. Compose starts PostgreSQL, MinIO, the API and the web app,
and creates the storage bucket.

```bash
git clone https://github.com/usmhic/freesolo.git && cd freesolo
cp .env.example .env       # PowerShell: Copy-Item .env.example .env
# Fill the empty secrets in .env: POSTGRES_PASSWORD (and the same password inside DATABASE_URL),
# AUTH_SECRET (openssl rand -base64 32) and MINIO_SECRET_KEY. Then:
docker compose up --build
```

The first build takes a few minutes. Then open:

| Service | URL |
|---|---|
| Web | http://localhost:3002 |
| API health | http://localhost:8080/actuator/health |
| API reference | http://localhost:8080/swagger-ui.html |
| MinIO console | http://localhost:9021 |
| PostgreSQL | localhost:5434 |

Sign in at http://localhost:3002/admin/sign-in with `admin@freesolo.local` (`ADMIN_EMAIL`).
Without an email key, the sign-in code is printed in the API log:
`docker compose logs api | grep "sign-in code"`.

Route planning uses straight-line estimates out of the box. For real road and trail times and
place search, add a free [OpenRouteService](https://openrouteservice.org/dev/#/signup) key as
`ORS_API_KEY`. The API calls OpenRouteService, so the key never reaches a browser.

```bash
docker compose logs -f api web
docker compose --profile observability up -d   # optional Prometheus and Grafana
docker compose down
docker compose down --volumes                  # also deletes the local database and uploads
```

## Local development

Prerequisites, pinned in [`mise.toml`](./mise.toml): Java 21, Maven 3.9, Node 24 and pnpm 11.
Docker runs the database and storage.

```bash
cp .env.example .env && node scripts/check-env.mjs        # fill the secrets, then check
docker compose up -d db minio minio-init                  # database and storage only
node scripts/with-root-env.mjs --api mvn -f api/pom.xml spring-boot:run
pnpm --dir web install --frozen-lockfile && pnpm --dir web dev
pnpm --dir mobile install --frozen-lockfile && pnpm --dir mobile start
```

Run each server in its own terminal. The API creates and migrates its database on start.

| Check | Command |
|---|---|
| API tests | `mvn -B -f api/pom.xml verify` (needs PostgreSQL; see [docs/development.md](./docs/development.md)) |
| Web | `pnpm --dir web types:check && pnpm --dir web lint && pnpm --dir web test && pnpm --dir web build` |
| Mobile | `pnpm --dir mobile types:check` |
| Examples | `node --test "examples/**/*.test.mjs"` |

**Mobile apps.** The App Store and Play Store listings aren't live yet. The Expo app runs, and the
delivery pipelines are set up ([docs/mobile-delivery.md](./docs/mobile-delivery.md)): pushes to
`main` send Android builds to testers through Firebase App Distribution, and store uploads start by
hand. To try it, start the backend with `docker compose up -d db minio minio-init api`, run
`pnpm --dir mobile start` and scan the QR code with Expo Go. For a physical phone, set
`EXPO_PUBLIC_API_URL` to your computer's LAN address. Identifiers: iOS `com.freesolo.app`,
Android `com.osascloud.freesolo`.

## Project structure

```
freesolo/
├── api/                      Spring Boot API: auth, business rules, PostgreSQL schema (Flyway)
│   └── src/main/resources/play/   game content, one JSON file per mission
├── web/                      Next.js app: public site, game, admin, help center, /api proxy
├── mobile/                   Expo SDK 57 app
├── examples/
│   ├── play-api/             dependency-free Node client that plays a city through the API
│   └── production-compose/   one-server overlay with Caddy and automatic HTTPS
├── observability/            optional Prometheus and Grafana config ("observability" profile)
├── docs/                     configuration, deployment, development, scaling, tutorial, images
│   └── site/                 the project website, published to GitHub Pages
├── scripts/                  env checks, brand assets, mission and CI helpers
├── .github/                  workflows, issue and PR templates, Dependabot, release notes
├── docker-compose.yml        the full local stack
└── .env.example              the only environment template
```

The API is the single source of truth. The web app never touches the database: it proxies
`/api/**` and verifies the JWT cookie with the same `AUTH_SECRET`. The mobile app calls the API
directly with a Bearer token. [ARCHITECTURE.md](./ARCHITECTURE.md) has the details.

```
Browser ───▶ Next.js web (:3002) ── /api/** ──▶ Spring Boot API (:8080) ──▶ PostgreSQL, MinIO
Mobile (Expo) ─────────── Bearer token ──────▶        └──▶ Resend, OpenRouter, OpenRouteService (optional)
```

## Configuration

Settings live in the ignored root `.env` (local) and `.env.prod` (production), which keep the
same keys on the same lines as the tracked [`.env.example`](./.env.example). Run
`node scripts/check-env.mjs` after editing. [docs/configuration.md](./docs/configuration.md)
describes every variable.

| Group | Variables |
|---|---|
| App | `APP_URL` (public web URL), `API_URL`, `EXPO_PUBLIC_API_URL` |
| Local ports | Host ports for native and Compose runs |
| Database | `POSTGRES_PASSWORD`, `DATABASE_URL` (`postgresql://user:password@host:port/database`) |
| Auth | `AUTH_SECRET` (shared by the API and web), `ADMIN_EMAIL`, optional `GOOGLE_*` and `APPLE_*` |
| Storage | `MINIO_*`; `MINIO_PUBLIC_URL` is returned for uploaded files |
| Optional | `RESEND_API_KEY` and `EMAIL_FROM` (email), `OPENROUTER_*` (AI checking), `ORS_API_KEY` and `NEXT_PUBLIC_MAP_TILE_*` (maps), `EXPO_ACCESS_TOKEN` (push) |
| Advanced | Commented out, with working defaults: CORS, cookies, session length, endpoints, metrics |

Optional services stay off while their keys are empty. Change every password and secret before
you deploy.

## Deployment

The API and web images are published to GHCR, and the API migrates its database on start. For one
server, the [production Compose example](./examples/production-compose) adds HTTPS through Caddy
and keeps PostgreSQL and MinIO off the host's ports:

```bash
docker compose -f docker-compose.yml -f examples/production-compose/compose.production.yml \
  --env-file .env.prod --env-file examples/production-compose/hosts.env up -d --build
```

| Event | Tags on `ghcr.io/usmhic/freesolo-api` and `ghcr.io/usmhic/freesolo-web` |
|---|---|
| Push to `main` | `main`, `sha-<commit>`, and `dev` while the live demo still follows that tag |
| Tag `vX.Y.Z` | `X.Y.Z`, `X.Y`, `latest`, `sha-<commit>` (amd64 and arm64) |

[docs/deployment.md](./docs/deployment.md) covers production settings, migrations, the Dokploy
setup behind the live demo and every CI/CD workflow. [docs/scaling.md](./docs/scaling.md) plans
hosting from one server to many, with rough costs. Never commit `.env.prod`.

## Documentation

| Doc | What's in it |
|---|---|
| [Guided tour](./docs/tutorial/README.md) | An afternoon from `docker compose up` to your first pull request, in seven levels |
| [Architecture](./ARCHITECTURE.md) | Service boundaries, data flow and directory purposes |
| [Hosting and scaling](./docs/scaling.md) | Where each part runs at each stage, rough costs, which services to add when |
| [Configuration](./docs/configuration.md) | Every environment variable: default, whether it's required, what it does |
| [Deployment](./docs/deployment.md) | Images, production settings, migrations, Dokploy, workflows, releases |
| [Local development](./docs/development.md) | Native setup, signing in locally, tests, brand assets |
| [Observability](./docs/observability.md) | Optional Prometheus metrics and a Grafana dashboard |
| [API guide](./api/README.md) | Spring Boot modules, endpoints, migrations, optional integrations |
| [Web guide](./web/README.md) | Next.js app, proxy layer and the help center |
| [Mobile guide](./mobile/README.md) and [delivery](./docs/mobile-delivery.md) | Expo setup, device testing, signing, App Distribution and stores |
| [Game content guide](./api/src/main/resources/play/README.md) | Adding a city or a mission |
| [Examples](./examples) | [`play-api`](./examples/play-api) and [`production-compose`](./examples/production-compose); CI runs both |
| [Engineering standards](./STANDARDS.md) and [package naming](./docs/package-naming.md) | Shared conventions across usmhic projects and public identifiers |
| [Coding-agent guide](./AGENTS.md) | Map, commands and guardrails for AI assistants (`CLAUDE.md` imports it) |

## Contributing, security and license

- **Contributing:** issues and pull requests are welcome. Start with
  [CONTRIBUTING.md](./CONTRIBUTING.md), the [guided tour](./docs/tutorial/README.md) and the
  [Code of Conduct](./CODE_OF_CONDUCT.md). Pull requests go into `main`, the only long-lived
  branch, and releases are `vX.Y.Z` tags on it.
- **Security:** report vulnerabilities privately as [SECURITY.md](./SECURITY.md) describes.
  CodeQL scans the Java, TypeScript and workflow code on every change.
- **License:** free software under the [GNU Affero General Public License v3.0 or later](./LICENSE),
  for businesses too. To keep your changes private or build FreeSolo into a closed product, you need a
  [commercial licence](./LICENSING.md).
