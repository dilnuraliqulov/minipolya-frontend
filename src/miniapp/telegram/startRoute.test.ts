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
