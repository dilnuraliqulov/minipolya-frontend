/**
 * Where a `startapp` parameter should open the app — routing only, never
 * identity. `team_<code>` (a team invite, R32) → `/join/<code>`;
 * `add_stadium` (the bot's /start "Stadion qoʻshish" button) → `/owner/new`.
 */
export function startRoute(param: string | null): string | null {
  if (param === 'add_stadium') return '/owner/new'
  const team = param?.match(/^team_([A-Za-z0-9_-]+)$/)
  return team ? `/join/${team[1]}` : null
}
