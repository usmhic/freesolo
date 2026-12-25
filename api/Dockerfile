# syntax=docker/dockerfile:1
# FreeSolo API. Build: docker build -t freesolo-api:local ./api
# Published as ghcr.io/usmhic/freesolo-api (see docs/deployment.md).

# ── Build ─────────────────────────────────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /build

# Dependencies first, so this layer is reused until pom.xml changes. The cache
# mount keeps Maven's repository between local builds.
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline

COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests \
 && cp target/*.jar app.jar \
 && java -Djarmode=tools -jar app.jar extract --layers --launcher --destination layers

# ── Runtime ───────────────────────────────────────────────────────────────────
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

LABEL org.opencontainers.image.title="freesolo-api" \
      org.opencontainers.image.source="https://github.com/usmhic/freesolo" \
      org.opencontainers.image.description="FreeSolo Spring Boot API" \
      org.opencontainers.image.authors="usmhic" \
      org.opencontainers.image.licenses="AGPL-3.0-or-later"

RUN addgroup -S app && adduser -S app -G app

# Spring Boot layers, least to most often changed: a code change rebuilds and
# pushes only the last, small layer.
COPY --from=build --chown=app:app /build/layers/dependencies/ ./
COPY --from=build --chown=app:app /build/layers/spring-boot-loader/ ./
COPY --from=build --chown=app:app /build/layers/snapshot-dependencies/ ./
COPY --from=build --chown=app:app /build/layers/application/ ./

USER app
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- http://localhost:8080/actuator/health > /dev/null || exit 1

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "org.springframework.boot.loader.launch.JarLauncher"]
