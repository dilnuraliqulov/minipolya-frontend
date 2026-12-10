/**
 * Which bookings the player said they will pay the rest of in cash at the pitch — on this
 * device only. The backend has nowhere to keep it (cash needs no request: the owner marks it
 * received), so it is a display note: the booking's page shows "Stadionda naqd · Kutilmoqda"
 * instead of asking again. Nothing about money is decided by it.
 */
const KEY = 'minipolya-cash-choice'
/** Old bookings drop off: a player never has more than a few still owing. */
const LIMIT = 50

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    const ids: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function write(ids: string[]) {
  try {
    if (ids.length === 0) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, JSON.stringify(ids.slice(-LIMIT)))
  } catch {
    // Storage refused (private mode, full): the choice lasts while the screen is open.
  }
}

export function isCashChosen(bookingId: string): boolean {
  return read().includes(bookingId)
}

export function setCashChosen(bookingId: string, chosen: boolean) {
  const rest = read().filter((id) => id !== bookingId)
  write(chosen ? [...rest, bookingId] : rest)
}
