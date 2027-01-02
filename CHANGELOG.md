# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Four new cities, hidden for now: Ljubljana, Vienna, Zagreb and Venice, with six missions each in
  all four languages. A city with `"hidden": true` in its `city.json` stays off the city list and
  the project website, but its page opens by its link (`/play/vienna`) so it can be tested.
- The phone app has the city game. A new **Play** tab (the first tab) shows your travel rank and
  miles and every city as a photo card. Each city opens a trail of numbered missions; a mission shows
  the place's photo blurred until you solve it, hints that cost miles, and a passport stamp with the
  story and its sources when you get it right. **Passport** shows a page of stamps per city. The
  screens use `/api/play` with no API change. The map moves from its own tab to a button on Explore.
- Five new missions, in all four languages: the Caves of Hercules (Tangier), the rabelo boats
  (Porto), the Markthal ceiling (Rotterdam), the Residenz Fountain (Salzburg) and the Cristo de los
  Faroles (Córdoba). There are now 38.

### Changed

- Less reading on the website. The home page drops the "why it works" block, and the hero, steps,
  ranks, hosting and closing lines, the game's how-to and the city pack are cut to a few words each,
  in all four languages. City pages show the long introduction only on larger screens.
- Trips and experiences without an uploaded cover show a real photo of their city from the game's
  Wikimedia Commons library, credited on the photo, instead of an emoji on a gradient. Listings in
  cities the game doesn't cover keep the gradient, so no city is shown with another city's photo.
- The web app works at every width from phones to wide screens. The admin has a phone layout with
  a menu drawer, and its tables scroll sideways instead of squeezing. The site header switches to
  its menu below 1280 px so the links never overlap, and the phone menu now shows the current page,
  links to the dashboard for hosts and admins, and closes with Escape. Buttons, filters and map zoom
  controls are finger-sized on touch screens.
- The game has a travel theme. Points are **miles** (✈️), and the seven ranks are Day Tripper,
  Wanderer, Backpacker, Pathfinder, Trailblazer, Globetrotter and Cartographer, in all four
  languages, with the same thresholds as before. "My sky" is now **My passport** at `/passport`: a
  page per city with a stamp for every solved mission (`/sky` redirects there). Rank keys in
  `GET /api/play/ranks` and in rank objects change to the new names (`day-tripper` … `cartographer`);
  the JSON fields `stardust`, `minStardust` and `stardustEarned` keep their names.
- Solving a mission drops a stamp with its year, and each city shows how many stamps are left
  before you're a local there.

- The mobile app is rebuilt on the phone's own components: native tab bar, headers, search, sheets,
  segments, date and time pickers, icons and haptics. It follows the phone's light or dark setting and
  text size, has one design throughout, and asks only for location and notifications (the camera,
  photo library and storage permissions are gone).
- FreeSolo is now licensed under the AGPL-3.0-or-later instead of MIT, with a paid commercial licence for
  those who need to keep their changes private. Copies already obtained under MIT stay under MIT. See
  [LICENSING.md](LICENSING.md). Contributors accept a short [agreement](CLA.md).
- The website's maps use Leaflet directly instead of `react-leaflet`, whose licence restricts who may
  use it.
- `main` is now the only long-lived branch and the default. Pull requests go
  into `main`, CI and CodeQL run on pushes to `main`, Dependabot targets
  `main`, Android tester builds run on pushes to `main`, and the live demo
  redeploys from `main` (`DEPLOY_BRANCH` now defaults to `main`). Pushes to
  `main` also move the `dev` image tag so the demo keeps updating until it is
  pointed at the `main` tag.
- README opens with the tagline "Solo-travel discovery and community" and says
  plainly that the project is open source.

### Fixed

- A request body the API can't read, such as an attempt without `hintsUsed`, now answers 400
  instead of 500.
