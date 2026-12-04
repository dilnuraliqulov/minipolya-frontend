import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeUser, stubApi } from '../test/api'
import { renderApp } from '../test/renderApp'
import { makeDetail, makeSlot, page } from '../test/stadiums'

vi.mock('./StadiumMap', () => ({ StadiumMap: () => null }))

const ID = '018f3a2c-0000-7000-8000-0000000000a1'
const AVAILABILITY = `GET /api/stadiums/${ID}/availability`
const complete = makeUser({ firstName: 'Aziz', lastName: 'Karimov', phone: '+998901234567' })

const unavailable = (start: string, status: 'booked' | 'closed' | 'past') =>
  makeSlot(start, { available: false, status, pricePerHour: undefined })

const SLOTS = [
  unavailable('19:00', 'booked'),
  makeSlot('20:00', { pricePerHour: 15_500_000 }),
  makeSlot('21:00', {
    pricePerHour: 13_500_000,
    originalPrice: 17_000_000,
    discountPercent: 20,
    promotionName: 'Kechki',
  }),
  makeSlot('22:00', { pricePerHour: 15_500_000, hasWaitingGame: true }),
  unavailable('18:00', 'closed'),
]

function stub(overrides: Record<string, unknown> = {}) {
  return stubApi({
    [`GET /api/stadiums/${ID}`]: makeDetail(),
    [`GET /api/reviews/stadium/${ID}`]: page([]),
    [AVAILABILITY]: () => ({ stadiumId: ID, stadiumName: 'x', date: 'x', slots: SLOTS }),
    'GET /api/users/me': complete,
    ...overrides,
  })
}

const slot = (time: string) => screen.getByRole('radio', { name: new RegExp(`^${time}`) })

/** A working day that runs past midnight ends with its night hours, flagged by the API. */
const NIGHT_SLOTS = [
  makeSlot('22:00', { pricePerHour: 15_500_000 }),
  makeSlot('23:00', { pricePerHour: 15_500_000 }),
  makeSlot('00:00', { pricePerHour: 12_000_000, afterMidnight: true }),
  makeSlot('01:00', { pricePerHour: 12_000_000, afterMidnight: true }),
]

