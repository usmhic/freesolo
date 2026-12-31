# Repository guide for coding agents

This file is for AI coding assistants (Claude Code, Codex, Copilot, Cursor and
others) and for people who want the short version. `CLAUDE.md` imports it.
Humans should also read [CONTRIBUTING.md](./CONTRIBUTING.md).

## Product

FreeSolo is an open-source history game for the city you're in, with small
group trips for solo travelers. Players solve levels tied to real places, earn
miles (the API field is still `stardust`), collect passport stamps and climb travel ranks; hosts run trips and experiences that members
join. Maintained by usmhic, AGPL-3.0-or-later with a commercial option (`LICENSING.md`).

## Map

| Path | What lives there |
| --- | --- |
| `api/` | Java 21 / Spring Boot 4 modular monolith. Owns auth, business rules and the PostgreSQL schema. |
| `api/src/main/java/com/freesolo/api/` | `controller/` → `service/` → `repository/` + `entity/`; `dto/<domain>/` request and response records; `config/`, `security/`, `exception/`; `module/` lists domain schemas and allowed dependencies. |
| `api/src/main/resources/db/migration/` | Flyway migrations, `V<n>__<what>.sql`. |
| `api/src/main/resources/play/cities/` | Game content: one JSON file per city and per mission ([guide](./api/src/main/resources/play/README.md)). |
| `web/` | Next.js App Router app: public site, game, planner, admin and help center. Proxies `/api/**` to the API. |
| `web/lib/` | Shared helpers (API clients, auth, i18n, formatting); unit tests in `web/lib/__tests__/`. |
| `mobile/` | Expo app. Read [`mobile/AGENTS.md`](./mobile/AGENTS.md) before changing it. |
| `docs/site/` | The project website on GitHub Pages: a pitch in four languages and technical pages in English ([guide](./docs/site/README.md)). Update its texts in `content/` when a feature they describe changes. |
| `examples/` | Runnable examples: an API client and a production Compose overlay. |
| `observability/` | Prometheus and Grafana files for the optional `observability` Compose profile. |
| `docs/` | Configuration, deployment, development, scaling, observability, mobile delivery, tutorial. |
| `scripts/` | Environment, brand-asset, mission-scaffold and CI helpers. `check-env.mjs` and `with-root-env.mjs` are shared with other repos: keep them identical, don't edit them here. |

Read [ARCHITECTURE.md](./ARCHITECTURE.md) before changing service boundaries,
and [docs/scaling.md](./docs/scaling.md) before adding infrastructure.

## Commands

Toolchain versions are pinned in `mise.toml` (Java 21, Maven 3.9, Node 24, pnpm 11).

| Task | Command |
| --- | --- |
| Full stack | `cp .env.example .env` (fill the 3 secrets), then `docker compose up --build` |
| API tests | `cd api && mvn -B verify` (needs PostgreSQL; see [docs/development.md](./docs/development.md#tests-and-checks)) |
| One API test | `cd api && mvn -B test -Dtest=PlayServiceTest` |
| Web checks | `cd web && pnpm install --frozen-lockfile && pnpm run types:check && pnpm run lint && pnpm run test && pnpm run build` |
| Mobile checks | `cd mobile && pnpm install --frozen-lockfile && pnpm run types:check` |
| Example tests | `node --test "examples/**/*.test.mjs"` |
| Environment template | `node scripts/check-env.mjs` |
| Compose files | `docker compose config --no-interpolate --quiet` |
| New game mission | `node scripts/new-mission.mjs <city> <slug>`, then `cd api && mvn test -Dtest=PlayContentTest` |

Sign-in codes go to the API log when `RESEND_API_KEY` is empty:
`docker compose logs api | grep "sign-in code"`.

## Code conventions

**API (Java)**
- 4-space indent. Lombok for entities and services (`@RequiredArgsConstructor`, `@Slf4j`); Java records for DTOs.
- Controllers stay thin: validate with `@Valid`, call one service method, return `ResponseEntity`.
- Signal client errors with `ApiException.badRequest/notFound/forbidden/...`; `GlobalExceptionHandler` turns them into `{ status, error, message }`.
- New tables go in their owning domain schema through a new Flyway migration; never edit an applied one. Update [`api/MODULES.md`](./api/MODULES.md) when a module boundary changes.
- Time comes from the injected `Clock` so tests can fix it.
- Tests: JUnit 5, AssertJ and Mockito, named as sentences (`ownerSeesRevenue...`). External HTTP is faked with a local `HttpServer`, never called for real.
- Background jobs must be safe with several API copies running (claim work with a conditional `UPDATE`, as `EmailCampaignRepository.claimForSending` does).

**Web (TypeScript)**
- `strict` TypeScript, double quotes, 2-space indent; follow the surrounding file's style (there is no formatter run in CI).
- Server components by default; `"use client"` only for interactive pieces.
- Every user-facing string in the game goes into all four dictionaries in `web/lib/i18n/dictionaries/` (`en`, `fr`, `es`, `ar`); a test checks keys and placeholders match. Arabic is right to left.
- Server-only values never go in `NEXT_PUBLIC_*`.
- Pure helpers get Vitest tests next to the others in `web/lib/__tests__/`.

**Mobile**: see [`mobile/AGENTS.md`](./mobile/AGENTS.md). Never edit the generated `ios/` or `android/` folders.

**Game content**: every text in four languages, at least one source link per mission, and never change a live mission `id` (progress is stored by it).

## Where to add things

| Change | Touch |
| --- | --- |
| API endpoint | controller, service, DTO record, a test, the endpoint table in `api/README.md`, and `SecurityConfig` if it is public |
| Database change | new `V<n>__<what>.sql`, entity, repository; `api/MODULES.md` if ownership changes |
| Environment variable | `application.yml` (with a default), `.env.example` (comment, grouped), `docker-compose.yml`, `docs/configuration.md` |
| Web page | `web/app/...`, strings in all four dictionaries |
| Infrastructure service | an optional Compose profile, its docs, and a row in the table in `docs/scaling.md` |

## Working as an agent

- For the bigger picture, the [guided tour](./docs/tutorial/README.md) walks a request end to end.
- Run the checks for every part you changed before calling a task done, and say which ones you
  couldn't run (the API tests need PostgreSQL).
- Ask a maintainer before changing CI publishing, deployment settings, or the shared scripts.

## Guardrails

- Never add a dependency whose licence conflicts with the AGPL or with selling a commercial licence. MIT, BSD,
  ISC, Apache-2.0, MPL-2.0 and LGPL are fine; GPL, AGPL and non-commercial ones are not.
- The API owns data and authentication; web and mobile go through it over HTTP.
- No breaking changes to routes, env var names or data without a migration path and a `CHANGELOG.md` entry under "Breaking".
- Keep secrets out of Git, logs and test fixtures; template secrets in `.env.example` stay empty.
- Don't add a dependency when the standard library or an existing one does the job.
- Branch from `main`, open pull requests into `main`, use Conventional Commits (`feat(api): …`, `fix(web): …`, `docs: …`). `main` is the only long-lived branch; releases are `vX.Y.Z` tags on it.
- Update `CHANGELOG.md` (Unreleased) for anything a user or operator would notice.
- Done means: the checks for every part you touched pass, docs match the behaviour, and the pull request explains how you tested it.
