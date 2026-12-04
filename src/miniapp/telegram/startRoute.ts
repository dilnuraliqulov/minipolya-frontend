/**
 * Where a `startapp` parameter should open the app — routing only, never
 * identity. `team_<code>` (a team invite, R32) → `/join/<code>`;
 * `add_stadium` (the bot's /start "Stadion qoʻshish" button) → `/owner/new`;
 * the bot's notification buttons: `booking_<id>` → `/bookings/<id>`,
 * `game_<id>` → `/games/<id>`, `stadium_<id>` → `/stadiums/<id>` (ids are UUIDs).
 */
const UUID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'
const BY_ID = new RegExp(`^(booking|game|stadium)_(${UUID})$`)
const PAGES = { booking: '/bookings', game: '/games', stadium: '/stadiums' } as const

export function startRoute(param: string | null): string | null {
  if (param === 'add_stadium') return '/owner/new'
  const team = param?.match(/^team_([A-Za-z0-9_-]+)$/)
  if (team) return `/join/${team[1]}`
  const page = param?.match(BY_ID)
  return page ? `${PAGES[page[1] as keyof typeof PAGES]}/${page[2]}` : null
}
