import { describe, expect, it } from 'vitest'
import { googleCalendarLink } from './calendarLink'

describe('googleCalendarLink', () => {
  it('carries the title, the UTC hour and the place', () => {
    const url = new URL(
      googleCalendarLink({
        title: 'Futbol: Mirobod Pitch',
        startsAt: '2026-12-10T04:00:00Z',
        endsAt: '2026-12-10T05:00:00.000Z',
        location: 'Mirobod koʻchasi 1',
      }),
    )
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    expect(url.searchParams.get('text')).toBe('Futbol: Mirobod Pitch')
    expect(url.searchParams.get('dates')).toBe('20261210T040000Z/20261210T050000Z')
    expect(url.searchParams.get('location')).toBe('Mirobod koʻchasi 1')
  })

  it('leaves the place out when there is none', () => {
    const url = new URL(
      googleCalendarLink({
        title: 'x',
        startsAt: '2026-12-10T04:00:00Z',
        endsAt: '2026-12-10T05:00:00Z',
      }),
    )
    expect(url.searchParams.has('location')).toBe(false)
  })
})
