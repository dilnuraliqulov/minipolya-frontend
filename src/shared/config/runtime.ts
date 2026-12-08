/**
 * The deployment's public settings, read at RUN time — the one place either app learns
 * which bot, which Mini App, which support account, which Yandex key and which environment
 * it is running in.
 *
 * One web image (`ghcr.io/dilnuraliqulov/minipolya-web`) serves staging and prod, so none
 * of these may be compiled into the bundle. When the container starts, `docker/entrypoint.sh`
 * writes them into `/runtime-config.js`, which both HTML files load as a classic script
 * before the bundle; it sets `window.__MINIPOLYA_CONFIG__`. The copy in `public/` (what
 * `npm run dev` and `npm run preview` serve) sets nothing.
 *
 * In `npm run dev` only, an empty value falls back to the old `VITE_*` name from
 * `.env.local`, so local development needs no extra file. That branch is dead code in a
 * production build and Rollup drops it, `VITE_*` values included.
 *
 * Every value here is PUBLIC — it is readable by anyone who opens the page. Never add a
 * secret. An empty value means "that feature is off", never a crash.
 *
 * Read on every call (it is a property lookup), so tests can change it between renders.
 */
export interface RuntimeConfig {
  /** `staging` or `prod` on a server; empty in a local build. */
  appEnv: string
  /** The bot's public username, without `@`. Empty → no invite or bot links. */
  botUsername: string
  /** The Mini App's short name from @BotFather. Empty → invites use the bot's `?start=`. */
  miniAppShortName: string
  /** A public support username, without `@`. Empty → no support link. */
  supportUsername: string
  /** Yandex Maps JS API v3 key (public, restricted by Referer). Empty → Leaflet + OSM. */
  yandexMapsApiKey: string
  /** The full git sha this frontend image was built from; empty outside an image. */
  commit: string
  /** When the image was built, ISO-8601 UTC; empty outside an image. */
  built: string
}

/** What `/runtime-config.js` may set. Anything else, or any non-string, is ignored. */
export type RawRuntimeConfig = Partial<Record<keyof RuntimeConfig, unknown>>

declare global {
  interface Window {
    __MINIPOLYA_CONFIG__?: RawRuntimeConfig
  }
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** Telegram usernames are written without `@`; tolerate one anyway. */
function username(value: unknown): string {
  return text(value).replace(/^@/, '')
}

export function runtimeConfig(): RuntimeConfig {
  const raw: RawRuntimeConfig =
    (typeof window !== 'undefined' ? window.__MINIPOLYA_CONFIG__ : undefined) ?? {}
  const config: RuntimeConfig = {
    appEnv: text(raw.appEnv),
    botUsername: username(raw.botUsername),
    miniAppShortName: text(raw.miniAppShortName),
    supportUsername: username(raw.supportUsername),
    yandexMapsApiKey: text(raw.yandexMapsApiKey),
    commit: text(raw.commit),
    built: text(raw.built),
  }
  if (import.meta.env.DEV) {
    const env = import.meta.env
    config.appEnv ||= text(env.VITE_APP_ENV)
    config.botUsername ||= username(env.VITE_TELEGRAM_BOT_USERNAME)
    config.miniAppShortName ||= text(env.VITE_TELEGRAM_APP_NAME)
    config.supportUsername ||= username(env.VITE_TELEGRAM_SUPPORT_USERNAME)
    config.yandexMapsApiKey ||= text(env.VITE_YANDEX_MAPS_API_KEY)
  }
  return config
}

/**
 * The label of the environment badge ("STAGING"), or null on prod and when the environment
 * is unknown (a local build) — production never shows one.
 */
export function environmentBadge(appEnv = runtimeConfig().appEnv): string | null {
  return appEnv && appEnv !== 'prod' ? appEnv.toUpperCase() : null
}

/** The first 7 characters of a git sha, or `—` for `unknown`, empty or anything else. */
export function shortSha(sha: string | undefined): string {
  return sha && /^[0-9a-f]{7,40}$/i.test(sha) ? sha.slice(0, 7).toLowerCase() : '—'
}
