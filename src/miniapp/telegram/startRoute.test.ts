import { afterEach, describe, expect, it } from 'vitest'
import { consumeStartRoute, startRoute } from './startRoute'

afterEach(() => {
  sessionStorage.clear()
})

describe('startRoute', () => {
  it('opens a team invite on the join screen', () => {
    expect(startRoute('team_Ab3-x_9')).toBe('/join/Ab3-x_9')
    // A real code: 22 base64url characters, 27 with the prefix — within Telegram's 64.
    expect(startRoute('team_AbCdEfGhIjKlMnOpQrSt_-')).toBe('/join/AbCdEfGhIjKlMnOpQrSt_-')
  })

  it('opens the bot\'s "Stadion qoʻshish" button on the add-stadium wizard', () => {
    expect(startRoute('add_stadium')).toBe('/owner/new')
    expect(startRoute('add_stadium_x')).toBeNull()
  })

  it('opens the bot notification buttons on the booking, game or stadium page', () => {
    const id = '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b'
    expect(startRoute(`booking_${id}`)).toBe(`/bookings/${id}`)
    expect(startRoute(`game_${id}`)).toBe(`/games/${id}`)
    expect(startRoute(`stadium_${id}`)).toBe(`/stadiums/${id}`)
    expect(startRoute('booking_123')).toBeNull()
    expect(startRoute(`booking_${id}x`)).toBeNull()
  })

  it('opens the bot\'s "Stadion qoʻshish" button on the add-stadium wizard', () => {
    expect(startRoute('add_stadium')).toBe('/owner/new')
    expect(startRoute('add_stadium_x')).toBeNull()
  })

  it('opens the bot notification buttons on the booking, game or stadium page', () => {
    const id = '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b'
    expect(startRoute(`booking_${id}`)).toBe(`/bookings/${id}`)
    expect(startRoute(`game_${id}`)).toBe(`/games/${id}`)
    expect(startRoute(`stadium_${id}`)).toBe(`/stadiums/${id}`)
    expect(startRoute('booking_123')).toBeNull()
    expect(startRoute(`booking_${id}x`)).toBeNull()
  })

  it('ignores anything else', () => {
    expect(startRoute(null)).toBeNull()
    expect(startRoute('')).toBeNull()
    expect(startRoute('game_123')).toBeNull()
    expect(startRoute('team_')).toBeNull()
    expect(startRoute('team_a/b')).toBeNull()
    expect(startRoute('team_' + 'a'.repeat(60))).toBeNull() // longer than Telegram allows
  })
})

describe('consumeStartRoute — once per launch', () => {
  it('routes the first time, then never again in the same launch (a reload)', () => {
    expect(consumeStartRoute('team_abc')).toBe('/join/abc')
    expect(consumeStartRoute('team_abc')).toBeNull()
  })

  it('a different link in the same session still routes', () => {
    expect(consumeStartRoute('team_abc')).toBe('/join/abc')
    expect(consumeStartRoute('team_def')).toBe('/join/def')
  })

  it('a normal launch (no start parameter) routes nowhere', () => {
    expect(consumeStartRoute(null)).toBeNull()
  })
})
