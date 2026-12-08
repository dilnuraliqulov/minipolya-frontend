/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * The API's origin for a production build. Empty or unset → the page's own origin,
   * for hosting that forwards /api to the backend (what `vite preview` does here).
   */
  readonly VITE_API_URL?: string
  // `npm run dev` only — read by shared/config/runtime.ts when /runtime-config.js sets
  // nothing. A deployed image gets these at RUN time instead (BOT_USERNAME, …).
  /** Dev: `staging` shows the environment badge locally. */
  readonly VITE_APP_ENV?: string
  /** Dev: the bot's public username, without @ (invite links). */
  readonly VITE_TELEGRAM_BOT_USERNAME?: string
  /** Dev: the Mini App's short name from @BotFather (invite links). */
  readonly VITE_TELEGRAM_APP_NAME?: string
  /** Dev: a public support username, without @. Optional. */
  readonly VITE_TELEGRAM_SUPPORT_USERNAME?: string
  /** Dev: Yandex Maps JS API v3 (public, restricted by domain). Empty → Leaflet. */
  readonly VITE_YANDEX_MAPS_API_KEY?: string
  /** Dev builds only: the backend dev profile's key for the dev sign-in picker. */
  readonly VITE_DEV_LOGIN_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** package.json `version`, set by vite.config.ts `define`. */
declare const __APP_VERSION__: string
