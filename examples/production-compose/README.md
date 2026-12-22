# Example: production deployment with Docker Compose

An overlay for the root `docker-compose.yml` that runs FreeSolo on one server
behind [Caddy](https://caddyserver.com/), which serves HTTPS with certificates
it fetches and renews itself. Compared with the local stack it:

- publishes only ports 80 and 443 (Caddy); PostgreSQL, MinIO, the API and the
  web app are reachable only inside the Compose network;
- serves the web app, the API and uploaded files on three host names;
- runs the API with its `production` profile, secure cookies and `CORS_ORIGINS`
  pinned to the web app's address.

It is a starting point, not the only way to deploy: the live demo runs the same
images behind Dokploy (see [docs/deployment.md](../../docs/deployment.md)).

## Files

| File | Purpose |
| --- | --- |
| `compose.production.yml` | The overlay: closes host ports, adds Caddy, sets production settings |
| `Caddyfile` | One site per host name, each proxied to its service |
| `hosts.env.example` | The three host names; copy to `hosts.env` |

## Run

You need a server with Docker Compose 2.24 or newer, and DNS records for three
host names pointing at it, for example `freesolo.example.org`,
`api.freesolo.example.org` and `files.freesolo.example.org`.

1. From the repository root, create `.env.prod` from the template and fill it
   for production (see [docs/configuration.md](../../docs/configuration.md)):

   ```bash
   cp .env.example .env.prod
   ```

   Use long random values for `POSTGRES_PASSWORD`, `AUTH_SECRET` and
   `MINIO_SECRET_KEY` (`openssl rand -base64 32`), keep the password in
   `DATABASE_URL` equal to `POSTGRES_PASSWORD`, and set the public URLs:

   ```dotenv
   APP_URL=https://freesolo.example.org
   API_URL=https://api.freesolo.example.org
   EXPO_PUBLIC_API_URL=https://api.freesolo.example.org
   MINIO_PUBLIC_URL=https://files.freesolo.example.org
   ```

2. Set the host names:

   ```bash
   cp examples/production-compose/hosts.env.example examples/production-compose/hosts.env
   # edit hosts.env
   ```

3. Check the merged configuration, then start:

   ```bash
   docker compose -f docker-compose.yml -f examples/production-compose/compose.production.yml \
     --env-file .env.prod --env-file examples/production-compose/hosts.env config --quiet
   docker compose -f docker-compose.yml -f examples/production-compose/compose.production.yml \
     --env-file .env.prod --env-file examples/production-compose/hosts.env up -d --build
   ```

Open `https://<WEB_HOST>` once Caddy has its certificates (watch
`docker compose logs -f caddy`). The account whose email matches `ADMIN_EMAIL`
gets the admin role when it signs in.

## Notes

- Back up the `postgres_data` and `minio_data` volumes; `caddy_data` holds the
  certificates.
- The web image inlines `APP_URL` and `API_URL` at build time, so rebuild the
  `web` service after changing either.
- To use a managed database or S3 service instead, point `DATABASE_URL` or the
  `MINIO_*` settings at it and remove the `db` or `minio` services with another
  overlay.
