/**
 * Where a `startapp` parameter should open the app — routing only, never identity (the
 * invite code itself is checked by the backend). `team_<code>` (a team invite, R32) →
 * `/join/<code>`. Telegram allows A–Z a–z 0–9 _ - in a start parameter, 64 at most.
 */
export function startRoute(param: string | null): string | null {
  const team = param?.match(/^team_([A-Za-z0-9_-]{1,59})$/)
  return team ? `/join/${team[1]}` : null
}

/** sessionStorage lives as long as this Telegram launch, so a reload does not count again. */
const USED_KEY = 'minipolya-start-param-used'

/**
 * The route for this launch's start parameter, **once**: a reload inside the same launch, or
 * coming back to the home screen, never shows the join screen again. A new launch (a new
 * tap on a link) starts a fresh session and is routed again. Storage blocked: route anyway.
 */
export function consumeStartRoute(param: string | null): string | null {
  const route = startRoute(param)
  if (!route) return null
  try {
    if (sessionStorage.getItem(USED_KEY) === param) return null
    sessionStorage.setItem(USED_KEY, param!)
  } catch {
    // Private mode or blocked storage: the worst case is the join screen once more.
  }
  return route
}
