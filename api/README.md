# FreeSolo — Spring Boot REST API

**Java 21 · Spring Boot 4.1 · Spring Security · Spring Data JPA · PostgreSQL**

The backend for the FreeSolo platform. Handles authentication, bookings, file uploads (MinIO), email (Resend), push notifications (Expo), and the admin API consumed by the Next.js web dashboard.

FreeSolo does not process payments. It reserves seats and confirms groups; travelers settle with the venue directly.

## Architecture

FreeSolo is a modular monolith: one deployable API and one public HTTP surface,
with each business domain owning a PostgreSQL schema. Domain code communicates
in-process through Spring services; clients never address a module or schema
directly. See [MODULES.md](MODULES.md) for ownership, dependencies, and migration
guidance.

## Stack

| Layer | Technology |
|---|---|
| Framework | Spring Boot 4.1 |
| Language | Java 21 |
| Auth | HMAC-signed JWT via JJWT · email one-time codes · Google and Apple sign-in |
| Database | PostgreSQL · Spring Data JPA · Hibernate |
| Storage | MinIO (S3-compatible) |
| Email | Resend |
| Push notifications | Expo Push API |
| Build | Maven 3.9 |

## Quick start

From the repository root:

```bash
cp .env.example .env
# Fill POSTGRES_PASSWORD, AUTH_SECRET and MINIO_SECRET_KEY in .env, then:
docker compose up --build api
```

For native API work, start `db`, `minio`, and `minio-init` with Compose, then run `node scripts/with-root-env.mjs --api mvn -f api/pom.xml spring-boot:run` from the repository root so the root `.env` is loaded.

### Required environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | `postgresql://user:password@host:port/database` (a `jdbc:postgresql://` URL also works) |
| `AUTH_SECRET` | 32+ char secret — `openssl rand -hex 32` — **shared with the web layer** |
| `ADMIN_EMAIL` | Created, or promoted, with the admin role every time the API starts |

