#!/bin/sh
# MiniPolya web image — runs once at container start, before Caddy.
#
# One image serves staging and prod, so nothing environment-specific is compiled into the
# bundle. This writes the deployment's PUBLIC settings from the container's environment
# into /srv/runtime-config.js, which index.html and admin.html load before their bundle
# (src/shared/config/runtime.ts reads it), then hands over to the command (caddy run …).
#
#   APP_ENV              required: staging | prod
#   SITE_HOST            required (the Caddyfile issues the certificate for it); not written
#   BOT_USERNAME         the bot's username, no @           empty → no invite / bot links
#   MINIAPP_SHORT_NAME   the Mini App short name (@BotFather) empty → invites via ?start=
#   SUPPORT_USERNAME     support account, no @              empty → no support link
#   YANDEX_MAPS_API_KEY  public, Referer-restricted key     empty → Leaflet + OpenStreetMap
#   GIT_SHA, BUILD_TIME  set by the image itself (build arguments)
#   ACME_EMAIL           read by the Caddyfile only; never written here
#
# Every value written ends up readable in the browser. Never add a secret to this list.
#
# Each value is checked against the characters it may contain, rather than escaped: a
# Telegram username, a Yandex key, a sha and a timestamp have small alphabets, and a value
# outside them is a configuration mistake worth stopping for — and it means nothing written
# into the script can ever break out of its JSON string.
set -eu

fail() {
	echo "minipolya-web: $*" >&2
	echo "minipolya-web: not starting. Fix the caddy service's environment (deploy/.env)." >&2
	exit 64
}

# only NAME VALUE ALLOWED_CHARS MAX_LENGTH — VALUE may be empty.
only() {
	# The trailing x keeps $(…) from stripping a newline the value contained.
	rest="$(printf '%s' "$2" | tr -d "$3"; printf x)"
	[ "$rest" = x ] || fail "$1 contains characters it cannot have (allowed: $3)"
	[ "${#2}" -le "$4" ] || fail "$1 is longer than $4 characters"
}

# --- Required -----------------------------------------------------------------------------
APP_ENV="${APP_ENV:-}"
case "$APP_ENV" in
	staging | prod) ;;
	"") fail "APP_ENV is not set (staging or prod)" ;;
	*) fail "APP_ENV must be staging or prod, not '$APP_ENV'" ;;
esac
[ -n "${SITE_HOST:-}" ] || fail "SITE_HOST is not set"

# --- Optional: empty means that feature is off ------------------------------------------------
BOT_USERNAME="${BOT_USERNAME:-}"
BOT_USERNAME="${BOT_USERNAME#@}"
MINIAPP_SHORT_NAME="${MINIAPP_SHORT_NAME:-}"
SUPPORT_USERNAME="${SUPPORT_USERNAME:-}"
SUPPORT_USERNAME="${SUPPORT_USERNAME#@}"
YANDEX_MAPS_API_KEY="${YANDEX_MAPS_API_KEY:-}"
GIT_SHA="${GIT_SHA:-unknown}"
BUILD_TIME="${BUILD_TIME:-unknown}"

only BOT_USERNAME "$BOT_USERNAME" 'A-Za-z0-9_' 64
only MINIAPP_SHORT_NAME "$MINIAPP_SHORT_NAME" 'A-Za-z0-9_' 64
only SUPPORT_USERNAME "$SUPPORT_USERNAME" 'A-Za-z0-9_' 64
only YANDEX_MAPS_API_KEY "$YANDEX_MAPS_API_KEY" 'A-Za-z0-9-' 128
only GIT_SHA "$GIT_SHA" 'a-z0-9' 64
only BUILD_TIME "$BUILD_TIME" 'A-Za-z0-9:.+-' 40

[ -n "$BOT_USERNAME" ] || echo "minipolya-web: BOT_USERNAME is empty — invite and bot links are off" >&2

# --- Write, atomically: Caddy may already be serving the old copy on a restart ---------------
target=/srv/runtime-config.js
tmp="$target.tmp.$$"
cat >"$tmp" <<EOF
// Written at container start by docker/entrypoint.sh — public settings only.
window.__MINIPOLYA_CONFIG__ = {"appEnv":"$APP_ENV","botUsername":"$BOT_USERNAME","miniAppShortName":"$MINIAPP_SHORT_NAME","supportUsername":"$SUPPORT_USERNAME","yandexMapsApiKey":"$YANDEX_MAPS_API_KEY","commit":"$GIT_SHA","built":"$BUILD_TIME"};
EOF
chmod 0444 "$tmp"
mv -f "$tmp" "$target"

yandex=empty
[ -z "$YANDEX_MAPS_API_KEY" ] || yandex=set
echo "minipolya-web: env=$APP_ENV commit=$GIT_SHA built=$BUILD_TIME bot=${BOT_USERNAME:-none} app=${MINIAPP_SHORT_NAME:-none} support=${SUPPORT_USERNAME:-none} yandex=$yandex"

exec "$@"
