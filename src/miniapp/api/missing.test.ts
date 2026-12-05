import { describe, expect, it } from 'vitest'
import { STADIUMS_FREE_ON_DATE, STADIUMS_NEARBY } from './stadiums'
import { isAvailable, MISSING_ENDPOINTS } from './missing'

describe('requested endpoints', () => {
  it.each([
    [STADIUMS_NEARBY, 'R24'],
    [STADIUMS_FREE_ON_DATE, 'R25'],
  ])('%s is missing (%s)', (endpoint, request) => {
    expect(isAvailable(endpoint)).toBe(false)
    expect(MISSING_ENDPOINTS[endpoint]).toBe(request)
  })
})
