import { describe, expect, it } from 'vitest'
import { startRoute } from './startRoute'

describe('startRoute', () => {
  it('opens a team invite on the join screen', () => {
    expect(startRoute('team_Ab3-x_9')).toBe('/join/Ab3-x_9')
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
  })
})
