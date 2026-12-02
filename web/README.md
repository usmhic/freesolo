# FreeSolo — Next.js Web App

**Next.js 16 App Router · TypeScript · Tailwind CSS 4 · Fumadocs**

The web front-end for the FreeSolo platform. Serves the public landing page, the Fumadocs-powered help center, and the admin / business-owner dashboard. All data access goes through the Spring Boot REST API — the web layer has no direct database connection.

## Brand and landing page

`public/new-logo.png` is the original brand master. From the repository root, run
`node scripts/generate-brand.mjs` to regenerate the web marks, 16–512 px browser
icons (transparent favicons and `app/favicon.ico`, plus opaque maskable PWA
icons), 180 px Apple icon, 1200 × 630 social card, 1024 px mobile app and Android
adaptive assets, monochrome notification assets, and splash mark. The generator
preserves transparency for marks and uses opaque backgrounds for app icons.
Legacy `logo.png` and `logo-dark.png` paths both use the new artwork.


## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| Language | TypeScript |
| Auth | JWT cookie verified via `jose` — issued by the Spring Boot API |
| API calls | `lib/server-api.ts` (signed-in server calls), `lib/public-api.ts` (cached public reads), `lib/browser-api.ts` (browser calls through the proxy) |
| API proxy | Next.js rewrites — `/api/**` → Spring Boot at `API_URL` |
| Docs | Fumadocs MDX at `/docs` |
| UI | Tailwind CSS 4 · lucide-react |

## Setup

The supported full-stack setup is run from the repository root:

```bash
cp .env.example .env
docker compose up --build web
```

For native web work, run `pnpm install` and `pnpm dev`; `next.config.mjs` loads the root `.env`.

The Spring Boot API must be running at `API_URL`.

### Required environment variables

| Variable | Description |
|---|---|
| `APP_URL` | Public URL of this web app; exposed to the browser bundle as `NEXT_PUBLIC_APP_URL` at **build** time |
| `API_URL` | URL of the Spring Boot API. Defaults to `https://api.freesolo.osas.cloud`. Needed at **build** time (baked into the `/api/**` rewrite) *and* at runtime (server-side calls in `lib/server-api.ts` and `lib/public-api.ts`) |
| `API_INTERNAL_URL` | Optional private API URL that wins over `API_URL` for the proxy and server-side calls (Compose sets `http://api:8080`) |
| `AUTH_SECRET` | **Must match** the API's `AUTH_SECRET` — used to verify the auth cookie locally |
| `NEXT_PUBLIC_MAP_TILE_URL` | Optional. Raster tile URL template (`{z}/{x}/{y}`) for maps. Empty uses OpenStreetMap's public tiles, which are meant for light traffic; set your own provider for production. Inlined at **build** time |
| `NEXT_PUBLIC_MAP_TILE_DARK_URL` | Optional. Dark-mode tiles. Without it, dark mode tints the light tiles |
| `NEXT_PUBLIC_MAP_TILE_ATTRIBUTION` | Optional. Attribution HTML for a custom tile provider |

Routing (OpenRouteService) runs in the API, so its key (`ORS_API_KEY`) never
reaches the browser.

The shared values used by Compose are documented in the root `.env.example`.

## How authentication works

1. The user signs in via `/admin/sign-in`, which calls `POST /api/auth/otp/verify` (or an OAuth callback).
2. Spring Boot issues a `freesolo-token` HttpOnly cookie containing a signed JWT.
3. Server components (`lib/auth.ts`) read and verify that cookie using `jose` and the shared `AUTH_SECRET`.
4. Server actions (`lib/server-api.ts`) forward the token to Spring Boot in the `Authorization: Bearer` header.
5. Browser requests to `/api/**` are proxied by Next.js rewrites, so cookies pass through automatically.

## How the API proxy works

`next.config.mjs` rewrites `/api/:path*` → `${API_INTERNAL_URL || API_URL}/api/:path*`.

Next.js resolves `rewrites()` when `next build` runs and writes the result into
`routes-manifest.json`, so the proxy target is fixed at build time. Pass it as a
Docker `--build-arg`; a runtime `-e API_URL` only affects the
server-side client in `lib/server-api.ts`.

This means the browser never needs to know the Spring Boot URL, CORS is transparent, and HttpOnly cookies work seamlessly across both layers.

## Routes

