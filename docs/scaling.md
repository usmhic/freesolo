# Hosting and scaling FreeSolo

How FreeSolo runs today, where each part should be hosted as it grows, and
which extra services are worth adding at each stage, and which are not. For
how the code is organised, read [ARCHITECTURE.md](../ARCHITECTURE.md) first.

The costs below are rough monthly orders of magnitude for planning, not
quotes. Check your provider's current prices before you commit.

Players are mostly in Europe and Morocco, so prefer EU regions (for example
Frankfurt, Paris, Amsterdam or Madrid) for servers and the database. FreeSolo
stores personal data (emails, names, photos, applications): plan for GDPR for
EU users and Morocco's Law 09-08 (supervised by the CNDP) for Moroccan users,
including where data is stored and who processes it. This is not legal advice.

## The system today

```mermaid
flowchart LR
    subgraph Clients
        B[Browser]
        M[Expo app<br/>iOS and Android]
    end
    subgraph Server["One server (Dokploy, or Compose + Caddy)"]
        W["web<br/>Next.js :3000"]
        A["api<br/>Spring Boot :8080"]
        P[("PostgreSQL 16<br/>one schema per domain")]
        S[("MinIO<br/>S3-compatible files")]
    end
    subgraph External["External services (all optional)"]
        R[Resend<br/>email]
        O[OpenRouter<br/>AI answer judge]
        RS[OpenRouteService<br/>routes and places]
        E[Expo push]
        T[OpenStreetMap tiles]
    end
    B -->|HTTPS| W
    W -->|"/api/** proxy"| A
    M -->|"HTTPS + Bearer JWT"| A
    B -->|photos| S
    B -->|map tiles| T
    A --> P
    A --> S
    A --> R & O & RS & E
```

What makes this easy to scale:

| Part | State it keeps | Can it run more copies? |
| --- | --- | --- |
| `web` | None. Sessions are signed JWT cookies; the ISR page cache is per copy and refills itself. | Yes, behind any load balancer. |
| `api` | None in memory that matters: sessions are JWTs, files go to S3, game content is read-only JSON. Two exceptions are listed below. | Yes. |
| PostgreSQL | All data. Flyway migrates on start and takes a database lock, so several API copies can start at once. | One primary; add read replicas later. |
| MinIO / S3 | Uploaded photos and documents. | Use a managed S3 service instead of scaling MinIO yourself. |

The two things to know before running more than one API copy:

1. **Rate limits are per copy.** `RateLimiter` counts requests in memory, so
   with three copies a client gets up to three times the limit. That's fine
   for its job (protecting the OpenRouteService and OpenRouter quotas from one
   noisy client) until you run many copies; then move it to Redis (stage 2).
2. **Scheduled campaigns run on every copy.** Each copy checks for due email
   campaigns every minute. A campaign is claimed with one conditional `UPDATE`
   before any email goes out, so only one copy sends it.

## Stage 1: pilot (today, up to a few thousand players)

One server runs everything: the live demo works this way.

| Part | Where | Why |
| --- | --- | --- |
| web, api, PostgreSQL, MinIO | One VPS with 2–4 vCPU and 4–8 GB RAM, run by Dokploy or by [`examples/production-compose`](../examples/production-compose) | One bill, one place to look, nothing to coordinate. |
| Backups | Nightly `pg_dump` and a MinIO mirror to another provider's object storage | A single server is a single point of failure; backups are the plan B. |
| Email, AI, routing, push | Resend, OpenRouter, OpenRouteService and Expo free or entry tiers | All optional; the app degrades gracefully without each. |

Rough cost: **€10–30 a month** plus paid tiers of the external services as
usage grows.

Turn on the [observability profile](./observability.md) when you want to see
request rates and latency before you decide to grow.

## Stage 2: launch (tens of thousands of players)

Move the stateful parts to managed services first; they are the hardest to
run well yourself. Then run two or more copies of each app.

```mermaid
flowchart LR
    CDN["CDN<br/>static files, photos"] --> LB[Load balancer / HTTPS]
    LB --> W1[web] & W2[web]
    LB --> A1[api] & A2[api]
    W1 & W2 -->|internal| A1 & A2
    A1 & A2 --> PG[("Managed PostgreSQL<br/>+ connection pooler")]
    A1 & A2 --> RD[("Redis<br/>rate limits, caches")]
    A1 & A2 --> OBJ[("Managed S3<br/>e.g. R2, S3, Spaces")]
    A1 & A2 -.metrics.-> MON[Grafana / Prometheus]
```

