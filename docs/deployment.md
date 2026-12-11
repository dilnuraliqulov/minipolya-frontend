# The web image: runtime config, servers, releases

One image, `ghcr.io/dilnuraliqulov/minipolya-web`, runs unchanged on staging and prod: the
built Mini App and admin panel inside Caddy. Nothing environment-specific is compiled in;
each server configures the container at run time. The servers, compose files and the
Caddyfile belong to the backend repository —
`minipolyaBackend/docs/claude/environments.md` is the full walkthrough and the contract
("What this repo expects from the web image"). This page is the frontend's side of it.

## The flow

```
pull request ──► CI: typecheck, lint, test, build + docker build (no push)   check: "CI result"
merge to main ──► CI ──► Publish: build ONCE → minipolya-web:sha-<7> and :staging
                          staging server pulls :staging within ~2 min (auto-update.sh)
GitHub release vX.Y.Z ──► Release (approval on environment "production")
                          retags the SAME sha-<7> image as :vX.Y.Z and :prod — no rebuild
                          prod server pulls :prod within ~2 min
```

| Tag | Set by | Moves? |
|---|---|---|
| `sha-<7>` | every main build that passed CI (`publish.yml`) | never |
| `staging` | the newest main build, only ever forward | every merge |
| `vX.Y.Z` | an approved release (`release.yml`) | never |
| `prod` | an approved release, or a hand-run rollback | every release |

The image label `org.opencontainers.image.revision` is the full commit sha.

## Runtime config keys

The caddy service's environment, set by `minipolyaBackend/deploy/docker-compose*.yml` from
the server's `deploy/.env`. **All public**: they end up readable in the browser. Never add a
secret here.

| Variable | Required | Example | Empty means |
|---|---|---|---|
| `APP_ENV` | yes | `staging` / `prod` | — the container refuses to start |
| `SITE_HOST` | yes | `52-63-72-179.sslip.io` | — refuses to start (the Caddyfile's host; not passed to the apps) |
| `BOT_USERNAME` | | `minipolya_test_bot` (no `@`) | no invite links, no "Botga oʻtish" |
| `MINIAPP_SHORT_NAME` | | `app` (from @BotFather) | invites use the bot's `?start=` link, one tap longer |
| `SUPPORT_USERNAME` | | `minipolya_support` (no `@`) | no support link |
| `YANDEX_MAPS_API_KEY` | | | Leaflet + OpenStreetMap instead of Yandex |
| `ACME_EMAIL` | | | read by the Caddyfile only |

Set by the image itself (build arguments in `publish.yml`): `GIT_SHA`, `BUILD_TIME`.

**How it reaches the apps.** `docker/entrypoint.sh` runs before Caddy. It checks each value
against the characters it may contain (a stray quote or space stops the container with a
message naming the variable), then writes `/srv/runtime-config.js`:

```js
window.__MINIPOLYA_CONFIG__ = {"appEnv":"staging","botUsername":"minipolya_test_bot","miniAppShortName":"app","supportUsername":"","yandexMapsApiKey":"","commit":"4d55e25…","built":"2026-12-08T10:15:30Z"};
```

`index.html` and `admin.html` load it with a classic `<script src="/runtime-config.js">`
before their bundle, and `runtimeConfig()` (`src/shared/config/runtime.ts`) is the one typed
getter the code reads. It is a root file, not under `/assets/`, so the Caddyfile's catch-all
serves it `no-cache, no-store` while the hashed bundles keep their year-long cache. It also
logs one line at start: `minipolya-web: env=staging commit=… bot=… yandex=set`.

**A changed value needs only a restart**, not a new image:
`docker compose up -d caddy` in `deploy/` after editing `.env`.

**In development** (`npm run dev`) `public/runtime-config.js` sets nothing, and
`runtimeConfig()` falls back to the old names in `.env.local`: `VITE_TELEGRAM_BOT_USERNAME`,
`VITE_TELEGRAM_APP_NAME`, `VITE_TELEGRAM_SUPPORT_USERNAME`, `VITE_YANDEX_MAPS_API_KEY`, and
optionally `VITE_APP_ENV=staging` to see the badge. That fallback is dead code in a
production build. `VITE_API_URL` stays empty in the image: the API is always `/api` on the
same origin.

## Version and environment on screen

- **Admin → Sozlamalar**, at the bottom: `Backend 4d55e25 · Frontend 9a1b2c3 · staging` —
  the backend from `GET /api/version`, the frontend from `commit` above. Hover shows both
  build times.
- **Mini App → Profil** (player and owner), under the version:
  `Ilova 9a1b2c3 · Server 4d55e25 · staging`.
- **"STAGING" badge** whenever `APP_ENV` is not `prod`: beside the page title in the admin
  panel (in the top bar below 1024px), and pinned top-centre in the Mini App.

## Each server

Nothing is built on a server. On each, `minipolyaBackend/deploy/.env` holds:

| | Staging | Prod |
|---|---|---|
| `IMAGE_TAG` | `staging` | `prod` |
| `APP_ENV` | `staging` (from `docker-compose.staging.yml`) | `prod` (from `docker-compose.prod.yml`) |
| `BOT_USERNAME` / `MINIAPP_SHORT_NAME` | the **test** bot | the real bot |
| `YANDEX_MAPS_API_KEY` | a key allowed for the staging host | a key allowed for the prod domain |

`WEB_IMAGE_TAG` pins the web image alone (e.g. `sha-1a2b3c4` to roll back only the
frontend); it follows `IMAGE_TAG` otherwise. Health check after a web update:
`https://$SITE_HOST/` answers 200.

To try an image locally (plain HTTP, the image's fallback Caddyfile, `/api` → a backend on
the host's port 8080):

```bash
docker build -t minipolya-web --build-arg GIT_SHA=$(git rev-parse HEAD) .
docker run --rm -p 8080:80 -e APP_ENV=staging -e SITE_HOST=localhost minipolya-web
curl -s http://localhost:8080/runtime-config.js
```

## Releasing

The frontend and the backend share one version number, and **the backend goes first**:

1. Both `main` branches hold what is to ship, and staging has been checked with it (the
   Sozlamalar footer shows which commits staging runs).
2. In **minipolyaBackend**: publish GitHub release `vX.Y.Z` on the commit staging runs;
   approve the "production" deployment; wait for prod to report the new backend
   (`/api/version`).
3. In **minipolyaFrontend**: publish release **`vX.Y.Z` — the same version** — on the
   commit staging runs, and approve it. `release.yml` retags `sha-<7>` as `vX.Y.Z` and
   `prod`; the prod server deploys it within ~2 minutes.

If the frontend has no change for a release, still tag the commit prod should run with the
same version, so `vX.Y.Z` always names a matching pair.

`release.yml` fails, and says why, when the tag's commit has no `sha-` image (it was never
merged to main, or its CI failed) — merge it, wait for Publish, then tag that commit.
Pre-releases are ignored.

**Rollback:** Actions → Release → Run workflow with an existing `vX.Y.Z` moves `prod` back to
it (also behind the approval).

## One-time GitHub setup

- **Environments**: `staging` (used by `publish.yml`, no reviewers) and `production`
  (required reviewer: you). Settings → Environments.
- **Branch protection on `main`**: require the check **"CI result"**.
- **Package**: after the first publish, `ghcr.io/dilnuraliqulov/minipolya-web` appears under
  your packages; the servers pull with the same read-only token they use for the backend
  image (or make the package public — it holds nothing secret).
