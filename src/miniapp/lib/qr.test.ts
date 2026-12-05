import { describe, expect, it } from 'vitest'
import { encodeQr } from './qr'
import fixtures from './qr.fixtures.json'

/**
 * `qr.fixtures.json` holds matrices made by python-qrcode (an independent encoder) for the
 * same text, version and mask, level M, byte mode: every mask, versions 1–10 (7+ carry the
 * version blocks, 10 the 16-bit length), an invite link and UTF-8 text.
 */
const rows = (grid: boolean[][]) =>
  grid.map((row) => row.map((dark) => (dark ? '1' : '0')).join(''))

describe('encodeQr', () => {
  it.each(fixtures.map((f) => [f.text.slice(0, 30), f.version, f.mask, f] as const))(
    'matches the reference for %s (version %i, mask %i)',
    (_label, version, mask, fixture) => {
      expect(rows(encodeQr(fixture.text, { version, mask }))).toEqual(fixture.rows)
    },
  )

  it('picks the smallest version that fits an invite link, and some mask', () => {
    const link = 'https://t.me/minipolya_bot/app?startapp=team_AbCdEfGhIjKlMnOpQrSt_-'
    const grid = encodeQr(link)
    expect(grid).toHaveLength(37) // version 5 = 5 * 4 + 17
    // With the mask it chose, it is still the reference picture for that mask.
    const fixture = fixtures.find((f) => f.text === link && f.version === 5)!
    expect(rows(encodeQr(link, { mask: fixture.mask }))).toEqual(fixture.rows)
  })

  it('refuses text that does not fit version 10', () => {
    expect(() => encodeQr('z'.repeat(300))).toThrow(/too long/)
  })
})
