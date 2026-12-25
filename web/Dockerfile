# syntax=docker/dockerfile:1
# FreeSolo web app. Build: docker build -t freesolo-web:local ./web
#   (--build-arg APP_URL=… --build-arg API_URL=… for anything but the live demo)
# Published as ghcr.io/usmhic/freesolo-web (see docs/deployment.md).

# ── Base ──────────────────────────────────────────────────────────────────────
FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable

# ── Dependencies ──────────────────────────────────────────────────────────────
FROM base AS deps
COPY --link package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

# ── Build ─────────────────────────────────────────────────────────────────────
FROM base AS builder

# Consumed at BUILD time: Next.js bakes `rewrites()` into routes-manifest.json
# and inlines APP_URL (as NEXT_PUBLIC_APP_URL) into the client bundle, so
# supplying these only at runtime has no effect on either. API_INTERNAL_URL is
# optional and lets the /api proxy use a private address (Compose: http://api:8080).
ARG API_URL=https://api.freesolo.osas.cloud
ARG API_INTERNAL_URL=
ARG APP_URL=https://freesolo.osas.cloud
# Optional map tile provider; empty means OpenStreetMap's public tiles.
ARG NEXT_PUBLIC_MAP_TILE_URL=
ARG NEXT_PUBLIC_MAP_TILE_DARK_URL=
ARG NEXT_PUBLIC_MAP_TILE_ATTRIBUTION=
ENV API_URL=${API_URL} \
    API_INTERNAL_URL=${API_INTERNAL_URL} \
    APP_URL=${APP_URL} \
    NEXT_PUBLIC_MAP_TILE_URL=${NEXT_PUBLIC_MAP_TILE_URL} \
    NEXT_PUBLIC_MAP_TILE_DARK_URL=${NEXT_PUBLIC_MAP_TILE_DARK_URL} \
    NEXT_PUBLIC_MAP_TILE_ATTRIBUTION=${NEXT_PUBLIC_MAP_TILE_ATTRIBUTION}

COPY --link --from=deps /app/node_modules ./node_modules
COPY --link . .

# The .next/cache mount keeps Next.js's build cache between local builds.
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    --mount=type=cache,target=/app/.next/cache \
    pnpm run postinstall && pnpm run build

# ── Production runner ─────────────────────────────────────────────────────────
FROM node:24-alpine AS runner
WORKDIR /app

LABEL org.opencontainers.image.title="freesolo-web" \
      org.opencontainers.image.source="https://github.com/usmhic/freesolo" \
      org.opencontainers.image.description="FreeSolo web app (Next.js)" \
      org.opencontainers.image.authors="usmhic" \
      org.opencontainers.image.licenses="AGPL-3.0-or-later"

# API_URL here only serves server-side calls (lib/public-api.ts); set
# API_INTERNAL_URL with -e to reach the API over an internal address, e.g.
# http://api:8080 inside Compose.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    API_URL=https://api.freesolo.osas.cloud

RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 --ingroup nodejs nextjs

# Next.js standalone output
COPY --link --from=builder /app/public ./public
COPY --link --from=builder --chown=1001:1001 /app/.next/standalone ./
COPY --link --from=builder --chown=1001:1001 /app/.next/static     ./.next/static

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
