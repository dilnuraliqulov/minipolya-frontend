# syntax=docker/dockerfile:1
#
# MiniPolya web image: npm builds both apps, Caddy serves the result.
#
#   ghcr.io/dilnuraliqulov/minipolya-web:<sha-xxxxxxx | staging | vX.Y.Z | prod>
#
# Built ONCE per main commit by .github/workflows/publish.yml and run unchanged on staging
# and prod: nothing environment-specific is compiled in. The bot, the Mini App name, the
# support account, the Yandex key and the environment arrive as container environment
# variables, and docker/entrypoint.sh writes them into /srv/runtime-config.js at start
# (docs/deployment.md). The Caddyfile on the servers is minipolyaBackend's deploy/Caddyfile,
# mounted over this image's fallback copy.
#
# The two apps are one Vite build (index.html → Mini App, admin.html → admin panel), so one
# image carries both. linux/amd64 is what CI publishes; the Dockerfile itself also builds on
# ARM.

# ---------------------------------------------------------------------------------------
# Stage 1 — build. Node, node_modules and the TypeScript compiler live only here. Nothing
# from this stage reaches the server image except dist/.
# ---------------------------------------------------------------------------------------
FROM node:22-bookworm-slim AS build

WORKDIR /build

# Playwright is a devDependency used only by `npm run e2e`; without this every build would
# download a Chromium nobody runs.
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

# The lockfile first, in its own layer: a change to the source re-uses the installed tree.
# `npm ci` installs exactly what package-lock.json pins. The cache mount keeps npm's download
# cache between local builds (CI's layer cache, type=gha, keeps the layer itself).
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

COPY . .

# A .env file must never reach the build: Vite would inline its VITE_* values into the public
# bundle. .dockerignore keeps them out; this fails the build if that ever stops working.
RUN if find . -maxdepth 3 -name '.env*' -not -path './node_modules/*' | grep -q .; then \
      echo "A .env file is in the build context — check .dockerignore." >&2; exit 1; \
    fi

# VITE_API_URL stays empty: the API is always /api on the same origin (Caddy forwards it).
# NODE_ENV=production makes import.meta.env.DEV false, which drops the dev sign-in picker
# and the .env.local fallback of the runtime config from the bundle.
ENV NODE_ENV=production \
    VITE_API_URL="" \
    NODE_OPTIONS=--max-old-space-size=1024
RUN npm run build

# ---------------------------------------------------------------------------------------
# Stage 2 — serve. Caddy and the built files, nothing else: no Node, no npm, no sources.
# ---------------------------------------------------------------------------------------
FROM caddy:2.10-alpine AS runtime

# a=rX: files read-only, directories r-x (444 would leave /srv/assets unlistable for a
# non-root reader).
COPY --from=build --chown=root:root --chmod=a=rX /build/dist /srv
COPY --chmod=444 docker/Caddyfile /etc/caddy/Caddyfile
COPY --chmod=555 docker/entrypoint.sh /usr/local/bin/minipolya-entrypoint

# The build's identity, last so a new commit re-uses every layer above. GIT_SHA (the full
# sha) and BUILD_TIME (ISO-8601 UTC) reach the apps through runtime-config.js (`commit`,
# `built`) and the registry through the labels; auto-update and release.yml read
# org.opencontainers.image.revision.
ARG GIT_SHA=unknown
ARG BUILD_TIME=unknown
ENV GIT_SHA=$GIT_SHA \
    BUILD_TIME=$BUILD_TIME
# Every label the caddy base image sets is overridden too, so the image does not claim to
# be Caddy v2.10.x by Light Code Labs. The release version is not known here (release.yml
# retags without rebuilding), so `version` is the commit.
LABEL org.opencontainers.image.title="minipolya-web" \
      org.opencontainers.image.description="MiniPolya Mini App + admin panel, served by Caddy" \
      org.opencontainers.image.vendor="MiniPolya" \
      org.opencontainers.image.url="https://github.com/dilnuraliqulov/minipolya-frontend" \
      org.opencontainers.image.documentation="https://github.com/dilnuraliqulov/minipolya-frontend/blob/main/docs/deployment.md" \
      org.opencontainers.image.licenses="" \
      org.opencontainers.image.source="https://github.com/dilnuraliqulov/minipolya-frontend" \
      org.opencontainers.image.version=$GIT_SHA \
      org.opencontainers.image.revision=$GIT_SHA \
      org.opencontainers.image.created=$BUILD_TIME

EXPOSE 80 443

# Writes /srv/runtime-config.js from the environment (refuses to start without APP_ENV and
# SITE_HOST), then runs Caddy with the Caddyfile compose mounts at this path.
ENTRYPOINT ["/usr/local/bin/minipolya-entrypoint"]
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