| Part | Where | Notes |
| --- | --- | --- |
| web, api | A container platform (Fly.io, Render, Railway, Cloud Run, ECS) or two VPS behind a load balancer | Use the `sha-<commit>` images from GHCR. Start with 2 copies of each for zero-downtime deploys. |
| PostgreSQL | Managed (Neon, Supabase, Crunchy, RDS, Cloud SQL, DigitalOcean) with daily backups and point-in-time recovery | Each API copy opens up to 10 connections (`hikari.maximum-pool-size`). Add PgBouncer or the provider's pooler before copies × 10 approaches the database's limit. |
| Files | Managed S3-compatible storage | Set `MINIO_ENDPOINT`, `MINIO_PUBLIC_URL` and the keys; no code change. Put a CDN in front of `MINIO_PUBLIC_URL`. |
| Map tiles | A tile provider (MapTiler, Stadia, Thunderforest) via `NEXT_PUBLIC_MAP_TILE_*` | OpenStreetMap's public tiles are not meant for production traffic. |
| Redis | Managed (Upstash, Redis Cloud, ElastiCache) | Shared rate limits and a cache for OpenRouteService routes and AI verdicts, which repeat often and cost money. Add it when you run more than two API copies. |
| Monitoring | Grafana Cloud free tier, or the observability profile on a small server | Scrape `/actuator/prometheus` over the private network only. Add error tracking (Sentry or similar) to web and API. |

Rough cost: **€80–250 a month**, most of it the managed database.

## Stage 3: growth (hundreds of thousands of players)

```mermaid
flowchart LR
    EDGE["CDN / edge<br/>web + photos"] --> LB[Load balancer]
    LB --> WEB["web × N<br/>autoscaled"]
    LB --> API["api × N<br/>autoscaled"]
    API --> PGB[PgBouncer] --> PG[("PostgreSQL primary")]
    PG -.replication.-> RR[("read replica<br/>leaderboard, reports")]
    API --> RD[("Redis")]
    API --> OUT[("outbox table")] --> WK["worker<br/>email + push"]
    WK -.when needed.-> MQ[[RabbitMQ]]
    API --> OBJ[("S3 + CDN")]
    API & WK -.metrics, traces.-> MON[Observability]
```


| Need | Change |
| --- | --- |
| More API capacity | Autoscale the API on CPU and p95 latency. It is stateless, so this is configuration, not code. |
| Read-heavy pages (cities, leaderboard) | Cache API responses in Redis, add a PostgreSQL read replica for the leaderboard and admin reports. |
| Email and push fan-out | Move campaign sending and push notifications off the request path into a worker: an outbox table polled by a worker first; RabbitMQ when several consumers or retries with back-off are needed. |
| Splitting the API | The modules already own separate schemas (see [`api/MODULES.md`](../api/MODULES.md)), so the busiest one (for example `bookings` or the game) can become its own service behind the same `/api/**` routes. Do this only when one module's load or release pace really differs. |
| Global players | Serve web from several regions or the edge; keep one primary database region and read replicas close to players. |

## Services we considered

| Service | Verdict | Why |
| --- | --- | --- |
| Prometheus + Grafana | **Added** as an optional Compose profile | You can't scale what you can't see. Off by default, costs nothing until used. See [observability.md](./observability.md). |
| Redis | Stage 2 | Needed only when rate limits must be shared across API copies, or to cache paid API calls. One copy doesn't need it. |
| RabbitMQ (or another broker) | Stage 3, after an outbox | Today's background work (scheduled campaigns) is small and now safe across copies. A broker adds a stateful service to run and monitor; an outbox table in PostgreSQL gets most of the benefit first. |
| Elasticsearch / OpenSearch | Not planned | Search is by city and category over a small catalogue. PostgreSQL indexes (and `pg_trgm` for fuzzy text) are enough for a long time. |
| Kubernetes | Not before stage 3 | A managed container platform runs two stateless images with less effort. |
| CDN | Stage 2 | Cheap and effective for Next.js static files and uploaded photos. |
| Separate auth service (Keycloak, Auth0) | Not planned | Passwordless codes plus Google and Apple sign-in already live in the API. |

## Scaling checklist

Before running more than one API copy:

- [ ] Images are deployed by `sha-<commit>` tag, so every copy runs the same build.
- [ ] `AUTH_SECRET` is identical everywhere (web and every API copy).
- [ ] `MINIO_*` points at shared object storage, never at a local disk.
- [ ] Database connections fit: copies × 10 ≤ the database's limit, or a pooler is in front.
- [ ] `CORS_ORIGINS`, `COOKIE_SECURE` and `COOKIE_SAME_SITE` are set for production (see [deployment.md](./deployment.md)).
- [ ] Health checks point at `/actuator/health` (API) and `/` (web).
- [ ] Metrics are scraped privately and alerts exist for 5xx rate and p95 latency.