- Mobile: applications could never be sent (the API needs a name, which the app didn't ask for), photo
  uploads always failed, notifications stayed unread, the map's category filter did nothing, finished
  bookings offered a review again, other members' profiles crashed, and shared links pointed to a page
  that doesn't exist.

### Added

- A project website, <https://usmhic.github.io/freesolo/>: a pitch in French, English, Arabic and
  Spanish that opens on a real mission, technical pages, and every guide. It lives in `docs/site`
  and is published by `pages.yml`. The README links to it instead of the demo, which is offline.
- Optional observability: the API can publish Prometheus metrics (off by
  default, `MANAGEMENT_ENDPOINTS`), and `docker compose --profile observability`
  starts Prometheus and Grafana with a ready-made "FreeSolo API" dashboard.
- `docs/scaling.md`: where each part should be hosted from pilot to growth,
  rough costs, and which services (Redis, a message queue, search, a CDN) to
  add and when; `docs/observability.md`.
- A guided tour for newcomers, `docs/tutorial/README.md`: seven levels from
  `docker compose up` to a first pull request.
- `CLAUDE.md` and a fuller `AGENTS.md` with code conventions and where to add
  things, so AI assistants can contribute; a section on using them in
  CONTRIBUTING.md.
- README screenshots of the web app (desktop, phone, Arabic and admin) in
  `docs/images/screenshots`, with `scripts/take-screenshots.mjs` and
  `docs/images/README.md` to retake them. The README now follows the same
  section order as the other usmhic projects.
- Open-source checks: CodeQL code scanning (`codeql.yml`), a relative-link
  check for the Markdown docs (`docs.yml`), and release-note categories
  (`.github/release.yml`).

- Venue owners' dashboard in the app works: `GET /api/businesses/mine` lists
  your venues in any review status, and `GET /api/businesses/{id}/dashboard`
  returns this month's revenue, live experiences, travelers served and how
  full each experience is.
- Sign in with Apple is finished on the API. Asking for a provider that has no
  client id now answers "not configured" instead of sending users to a broken
  page.
- `examples/play-api`, a dependency-free Node client that plays a city through
  the public API (CI runs it against the API container), and
  `examples/production-compose`, a Compose overlay that runs the stack behind
  Caddy with automatic HTTPS and no database or storage ports on the host.
- Web unit tests (Vitest) for the shared helpers and the four dictionaries, and
  a mobile CI workflow that type-checks the app and bundles it for Android and
  iOS on every pull request.
- `docs/configuration.md` (every environment variable) and `docs/deployment.md`.

- FreeSolo becomes a history game for travelers. Tell it where you're
  travelling and for how long, and it turns the city into a walk of levels:
  short lessons tied to real places, each with a challenge you solve on the
  spot and a sourced story that unlocks when you do.
- Five cities to play — Tangier, Porto, Córdoba, Rotterdam and Salzburg — with
  33 researched levels (three free per city), each citing its sources.
- A simple game funnel: pick a city, set your days, and follow a winding path
  of levels next to the map; each win shows your next level, nudges you to the
  city pack once the free levels are done, and celebrates a finished city.
- Levels are visual: a photo of every place (veiled until you solve it, so it
  can't give the answer away), key facts as big chips, a short story you can
  expand or listen to, video links, and a postcard collection in My sky.
  Photos come from Wikimedia Commons, are served by the web app, and are
  credited on each photo and on a Photo credits page. Map pins now use
  Wikipedia's coordinates where an article has them.
- Answers are checked against each level's accepted answers; with
  `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` set, an AI model on OpenRouter
  also judges your own wording, other languages and photos, and nudges you
  when you're close.
- Every mission is worth points (✨ 100–250, a fifth less per hint), and a
  global ranking — all time and this week, with a podium — shows who's lit
  up the most of the sky.
- Stardust and star ranks from Nebula to Black Hole, earned in any city and
  never sold, and "My sky": a night sky with a star for every solved level and
  a constellation per city.
- City packs unlock a city's remaining levels for good (free during the pilot).
  Free levels need no account; signed-out progress stays in the browser.
- A Help Center page on playing, and a game-first landing page. Group trips
  stay as the way to play together.
- The game speaks English, French, Spanish and Arabic. Pick a language in the
  header; the landing page, game screens and every city and mission follow it,
  and Arabic is laid out right to left with its own typeface. The API serves
  content in the language asked for (`?lang=` or `Accept-Language`), answers
  are accepted in any of the four, and the AI judge replies in the player's
  language.
- Game content is one JSON file per city and per mission, with a guide in
  `api/src/main/resources/play/README.md`. `node scripts/new-mission.mjs <city>
  <slug>` scaffolds a mission in all four languages, and the API refuses to
  start on incomplete content, naming the file and field to fix.

- Redesigned web app and landing page: a new navy and sunset brand, Plus
  Jakarta Sans headings, one shared header and footer, and layouts built for
  phones first. The trips list, trip pages, sign-in and application pages are
  all rebuilt.
- Route planner at `/planner`: search for places or click the map to add stops,
  reorder them, choose how you travel, split the journey into days, and see the
  distance and time for each leg and day. Signed-in members can save plans,
  and hosts can show a saved route on a trip they host.
- Trip pages on the web and in the app show the host's route on a map, with
  every stop and the leg before it.
- OpenRouteService routing and place search in the API (`/api/routing/**`),
  with per-client rate limits and caching. Without `ORS_API_KEY`, routes fall
  back to marked straight-line estimates and place search is switched off.
- Saved journey plans (`/api/plans`) in a new `planning` schema, and
  `PUT`/`DELETE /api/hosting/listings/{id}/route` to put a plan's route on a
  hosted trip.
- Configurable map tiles (`NEXT_PUBLIC_MAP_TILE_*`). The default is
  OpenStreetMap's public tiles.
- The mobile app uses the same brand colours, heading font and cover colours
  as the web.
- New-logo artwork across web/mobile exports; brand consistency checks in CI.
- Logged web CI checks, pinned CI Node versions, corrected dev/release documentation, and a dated repository review/cleanup record. Scheduled dependency version PRs are paused.

- Public trip pages on the web: `/trips` to browse trips and experiences, and
  `/trips/[id]` with the itinerary, what's included, the host, how full the
  group is, and a sticky join bar on phones. The landing page shows live
  "Leaving soon" trips and its app mockups now show trips.
- Cover photos for listings: hosts can add one from the app; listings without
  one get a colour cover that matches between web and mobile.
- Mobile UI refresh: cover-first feed cards, a photo hero on the listing page,
  a button that reflects your status (request sent, you're going), group-size
  steppers, and self-formatting dates in the host form.

- Multi-day group trips alongside single-session experiences. Trips carry a
  day-by-day itinerary and what the price covers, and don't need a venue.
- Host-approved joining: travelers ask to join with a short intro, and the host
  accepts or declines from the new Host tab. Requests hold no seat. A
  declined traveler can't re-request the same trip.
- "Who's going" on every listing, visible to signed-in members.
- Held seats confirm together once a listing reaches its minimum group size,
  with in-app, push, and email notice.
- `/api/hosting/**` endpoints for a host's listings, venues, and join requests.
- Group chat for every listing, open to the host and travelers holding a
  seat. Members get one notification when a quiet chat wakes up, not one per
  message.

- A documented modular API architecture with schema ownership for identity,
  partners, experiences, bookings, engagement, and media.
- Shared engineering standards, coding-agent guidance, Dependabot configuration,
  and a private security-reporting path.
- Initial public documentation pass: `LICENSE`, `CODE_OF_CONDUCT.md`, issue/PR
  templates, `ARCHITECTURE.md`.

### Changed

- Images are built by one workflow, `docker.yml`, for both apps: smoke-tested on
  pull requests, published from `dev` (which redeploys the live demo) and `main`
  as the branch name plus `sha-<commit>`, and from `vX.Y.Z` tags as `X.Y.Z`,
  `X.Y` and `latest`. Each image has its own build cache. `api-ci.yml` and
  `web-ci.yml` now only run the code checks.
- The API image is built in Spring Boot layers, so a code change ships a small
  layer, and it has a Docker health check. The web image keeps the Next.js build
  cache between local builds and no longer installs curl.
- `dev` is back as the working branch: pull requests go into `dev`, releases
  go from `dev` to `main`, and Android tester builds run from `dev`. CI runs on
  both branches.
- `main` is now the release branch: CI runs on every pull request and on pushes
  to `main`, images publish from `main` (tagged `main` and `sha-…`, plus `dev`
  while the live deployment still pulls it), tester and store builds run from
  `main`, and releases must be tagged on `main`.
- `.env.example` describes every variable, adds the map tile settings and an
  Advanced group of commented-out defaults. Its lines moved, so recreate `.env`
  and `.env.prod` from it (`node scripts/check-env.mjs` reports the mismatch).
- Compose passes `MINIO_BUCKET` and the advanced API settings through, and uses
  `pgsty/minio` and `pgsty/mc`, community builds of MinIO, because MinIO's own
  images are no longer on Docker Hub.
- The guides moved into `docs/`: `docs/development.md`,
  `docs/mobile-delivery.md` and `docs/package-naming.md`.
- `actions/setup-java` v6 and `docker/setup-buildx-action` v4 in workflows.
- The Android tester build skips itself with a notice until its signing and
  Firebase secrets are set, instead of failing every push to `main`.

- `.env.example` is grouped by purpose (app, database, sign-in, file storage,
  then one group per optional service), with each service's port next to its
  settings. Values that only repeated an API default are gone, and each value
  has one name: `STORAGE_URL` is now `MINIO_PUBLIC_URL`, `MINIO_ACCESS_KEY` is
  now `MINIO_USER` (pairing with `MINIO_PASSWORD`, like `POSTGRES_USER`), and
  Compose and the native-run script derive the names each app reads. Compose
  now uses `POSTGRES_USER` and `MINIO_USER`, and passes the optional email,
  push and Google/Apple sign-in keys to the API. Recreate your `.env` from the
  template.
- Web structure: shared `SectionHeading` and `BackLink` components replace
  repeated heading and back-link markup, and the API helpers are named for
  where they run: `lib/server-api.ts` (signed-in server calls, was
  `api-client.ts`), `lib/browser-api.ts` (was `client-api.ts`) and the new
  `lib/public-api.ts` (cached public reads, shared by listings and the game).
- Only approved members can join a listing, and groups cap at twelve
  travelers. Hosts can only list experiences at venues they own.
- The landing page and help center now lead with group trips.

- Added a documented package-naming contract for Java packages, Maven coordinates, JavaScript app names, and Android identifiers.
- Standardized the Android application ID to `com.osascloud.freesolo` for Google Play releases.
- Replaced the API migration history with one multi-schema baseline that creates
  fresh databases and moves legacy `public` tables without dropping their data.
- Consolidated environment configuration into a single root `.env.example`
  and `.gitignore`, replacing the per-service copies that previously lived
  under `api/`, `web/`, and `mobile/`.
- Aligned package, web, container, Compose, documentation, and workflow metadata
  with the usmhic open-source ecosystem.

### Removed

- `better-auth` and `@better-auth/expo` from the mobile app.

- Leftover web helpers from the Prisma era (`lib/api.ts`, `lib/route-config.ts`)
  and a duplicate application form, plus unused API repository queries.

### Fixed

- Scheduled email campaigns could go out twice when more than one API copy
  runs. Each campaign is now claimed with a conditional update before sending.
- Unknown API paths answer 404 instead of a logged 500.

- Mobile sign-in: the app called Better Auth endpoints that the API does not
  serve, so email codes and Google and Apple sign-in failed. It now uses the
  API's own sign-in endpoints and receives the token on its deep link.
- A local stack without `RESEND_API_KEY` could not sign anyone in, because the
  code was sent to Resend and lost. Emails are now written to the API log.
- A fresh `docker compose up` failed to pull the MinIO images.

- The My sky page and the main navigation label are translated (they showed
  English in every language).
- The phone menu opens again: it was sized to the header while the header's
  background blur was on, so it never showed.
- Pages that aren't translated yet (trips, planner, applying, sign-in, legal,
  help center, admin) stay English and left to right when the site is in
  Arabic, instead of mirroring English text.
- Phone layouts: city and trip lists swipe sideways on the landing page, steps
  and reasons are compact rows, level titles on a city's path wrap instead of
  being cut off, the trip controls stack neatly, back links and buttons are
  easier to tap, and reopening a solved mission shows its story.
- Admin listing dates entered as DD/MM/YYYY no longer show "Invalid Date" or
  swap the day and month.
- Filled seats now count booked seats, not bookings, so a two-seat booking no
  longer leaves room to oversell. Joining and approving lock the listing row
  so two travelers can't take the last seat at the same time.
- The mobile host form loads the member's venues from the API; it previously
  read a field `/api/users/me` never returned, so no venue ever appeared.
- The landing page no longer says cards are charged; FreeSolo doesn't take
  payment.

- `mobile-ci.yml` type-check step no longer silently no-ops — `mobile/package.json`
  now has a real `types:check` script.

### Security

- Updated packages with known vulnerabilities in the web and mobile apps.

## [0.1.0] - 2026-07-18

### Added

- Spring Boot 4 REST API, Next.js 16 web app, and Expo mobile app.

[Unreleased]: https://github.com/usmhic/freesolo/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/usmhic/freesolo/releases/tag/v0.1.0
