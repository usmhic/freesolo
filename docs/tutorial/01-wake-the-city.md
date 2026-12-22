# Level 1: Wake the city (100 ✨)

```bash
git clone https://github.com/usmhic/freesolo.git && cd freesolo
cp .env.example .env
```

Open `.env` and fill the three empty secrets. Any long random strings will do
locally:

```bash
openssl rand -base64 24   # POSTGRES_PASSWORD
openssl rand -base64 32   # AUTH_SECRET (at least 32 characters)
openssl rand -base64 24   # MINIO_SECRET_KEY
```

Then:

```bash
docker compose up --build
```

The first build takes a few minutes. Meanwhile, here's what is starting:

```mermaid
flowchart LR
    DB[(db<br/>PostgreSQL)] --> API[api<br/>Spring Boot :8080]
    MINIO[(minio<br/>file storage)] --> INIT[minio-init<br/>creates the bucket] --> API
    API --> WEB[web<br/>Next.js :3002]
```

Compose starts them in that order because each service waits for the one
before it to report healthy (look for `depends_on` and `healthcheck` in
`docker-compose.yml`).

**Checkpoint:** http://localhost:3002 shows the game's landing page, and
http://localhost:8080/actuator/health says `{"status":"UP",…}`.

> 🧭 Stuck? `docker compose ps` shows what's healthy and
> `docker compose logs api` shows why something isn't.

### Quick quiz

<details>
<summary>Why does `api` wait for `db` and `minio-init` before it starts?</summary>

Each has a `healthcheck`, and `api` lists them under `depends_on` with `condition: service_healthy` (or `service_completed_successfully` for the one-shot `minio-init`), so the API never boots against a database that isn't ready.

</details>

---

[Contents](./README.md) · [Level 2: Sign in without a mailbox (100 ✨)](./02-sign-in.md) →
