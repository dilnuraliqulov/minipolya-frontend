/** `2026-12-10T04:00:00Z` → `20261210T040000Z`, the form Google Calendar takes. */
function compact(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}

/**
 * A Google Calendar "add event" link for a booking's hour, opened through Telegram's
 * `openLink` (a Mini App cannot download an .ics file on every client). The times are the
 * booking's own UTC instants, so the calendar shows them in the phone's time zone.
 */
export function googleCalendarLink(event: {
  title: string
  startsAt: string
  endsAt: string
  location?: string
}): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${compact(event.startsAt)}/${compact(event.endsAt)}`,
  })
  if (event.location) params.set('location', event.location)
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
