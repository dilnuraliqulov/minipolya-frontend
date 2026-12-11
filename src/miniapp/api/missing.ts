import {
  SLOT_CANCELLATION_DEADLINE,
  STADIUM_FIELD_SIZE,
  STADIUM_NEAREST_METRO,
  STADIUMS_FREE_ON_DATE,
  STADIUMS_NEARBY,
} from './stadiums'

/**
 * THE list of endpoints (and fields) the Mini App needs that the backend has
 * not shipped yet, each with its request in docs/backend-requests.md.
 *
 * While an endpoint is listed, everything that needs it shows "Tez orada" or
 * is hidden, and nothing is requested. Nothing is ever filled in instead.
 * When the backend ships one, delete its line: the real call takes over.
 * Keys are the constants next to the API functions (e.g. `'GET /api/foo'`).
 *
 * Open: R24 (list sorted by distance/rating), R25 (list filtered to stadiums
 * free on a date), R46 (pitch size), R47 (nearest metro), R48 (a slot's cancellation deadline) and R34 (server guard, nothing to gate). R32, R33 (team game quotes),
 * R35–R39, R41–R43, R44, R28, R29, R31, R45 and R30 (`paidInCash`) shipped; R27
 * (booking quote) is superseded by the per-slot `depositAmount` /
 * `remainderAmount` (design E3) (docs/backend-requests.md, Done). R20, R21 and R23
 * shipped in backend `4d5faf0`.
 */
export const MISSING_ENDPOINTS: Record<string, string> = {
  [STADIUMS_NEARBY]: 'R24',
  [STADIUMS_FREE_ON_DATE]: 'R25',
  [STADIUM_FIELD_SIZE]: 'R46',
  [STADIUM_NEAREST_METRO]: 'R47',
  [SLOT_CANCELLATION_DEADLINE]: 'R48',
}

export type Availability = 'available' | 'soon'

export function availability(endpoint: string): Availability {
  return Object.hasOwn(MISSING_ENDPOINTS, endpoint) ? 'soon' : 'available'
}

export function isAvailable(endpoint: string): boolean {
  return availability(endpoint) === 'available'
}
