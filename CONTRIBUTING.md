# Contributing to FreeSolo

Read [ARCHITECTURE.md](./ARCHITECTURE.md) first — it explains the repository
structure and why the API, web, and mobile boundaries fall where they do.
Repository-wide conventions live in [STANDARDS.md](./STANDARDS.md), and the
concise machine-readable working map lives in [AGENTS.md](./AGENTS.md).

New here? The [guided tour](./docs/tutorial/README.md) takes an afternoon and
walks you from `docker compose up` to your first pull request.

Thank you for contributing. By participating, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Start locally

Install Docker 24+ with Compose v2, then:

```bash
git clone https://github.com/usmhic/freesolo.git
cd freesolo
cp .env.example .env
# Fill the empty secret values in .env (keep safe localhost defaults), then start Compose.
docker compose up --build
```

On PowerShell, use `Copy-Item .env.example .env`. `.env.example` carries working
localhost defaults for everything that is not a secret, so only the passwords
and the JWT secret need values. `.env` is gitignored; never commit it. The web app is available at http://localhost:3002. Native tool versions are pinned in `mise.toml` for contributors working on an individual service.

## Make a change

1. Create a focused branch from `main` (`feat/...`, `fix/...`, `docs/...`, or `chore/...`) and open the pull request into `main`. `main` is the only long-lived branch; releases are `vX.Y.Z` tags on it.
2. Keep API, web, and mobile concerns inside their existing top-level directories.
3. Add migrations when the database schema changes; never edit a deployed schema manually.
4. Add every new configuration variable to root `.env.example`, in the section it belongs to, with a comment explaining what it does. Give it a working localhost default when it is not a secret; leave it empty with a comment explaining how to generate it when it is. Keep your own `.env` in the same order so a diff between the two stays readable, and never commit it.
5. Update the nearest README when behavior or setup changes.

Use [Conventional Commits](https://www.conventionalcommits.org/), for example
`fix(api): close the booking cancellation race` or `docs: clarify mobile setup`.

## Checks

Run the checks for every area you changed:

```bash
mvn -f api/pom.xml verify          # needs PostgreSQL, see docs/development.md
pnpm --dir web install --frozen-lockfile
pnpm --dir web types:check
pnpm --dir web lint
pnpm --dir web test
pnpm --dir web build
pnpm --dir mobile install --frozen-lockfile
pnpm --dir mobile types:check
node --test "examples/**/*.test.mjs"
node scripts/check-env.mjs
```

[docs/development.md](./docs/development.md#tests-and-checks) explains each check and
how to run the API tests against a local PostgreSQL.

Validate cross-service changes from the repository root:

```bash
docker compose config --quiet
docker compose up --build
```

## Using AI assistants

AI coding assistants are welcome. [AGENTS.md](./AGENTS.md) (imported by
`CLAUDE.md`) gives them the map, commands and conventions. You stay the author:
read and run what the assistant wrote, make sure the checks pass, and say in the
pull request which parts it generated. Never paste secrets or private data into
an assistant.

## Pull requests

Use the pull-request template and include:

- the problem and why the change is needed;
- the implementation scope and any trade-offs;
- commands or manual flows used to verify it;
- screenshots for visible UI changes;
- migration, configuration, or compatibility notes.

Keep pull requests small enough to review. CI must pass, and reviews should resolve before merge. Never include credentials, personal data, generated build output, or local `.env` files.

Before your first pull request is merged, you accept the short [contributor agreement](./CLA.md) by
ticking its box. You keep your copyright; the agreement lets the project be offered under the
[AGPL and a commercial licence](./LICENSING.md).

For help, open an issue or GitHub Discussion.
