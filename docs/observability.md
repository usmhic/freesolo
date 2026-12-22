# Observability

The API publishes metrics in Prometheus format through Spring Boot Actuator and
Micrometer: HTTP request rates and latency per endpoint, database connection
pool use, JVM memory and CPU. They are **off by default**. An optional Compose
profile runs Prometheus and a ready-made Grafana dashboard next to the stack.

## Run it locally

```bash
MANAGEMENT_ENDPOINTS=health,info,prometheus docker compose --profile observability up -d --build
```

(On PowerShell, set `$env:MANAGEMENT_ENDPOINTS="health,info,prometheus"` first.)
You can also put `MANAGEMENT_ENDPOINTS=health,info,prometheus` in your `.env`.

| What | Where |
| --- | --- |
| Grafana, dashboard "FreeSolo API" | http://localhost:3003 (local only, no login) |
| Prometheus | http://localhost:9090 |
| Raw metrics | http://localhost:8080/actuator/prometheus |

Play a few levels or click around the web app, and the dashboard fills in:

| Panel | Question it answers |
| --- | --- |
| Requests per second by endpoint | What are people using right now? |
| Latency p95 by endpoint | Which endpoint is slow for the unluckiest 5%? |
| Server errors per second | Is anything failing? |
| Database connections | Is the pool (10 per API copy) close to full? |
| JVM heap used | Does the API need more memory? |
| CPU | Does it need more CPU, or more copies? |

The files live in [`observability/`](../observability): `prometheus.yml` (what
to scrape) and Grafana's provisioning and dashboard JSON. Edit the dashboard in
Grafana, export it as JSON, and replace `freesolo-api.json` to share changes.

## Settings

| Variable | Default | Meaning |
| --- | --- | --- |
| `MANAGEMENT_ENDPOINTS` | `health,info` | Actuator endpoints the API exposes. Add `prometheus` to publish metrics. |
| `PROMETHEUS_PORT` | `9090` | Host port for Prometheus (bound to 127.0.0.1). |
| `GRAFANA_PORT` | `3003` | Host port for Grafana (bound to 127.0.0.1). |

## In production

Metrics reveal traffic and internals, so never serve `/actuator/prometheus`
publicly:

- scrape the API over a private network (the Compose network, a VPC, or a
  platform's private service address);
- block the path at the proxy. The Caddyfile in
  [`examples/production-compose`](../examples/production-compose) already
  answers 404 for it;
- for hosted dashboards and alerts, point Grafana Cloud's agent (or any
  Prometheus) at the private address.

Good first alerts: 5xx rate above 1% for 5 minutes, p95 latency above 1 s for
10 minutes, and database connections at the pool maximum.