The API reads the same names as the root `.env.example` (shared by `.env` and
`.env.prod`). Storage uses `MINIO_ENDPOINT`, `MINIO_PUBLIC_URL`, `MINIO_ACCESS_KEY`
and `MINIO_SECRET_KEY`; the web origin is `APP_URL`. Optional integrations use
`RESEND_API_KEY`, `EMAIL_FROM`, `EXPO_ACCESS_TOKEN`, `ORS_API_KEY`,
`OPENROUTER_API_KEY` with `OPENROUTER_MODEL` (any vision-capable model on
[OpenRouter](https://openrouter.ai/models), which judges game answers and
photos; without both, answers are matched against each lesson's accepted list), `GOOGLE_*`, and `APPLE_*`; inject them through your deployment
platform when enabling those features. `application.yml` contains only non-secret defaults.
Every variable is described in [docs/configuration.md](../docs/configuration.md).

Without `RESEND_API_KEY`, emails are written to the log instead of sent, so a
local sign-in code can be read with `docker compose logs api`.

## API overview

All endpoints are under `/api/`. Authentication uses a JWT stored in an HttpOnly cookie (`freesolo-token`) for web clients and a `Bearer` token in the `Authorization` header for mobile clients.

### Auth — `/api/auth`

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/otp/send` | Send sign-in OTP to email |
| `POST` | `/api/auth/otp/verify` | Verify OTP; returns `{ token, user }` and sets the JWT cookie |
| `POST` | `/api/auth/signout` | Clear the JWT cookie |
| `GET` | `/api/auth/oauth/{provider}/authorize?redirect_uri=` | Begin Google or Apple sign-in; 400 when that provider is not configured |
| `GET`/`POST` | `/api/auth/oauth/{provider}/callback` | Provider callback: sets the JWT cookie, or redirects a `freesolo://` or `exp://` `redirect_uri` with `?token=` |
| `GET` | `/api/auth/session` | The signed-in user, or `{ "user": null }` |

### Public — `/api/experiences`, `/api/applications`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/experiences` | Browse active listings; `kind=trip` or `kind=experience` narrows them |
| `GET` | `/api/experiences/{id}` | Listing detail, including a trip's `itinerary`, `included`, and `joinPolicy` |
| `POST` | `/api/applications` | Submit a host application |

### Authenticated — `/api/bookings`, `/api/reviews`, `/api/uploads`, etc.

Require a valid JWT. See controllers for the full list. The group-trip flow:

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/experiences` | Host an `experience` (needs one of your approved venues) or a `trip` (needs `endDate`; venue optional) |
| `POST` | `/api/experiences/{id}/book` | Join, or ask to join when the listing's `joinPolicy` is `approval` |
| `GET` | `/api/experiences/{id}/members` | Who's going |
| `GET` | `/api/hosting/listings` | Your listings, with waiting join requests counted |
| `GET` | `/api/hosting/venues` | Your venues |
| `GET` | `/api/businesses/mine` | Venues you own, in any review status |
| `GET` | `/api/businesses/{id}/dashboard` | This month's revenue, live experiences, travelers served and how full each active experience is (owner or admin) |
| `GET` | `/api/hosting/listings/{id}/requests` | Join requests and the current group (host only) |
| `POST` | `/api/hosting/requests/{bookingId}/approve` | Accept a traveler (host only) |
| `POST` | `/api/hosting/requests/{bookingId}/decline` | Decline a traveler (host only) |
| `GET` | `/api/routing/places?q=` | Place search for the planner (public, 60/min per client) |
| `POST` | `/api/routing/directions` | Route through `[lng, lat]` stops for a travel mode (public, 20/min per client); `estimated: true` when no OpenRouteService key is set |
| `GET`/`POST` | `/api/plans` | The member's saved journey plans; the API computes the route on save |
| `GET`/`PUT`/`DELETE` | `/api/plans/{id}` | One plan (owner only) |
| `GET` | `/api/play/ranks` | The travel ranks, Day Tripper to Cartographer (public) |
| `GET` | `/api/play/cities`, `/api/play/cities/{id}` | Playable cities and their levels; never the answers or stories (public) |
| `POST` | `/api/play/cities/{id}/unlock` | Unlock a city pack (signed in; free during the pilot) |
| `GET` | `/api/play/lessons/{id}` | A level's challenge and hints, plus its story once the player has solved it (public for free levels) |
| `POST` | `/api/play/lessons/{id}/attempts` | Check an answer or photo; returns the story and the miles earned (`stardustEarned`) when correct (15/min per client) |
| `POST` | `/api/play/journeys` | Order a city's levels into a walk split over the trip's days (public) |
| `GET` | `/api/play/me` | The player's miles (`stardust`), travel rank, solved levels and unlocked cities |
| `GET` | `/api/play/leaderboard?period=all\|week` | Global ranking: top 50 by miles, plus your own position when signed in (public) |
| `PUT`/`DELETE` | `/api/hosting/listings/{id}/route` | Show one of your plans' routes on a listing you host |
| `GET` | `/api/experiences/{id}/chat` | Group chat, oldest first. Poll with `after=<newest createdAt>`; replies overlap by a minute, so dedupe by `id` |
| `POST` | `/api/experiences/{id}/chat` | Post to the group chat (host and travelers holding a seat) |

Game endpoints answer in English, French, Spanish or Arabic: pass `?lang=en|fr|es|ar`
or send `Accept-Language`; anything else falls back to English. Cities and missions are
JSON files under `src/main/resources/play/`; see its [README](src/main/resources/play/README.md).

Only approved members can join. A join request holds no seat until the host
accepts it, and every held seat confirms together once the listing reaches its
minimum group size.

### Admin — `/api/admin/**`

`GET` endpoints allow `ROLE_ADMIN` and `ROLE_BUSINESS` (business owners see only their own data). Mutating endpoints require `ROLE_ADMIN`.

### Health

| Method | Path | Description |
|---|---|---|
| `GET` | `/actuator/health` | Spring Actuator health check |
| `GET` | `/actuator/prometheus` | Prometheus metrics, only when `MANAGEMENT_ENDPOINTS` includes `prometheus`; keep it private ([docs/observability.md](../docs/observability.md)) |

## Development

```bash
mvn spring-boot:run          # run with hot-reload via DevTools
mvn verify                   # compile, test, package
mvn package -DskipTests      # build JAR without running tests
```

## Docker

```bash
# Build the image
docker build -t freesolo-api .

# Run (supply env vars at runtime — never bake secrets into the image)
docker run -p 8080:8080 \
  -e DATABASE_URL=postgresql://freesolo:password@host.docker.internal:5432/freesolo \
  -e AUTH_SECRET=your-secret-here \
  -e ADMIN_EMAIL=admin@example.com \
  freesolo-api
```

Or use `docker compose up` from the root of the monorepo.

## Architecture notes

- **JWT extraction**: The `JwtAuthFilter` reads the JWT from either the `freesolo-token` HttpOnly cookie (web) or the `Authorization: Bearer` header (mobile). This means the same API serves both clients transparently.
- **Business scope**: Business users (`ROLE_BUSINESS`) have a `businessId` claim baked into their JWT. Admin endpoints check this claim to filter data — no extra DB query per request.
- **Schema management**: Flyway (`db/migration`) owns the schema; Hibernate runs with `ddl-auto: validate` so it never mutates it. The target database itself is auto-created on startup if it doesn't exist yet (see `DatabaseCreator`).
- **N+1 queries**: Some admin-only endpoints use lazy-loaded JPA relationships. This is intentional — admin pages are low-traffic internal tools.