| Route | Description |
|---|---|
| `/` | Landing page |
| `/play`, `/play/[city]` | The history game: city gallery and a city's level path with its map |
| `/play/lessons/[id]` | One mission: challenge, hints, answer or photo, then the story |
| `/sky`, `/ranking` | The player's night sky and rank, and the global ranking |
| `/trips`, `/trips/[id]` | Browse trips and experiences; trip pages show the host's route on a map |
| `/planner` | Route planner: stops on a map, real travel times per leg, days, saved plans |
| `/sign-in` | Member sign-in (email code) |
| `/apply`, `/apply/status` | Membership application and status lookup |
| `/docs` | Fumadocs help center |
| `/admin/sign-in` | OTP + OAuth sign-in |
| `/admin` | Admin dashboard |
| `/admin/applications` | Host application review |
| `/admin/businesses` | Business management |
| `/admin/experiences` | Experience management |
| `/admin/bookings` | Booking management |
| `/admin/reviews` | Review moderation |
| `/admin/users` | User management |
| `/admin/marketing` | Email campaign management |
| `/admin/media` | Media / upload management |

All `/api/**` requests are proxied to the Spring Boot API.

## Languages

The landing page, header, footer and game screens are translated into English,
French, Spanish and Arabic. Arabic sets `dir="rtl"` on `<html>`, so layouts use
logical Tailwind utilities (`ms-`, `pe-`, `start-`, `text-start`) rather than
left/right ones. The choice is stored in the `freesolo-lang` cookie and falls back
to the browser's `Accept-Language`.

- `lib/i18n/config.ts`: supported languages and helpers.
- `lib/i18n/dictionaries/en.ts`: the source text. `fr.ts`, `es.ts` and `ar.ts` are
  typed against it, so a missing key fails `pnpm types:check`.
- Server components call `getLang()` and `getDictionary(lang)`; client components
  use `useI18n()` for `t`, number and date formatting.

To add a string, add it to `en.ts`, then to the three other dictionaries. Game
content (cities and missions) is translated in the API's JSON files instead. The
help center, trips, planner and admin pages are English only for now.

## Help center (Fumadocs)

MDX files live in `content/docs/`. Nav order is set in `content/docs/meta.json`.

To add a new article:
1. Create `content/docs/your-article.mdx` with `title` and `description` frontmatter
2. Add the slug to `meta.json`

## Scripts

```bash
pnpm dev           # start dev server
pnpm build         # production build
pnpm start         # start production server
pnpm lint          # ESLint
pnpm types:check   # tsc --noEmit + Fumadocs type gen
```

## Docker

```bash
# Build (NEXT_PUBLIC_APP_URL and the /api/** proxy target are inlined here)
docker build \
  --build-arg APP_URL=https://freesolo.osas.cloud \
  --build-arg API_URL=https://api.freesolo.osas.cloud \
  -t freesolo-web .

# Run (supply runtime secrets via environment). API_INTERNAL_URL here only
# redirects server-side calls; the browser proxy uses the build-arg value.
docker run -p 3000:3000 \
  -e API_INTERNAL_URL=http://api:8080 \
  -e AUTH_SECRET=your-shared-secret-here \
  freesolo-web
```

Or use `docker compose up` from the root of the monorepo.

## Project layout

```
web/
├── app/
│   ├── (home)/           Public site: landing, play, sky, ranking, trips, apply, sign-in
│   ├── (app)/planner/    Full-height route planner
│   ├── admin/            Admin and business dashboard (sign-in, pages, shared UI)
│   └── docs/             Fumadocs help center
├── components/
│   ├── play/             The history game: city hub, level path, mission, sky, ranking
│   ├── site/             Site shell and shared pieces: header, footer, headings, back links
│   ├── planner/, map/    Route planner and maps
│   └── listing-card.tsx  Trip and experience card
├── lib/
│   ├── i18n/             Languages, dictionaries and the client/server helpers
│   ├── server-api.ts     Signed-in API calls from the server (adds the JWT)
│   ├── public-api.ts     Cached, fail-soft reads of public endpoints
│   ├── browser-api.ts    Browser calls through the /api/** proxy
│   ├── play.ts           Game types and helpers
│   ├── listings.ts       Trip and experience types and reads
│   ├── auth.ts           JWT cookie verification via jose
│   └── admin.ts          requireAdmin / requireDashboardUser guards
└── content/docs/         MDX help-center articles
```
