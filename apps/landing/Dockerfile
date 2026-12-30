# syntax=docker/dockerfile:1
# Build from the repository root: the site imports the colours of apps/web.
#   docker build -f apps/landing/Dockerfile \
#     --build-arg NEXT_PUBLIC_SITE_URL=https://example.it \
#     --build-arg NEXT_PUBLIC_APP_URL=https://app.example.it -t suiteasd-landing .

FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 LANDING_STATIC=1
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/landing/package.json apps/landing/
RUN --mount=type=cache,target=/root/.npm npm ci --workspace apps/landing --include-workspace-root --no-audit --no-fund
COPY apps/landing apps/landing
COPY apps/web/src/app/globals.css apps/web/src/app/globals.css
# Both addresses are written into the pages at build time.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_APP_URL
RUN npm run build -w apps/landing

FROM caddy:2-alpine
COPY apps/landing/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/landing/out /srv
USER 1000
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --retries=5 CMD wget --quiet --spider http://127.0.0.1:8080/ || exit 1