beforeEach(() => {
  // 10:00 in Tashkent on Sunday 1 November 2026.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-01T05:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Choosing a slot', () => {
  it('shows today to four weeks ahead and asks for today first', async () => {
    const api = stub()
    renderApp(`/stadiums/${ID}`)
    const strip = await screen.findByRole('radiogroup', { name: 'Sana' })
    const days = within(strip).getAllByRole('radio')
    expect(days).toHaveLength(29)
    expect(days[0]).toHaveAccessibleName(/Bugun/)
    expect(days[0]).toHaveAttribute('aria-checked', 'true')
    expect(days[1]).toHaveAccessibleName(/Ertaga/)
    expect(days[2]).toHaveAccessibleName(/Sesh/)
    // (the page also probes yesterday, to learn whether its working day is still running)
    await vi.waitFor(() => expect(api.queries(AVAILABILITY)).toContainEqual({ date: '2026-11-01' }))
    expect(screen.getByRole('region', { name: 'Yakshanba, 1-noyabr' })).toBeInTheDocument()
  })

  it('loads another day when it is tapped', async () => {
    const api = stub()
    renderApp(`/stadiums/${ID}`)
    const strip = await screen.findByRole('radiogroup', { name: 'Sana' })
    fireEvent.click(within(strip).getAllByRole('radio')[28]!)
    await vi.waitFor(() => expect(api.queries(AVAILABILITY).at(-1)).toEqual({ date: '2026-11-29' }))
  })

  it('shows each hour with its price from the API; booked and closed hours are disabled', async () => {
    stub()
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByRole('radio', { name: /^20:00–21:00/ })).toHaveAccessibleName(
      '20:00–21:00, 155\u00A0000 soʻm',
    )
    expect(slot('19:00')).toBeDisabled()
    expect(slot('19:00')).toHaveAccessibleName('19:00–20:00, Band')
    expect(slot('18:00')).toBeDisabled()
    expect(slot('18:00')).toHaveAccessibleName('18:00–19:00, Yopiq')
    expect(slot('21:00')).toHaveAccessibleName(/^21:00–22:00, 135\s000 soʻm, -20%$/)
    expect(within(slot('21:00')).getByText('-20%')).toBeInTheDocument()
    expect(screen.getByText(/oʻsha oʻyin bekor qilinadi/)).toBeInTheDocument()
    // 22:00 is in "Tun", one tap away.
    expect(screen.queryByRole('radio', { name: /^22:00/ })).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /Tun/ }))
    expect(slot('22:00')).toHaveAccessibleName(/Raqib qidirilmoqda$/)
  })

  it('groups the hours into parts of the day, each with its free count, starting on the first free one', async () => {
    stub({
      [AVAILABILITY]: {
        stadiumId: ID,
        stadiumName: 'x',
        date: 'x',
        slots: [
          unavailable('10:00', 'booked'),
          makeSlot('14:00'),
          makeSlot('15:00'),
          makeSlot('19:00'),
        ],
      },
    })
    renderApp(`/stadiums/${ID}`)
    const tabs = await screen.findByRole('tablist', { name: 'Kun qismi' })
    expect(
      within(tabs)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['Ertalab0 boʻsh', 'Kunduz2 boʻsh', 'Kechqurun1 boʻsh'])
    expect(within(tabs).getByRole('tab', { name: /Kunduz/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(slot('14:00')).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /^10:00/ })).toBeNull()

    fireEvent.click(within(tabs).getByRole('tab', { name: /Ertalab/ }))
    expect(slot('10:00')).toBeDisabled()
  })

  it('selects exactly one slot; another tap moves the selection', async () => {
    stub()
    renderApp(`/stadiums/${ID}`)
    const bar = () => screen.getByRole('button', { name: /Band qilish|Vaqtni tanlang/ })
    expect(await screen.findByRole('button', { name: 'Vaqtni tanlang' })).toBeDisabled()

    fireEvent.click(await screen.findByRole('radio', { name: /^20:00/ }))
    expect(slot('20:00')).toHaveAttribute('aria-checked', 'true')
    expect(bar()).toHaveTextContent('Band qilish · 20:00')
    expect(bar()).toHaveAccessibleName(/^Band qilish · 20:00–21:00 · 155\s000 soʻm$/)
    expect(screen.getByText('Bugun, 20:00–21:00 tanlandi')).toBeInTheDocument()

    fireEvent.click(slot('21:00'))
    expect(slot('20:00')).toHaveAttribute('aria-checked', 'false')
    expect(slot('21:00')).toHaveAttribute('aria-checked', 'true')
    // The slot's own price — never a sum — with the price before the promotion struck through.
    expect(bar()).toHaveAccessibleName(/^Band qilish · 21:00–22:00 · 135\s000 soʻm$/)
    expect(screen.getByText('135 000')).toBeInTheDocument()
    expect(screen.getByText('170 000')).toHaveClass('line-through')
    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(2) // the day and the slot
  })

  it("chooses the hour a card's chip asked for (?start=), when it is free", async () => {
    stub()
    renderApp(`/stadiums/${ID}?date=2026-11-01&start=21:00`)
    await vi.waitFor(() => expect(slot('21:00')).toHaveAttribute('aria-checked', 'true'))
    expect(screen.getByRole('button', { name: /Band qilish ·/ })).toHaveTextContent(
      'Band qilish · 21:00',
    )
  })

  it('ignores a ?start= hour that is not free', async () => {
    stub()
    renderApp(`/stadiums/${ID}?date=2026-11-01&start=19:00`)
    await screen.findByRole('radio', { name: /^20:00/ })
    expect(screen.getByRole('button', { name: 'Vaqtni tanlang' })).toBeDisabled()
  })

  it('labels an hour that has already started today', async () => {
    stub({
      [AVAILABILITY]: {
        stadiumId: ID,
        stadiumName: 'x',
        date: 'x',
        slots: [unavailable('09:00', 'past'), makeSlot('10:00')],
      },
    })
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByRole('radio', { name: '09:00–10:00, Oʻtgan' })).toBeDisabled()
  })

  it('ignores a tap on an unavailable hour', async () => {
    stub()
    renderApp(`/stadiums/${ID}`)
    fireEvent.click(await screen.findByRole('radio', { name: /^19:00/ }))
    expect(screen.getByRole('button', { name: 'Vaqtni tanlang' })).toBeDisabled()
  })

  it('drops the selection when the day changes', async () => {
    stub()
    renderApp(`/stadiums/${ID}`)
    fireEvent.click(await screen.findByRole('radio', { name: /^20:00/ }))
    const strip = screen.getByRole('radiogroup', { name: 'Sana' })
    fireEvent.click(within(strip).getAllByRole('radio')[1]!)
    expect(await screen.findByRole('button', { name: 'Vaqtni tanlang' })).toBeDisabled()
  })

  it('says when a day has no free hour and offers the next day', async () => {
    const api = stub({
      [AVAILABILITY]: { stadiumId: ID, stadiumName: 'x', date: 'x', slots: [SLOTS[0]] },
    })
    renderApp(`/stadiums/${ID}`)
    expect(
      await screen.findByRole('heading', { name: 'Bu kunda boʻsh vaqt yoʻq' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Dushanba, 2-noyabrni koʻrish' }))
    await vi.waitFor(() => expect(api.queries(AVAILABILITY).at(-1)).toEqual({ date: '2026-11-02' }))
  })

  it('shows an error for the slots and retries', async () => {
    let fail = true
    stub({
      [AVAILABILITY]: () =>
        fail
          ? jsonResponse(500, null, 'Internal server error')
          : { stadiumId: ID, stadiumName: 'x', date: 'x', slots: SLOTS },
    })
    renderApp(`/stadiums/${ID}`)
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByRole('radio', { name: /^20:00/ })).toBeInTheDocument()
  })

  it('"Band qilish" opens checkout when the profile is complete', async () => {
    stub()
    const { router } = renderApp(`/stadiums/${ID}`)
    fireEvent.click(await screen.findByRole('radio', { name: /^20:00/ }))
    fireEvent.click(screen.getByRole('button', { name: /Band qilish ·/ }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Bronni tasdiqlash' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/checkout')
    expect(Object.fromEntries(new URLSearchParams(router.state.location.search))).toEqual({
      stadium: ID,
      date: '2026-11-01',
      start: '20:00',
    })
  })

  it('"Band qilish" asks to complete the profile first', async () => {
    stub({ 'GET /api/users/me': makeUser() })
    const { router } = renderApp(`/stadiums/${ID}`)
    fireEvent.click(await screen.findByRole('radio', { name: /^20:00/ }))
    fireEvent.click(screen.getByRole('button', { name: /Band qilish ·/ }))
    expect(
      await screen.findByRole('dialog', { name: 'Profilingizni toʻldiring' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/stadiums/${ID}`)
  })
})

describe('a working day that is still running after midnight', () => {
  /** 00:30 Tashkent on Monday 2 November 2026: Sunday's working day may still be open. */
  const JUST_AFTER_MIDNIGHT = new Date('2026-11-01T19:30:00Z')

  it('offers yesterday while its working day still has an hour to come', async () => {
    vi.setSystemTime(JUST_AFTER_MIDNIGHT)
    const api = stub({
      [AVAILABILITY]: (_body: unknown, query: URLSearchParams) =>
        query.get('date') === '2026-11-01'
          ? {
              stadiumId: ID,
              stadiumName: 'x',
              date: '2026-11-01',
              slots: [
                makeSlot('01:00', {
                  pricePerHour: 12_000_000,
                  afterMidnight: true,
                  startsAt: '2026-11-01T20:00:00Z',
                }),
              ],
            }
          : { stadiumId: ID, stadiumName: 'x', date: '2026-11-02', slots: [] },
    })
    renderApp(`/stadiums/${ID}`)

    const strip = await screen.findByRole('radiogroup', { name: 'Sana' })
    await vi.waitFor(() =>
      expect(within(strip).getAllByRole('radio')[0]).toHaveAccessibleName(/1$/),
    )
    // Today is still the chosen day; yesterday is merely reachable.
    expect(within(strip).getAllByRole('radio')[1]).toHaveAccessibleName(/Bugun/)
    expect(api.queries(AVAILABILITY).some((q) => q.date === '2026-11-01')).toBe(true)
  })

  it('does not offer yesterday once its last hour has started', async () => {
    vi.setSystemTime(JUST_AFTER_MIDNIGHT)
    stub({
      [AVAILABILITY]: (_body: unknown, query: URLSearchParams) =>
        query.get('date') === '2026-11-01'
          ? {
              stadiumId: ID,
              stadiumName: 'x',
              date: '2026-11-01',
              // Its night hours have all begun.
              slots: [
                makeSlot('00:00', {
                  available: false,
                  status: 'past',
                  pricePerHour: undefined,
                  afterMidnight: true,
                  startsAt: '2026-11-01T19:00:00Z',
                }),
              ],
            }
          : { stadiumId: ID, stadiumName: 'x', date: '2026-11-02', slots: [] },
    })
    renderApp(`/stadiums/${ID}`)

    const strip = await screen.findByRole('radiogroup', { name: 'Sana' })
    await screen.findByRole('region', { name: /2-noyabr/ })
    expect(within(strip).getAllByRole('radio')[0]).toHaveAccessibleName(/Bugun/)
  })

  it('does not offer yesterday when the backend refuses it as past', async () => {
    vi.setSystemTime(new Date('2026-11-02T05:00:00Z'))
    stub({
      [AVAILABILITY]: (_body: unknown, query: URLSearchParams) =>
        query.get('date') === '2026-11-01'
          ? jsonResponse(400, null, 'date cannot be in the past')
          : { stadiumId: ID, stadiumName: 'x', date: '2026-11-02', slots: [] },
    })
    renderApp(`/stadiums/${ID}`)

    const strip = await screen.findByRole('radiogroup', { name: 'Sana' })
    await screen.findByRole('region', { name: /2-noyabr/ })
    expect(within(strip).getAllByRole('radio')[0]).toHaveAccessibleName(/Bugun/)
  })
})

describe('a working day that runs past midnight', () => {
  it('labels the hours after midnight "tun", last in the day', async () => {
    stub({
      [AVAILABILITY]: () => ({ stadiumId: ID, stadiumName: 'x', date: 'x', slots: NIGHT_SLOTS }),
    })
    renderApp(`/stadiums/${ID}`)

    const midnight = await screen.findByRole('radio', { name: /^00:00/ })
    expect(midnight).toHaveAccessibleName(/^00:00–01:00, tun, /)
    expect(screen.getByRole('radio', { name: /^01:00/ })).toHaveAccessibleName(/, tun, /)
    // The late evening hours of the same working day carry no label, and come first.
    expect(screen.getByRole('radio', { name: /^22:00/ })).not.toHaveAccessibleName(/tun/)
    const hours = within(screen.getByRole('radiogroup', { name: 'Vaqt' })).getAllByRole('radio')
    expect(hours.map((hour) => hour.textContent)).toEqual([
      '22:00–23:00',
      '23:00–24:00', // (the fixture's end time)
      '00:00–01:00',
      '01:00–02:00',
    ])
  })

  it('says the night belongs to this day', async () => {
    stub({
      [AVAILABILITY]: () => ({ stadiumId: ID, stadiumName: 'x', date: 'x', slots: NIGHT_SLOTS }),
    })
    renderApp(`/stadiums/${ID}`)

    expect(
      await screen.findByText('Yarim tundan keyingi soatlar shu kunning kechasiga tegishli.'),
    ).toBeInTheDocument()
  })

  it('can be chosen like any other hour', async () => {
    stub({
      [AVAILABILITY]: () => ({ stadiumId: ID, stadiumName: 'x', date: 'x', slots: NIGHT_SLOTS }),
    })
    renderApp(`/stadiums/${ID}`)

    fireEvent.click(await screen.findByRole('radio', { name: /^01:00/ }))
    expect(screen.getByRole('radio', { name: /^01:00/ })).toHaveAttribute('aria-checked', 'true')
  })
})
