# Example: play a city through the API

A small Node script that plays FreeSolo the way the web app does, using only the
public endpoints that need no account:

1. checks `GET /actuator/health`;
2. lists the cities (`GET /api/play/cities`);
3. plans a journey (`POST /api/play/journeys`);
4. opens the first free level (`GET /api/play/lessons/{id}`);
5. optionally tries an answer (`POST /api/play/lessons/{id}/attempts`).

It has no dependencies: Node 22 or newer is enough.

## Run

Start the stack from the repository root (`docker compose up --build`), then:

```bash
cd examples/play-api
node index.mjs
```

Options:

| Option | Default | Meaning |
| --- | --- | --- |
| `--api` | `$API_URL`, then `http://localhost:8080` | API base URL |
| `--lang` | `en` | `en`, `fr`, `es` or `ar` |
| `--city` | the first city | A city id, such as `porto` |
| `--days` | `1` | Journey length, 1 to 14 days |
| `--answer` | none | An answer to try on the first free level |

For example, a two-day journey in Porto, in French:

```bash
node index.mjs --city porto --days 2 --lang fr
```

Signed-out answers are not saved, so trying one changes nothing on the server.
It does count toward the API's per-minute rate limit, and when the API has
`OPENROUTER_API_KEY` set, a wrong answer may be sent to the AI judge.

## Test

```bash
node --test
```

The tests run the script against a fake API with fictional data. CI also runs
the script against the real API container in `.github/workflows/api-ci.yml`.
