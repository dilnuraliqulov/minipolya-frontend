// The deployment's public settings. This copy is a placeholder: it is what `npm run dev`
// and `npm run preview` serve, and it sets nothing, so in dev the apps fall back to
// .env.local (src/shared/config/runtime.ts). In the web image, docker/entrypoint.sh
// overwrites it at container start from APP_ENV, BOT_USERNAME, MINIAPP_SHORT_NAME,
// SUPPORT_USERNAME and YANDEX_MAPS_API_KEY. Public values only — never a secret.
window.__MINIPOLYA_CONFIG__ = window.__MINIPOLYA_CONFIG__ || {}
