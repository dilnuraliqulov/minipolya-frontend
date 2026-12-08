import { getTelegramWebApp } from './webApp'

/** Telegram allows A–Z, a–z, 0–9, _ and - in `startapp`, up to 512 characters. */
const START_PARAM = /^[A-Za-z0-9_-]{1,512}$/

/** What the bot's `/start` accepts as its payload (`StartPayloads.VALID` in the backend). */
const START_PAYLOAD = /^[A-Za-z0-9_-]{1,64}$/

/**
 * A link that opens the Mini App with `startapp=<param>` — for team and game invites.
 * With VITE_TELEGRAM_APP_NAME it is the direct link `https://t.me/<bot>/<app>?startapp=<param>`.
 * Without one (a bot with no registered Mini App name) it is the bot's own deep link
 * `https://t.me/<bot>?start=<param>`: the bot answers /start with its "open" button carrying
 * the same parameter, so the invite still lands on the right screen, one tap later.
 * Both names are public values (VITE_TELEGRAM_BOT_USERNAME / VITE_TELEGRAM_APP_NAME).
 */
export function buildInviteLink(param: string): string {
  if (!START_PARAM.test(param)) {
    throw new Error(`Invalid startapp parameter: ${JSON.stringify(param)}`)
  }
  const bot = import.meta.env.VITE_TELEGRAM_BOT_USERNAME
  const app = import.meta.env.VITE_TELEGRAM_APP_NAME
  if (!bot) throw new Error('VITE_TELEGRAM_BOT_USERNAME is not set')
  if (app) return `https://t.me/${bot}/${app}?startapp=${param}`
  if (!START_PAYLOAD.test(param)) throw new Error('VITE_TELEGRAM_APP_NAME is not set')
  return `https://t.me/${bot}?start=${param}`
}

/**
 * A team's invite link: `https://t.me/<bot>/<app>?startapp=team_<code>`, or the bot's own
 * `?start=team_<code>` without an app name (see buildInviteLink). Null when the bot name is
 * not configured or the code cannot be a start parameter.
 */
export function teamInviteLink(code: string): string | null {
  try {
    return buildInviteLink(`team_${code}`)
  } catch {
    return null
  }
}

/**
 * Opens an outside web page (a map, a support page): Telegram's in-app
 * browser inside Telegram, a new tab in a plain browser.
 */
export function openExternalLink(url: string): void {
  const webApp = getTelegramWebApp()
  if (webApp) webApp.openLink(url)
  else window.open(url, '_blank', 'noopener')
}

/** Opens a t.me link: inside Telegram as a chat, in a plain browser as a new tab. */
export function openTelegramLink(url: string): void {
  const webApp = getTelegramWebApp()
  if (webApp) webApp.openTelegramLink(url)
  else window.open(url, '_blank', 'noopener')
}

/**
 * `https://t.me/<bot>?start=share_phone`: the bot answers with its "📱 Raqamni ulashish"
 * keyboard — the fallback when the Mini App cannot ask Telegram for the contact itself.
 * Null when VITE_TELEGRAM_BOT_USERNAME is not set.
 */
export function sharePhoneBotLink(): string | null {
  const bot = import.meta.env.VITE_TELEGRAM_BOT_USERNAME?.replace(/^@/, '').trim()
  return bot ? `https://t.me/${bot}?start=share_phone` : null
}

/** The public support account from VITE_TELEGRAM_SUPPORT_USERNAME (no @), or null. */
export function supportUsername(): string | null {
  const name = import.meta.env.VITE_TELEGRAM_SUPPORT_USERNAME?.replace(/^@/, '').trim()
  return name ? name : null
}

/** Opens the support chat; does nothing when no support account is configured. */
export function openSupport(): void {
  const name = supportUsername()
  if (name) openTelegramLink(`https://t.me/${name}`)
}

/** Telegram's share screen for a link (`t.me/share/url`), with optional text. */
export function shareLink(url: string, text?: string): void {
  const query = new URLSearchParams({ url })
  if (text) query.set('text', text)
  openTelegramLink(`https://t.me/share/url?${query.toString()}`)
}
