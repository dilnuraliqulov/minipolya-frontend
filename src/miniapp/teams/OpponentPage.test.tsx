import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { tashkentToUtc, tashkentToday } from '../../shared/format'
import type { TeamDetail } from '../api/teams'
import { nextDate } from '../stadiums/dates'
import { jsonResponse, stubApi } from '../test/api'
import { makeCard } from '../test/bookings'
import { renderApp } from '../test/renderApp'
import { makeDetail, makeSlot } from '../test/stadiums'

afterEach(() => {
  vi.unstubAllGlobals()
})

const ME = '018f3a2c-0000-7000-8000-000000000001'
const SID = '018f3a2c-0000-7000-8000-0000000000a1'
const DATE = nextDate(tashkentToday())
const URL = `/opponent?stadium=${SID}&date=${DATE}&start=20:00`
const lions: TeamDetail = {
  id: 't1',
  name: 'Chilonzor Lions',
  leaderId: ME,
  members: [{ userId: ME, userName: 'Test User', role: 'leader' }],
}
const atlas: TeamDetail = { ...lions, id: 't2', name: 'Sergeli Atlas', leaderId: 'other' }
const QUOTE = `GET /api/stadiums/${SID}/team-game-quote`
/** The brief's example: minimum 50 000 (F inside; 75 000 later) or full 125 000 (100 000 + 25 000). */
const quote = {
  options: [
    { option: 'minimum', amount: 5_000_000, remainderAmount: 7_500_000 },
    { option: 'full', amount: 12_500_000, remainderAmount: 0 },
  ],
  pitchShare: 10_000_000,
  serviceFee: 2_500_000,
  totalAmount: 12_500_000,
  cancellationDeadline: '2099-11-05T15:00:00Z',
}
const START = /Raqib qidirishni boshlash/

function stub(overrides: Record<string, unknown> = {}) {
  return stubApi({
    [`GET /api/stadiums/${SID}`]: makeDetail({ id: SID, name: 'Bunyodkor Arena' }),
    [`GET /api/stadiums/${SID}/availability`]: {
      stadiumId: SID,
      stadiumName: 'Bunyodkor Arena',
      date: DATE,
      slots: [makeSlot('20:00', { pricePerHour: 15_500_000 })],
    },
    'GET /api/teams/me': [
      { id: 't1', name: 'Chilonzor Lions' },
      { id: 't2', name: 'Sergeli Atlas' },
    ],
    'GET /api/teams/t1': lions,
    'GET /api/teams/t2': atlas,
    'GET /api/cards': [makeCard({ id: 'c1' })],
    [QUOTE]: quote,
    ...overrides,
  } as Parameters<typeof stubApi>[0])
}

describe('Raqib qidirish — an hour after midnight', () => {
  const NIGHT_URL = `/opponent?stadium=${SID}&date=${DATE}&start=01:00`
  /** The API's own instant: 01:00 on the day AFTER the working date. */
  const NIGHT_STARTS_AT = tashkentToUtc(nextDate(DATE), '01:00')

  function nightStub(overrides: Record<string, unknown> = {}) {
    return stub({
      [`GET /api/stadiums/${SID}/availability`]: {
        stadiumId: SID,
        stadiumName: 'Bunyodkor Arena',
        date: DATE,
        slots: [
          makeSlot('01:00', {
            pricePerHour: 12_000_000,
            afterMidnight: true,
            startsAt: NIGHT_STARTS_AT,
          }),
        ],
      },
      ...overrides,
    })
  }

  it('asks for the quote of the real instant, not the working date', async () => {
    const api = nightStub()
    renderApp(NIGHT_URL, { session: undefined })
    await screen.findByRole('button', { name: START })
    // The quote is a GET: its instant travels in the query string.
    const asked = api.queries(QUOTE)
    expect(asked.length).toBeGreaterThan(0)
    for (const query of asked) {
      expect(query.startsAt).toBe(NIGHT_STARTS_AT)
    }
  })

  it('creates the game at the real instant', async () => {
    const api = nightStub({ 'POST /api/games': { id: 'g1' } })
    renderApp(NIGHT_URL, { session: undefined })
    fireEvent.click(await screen.findByRole('button', { name: START }))
    await vi.waitFor(() => expect(api.calls('POST /api/games')).toHaveLength(1))
    expect(api.calls('POST /api/games')[0]).toMatchObject({ startsAt: NIGHT_STARTS_AT })
  })
})

describe('Raqib qidirish', () => {
  it('offers only the teams the player captains and starts the game with the minimum', async () => {
    const api = stub({
      'POST /api/games': { id: 'g7' },
      'GET /api/games/g7': jsonResponse(404, null, 'x'),
    })
    const { router } = renderApp(URL)
    // One team captained: it is simply the left side of "Chilonzor Lions vs ?", no choice asked.
    expect(await screen.findByText('Chilonzor Lions')).toBeInTheDocument()
    expect(screen.getByTestId('opponent-unknown')).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: 'Qaysi jamoa bilan?' })).toBeNull()
    expect(screen.queryByText('Sergeli Atlas')).not.toBeInTheDocument()
    // The team's own breakdown from the quote: its half of the pitch, the fee, the total.
    const breakdown = screen.getByRole('region', { name: 'Narx tafsiloti' })
    expect(within(breakdown).getByText('Maydon ulushi (yarmi)').nextSibling).toHaveTextContent(
      '100 000 soʻm',
    )
    expect(within(breakdown).getByText('Xizmat haqi').nextSibling).toHaveTextContent('25 000 soʻm')
    expect(within(breakdown).getByText('Jami').nextSibling).toHaveTextContent('125 000 soʻm')
    // The creating team is told plainly what a hold is.
    expect(
      screen.getByText(
        'Raqib topilguncha pul kartangizda vaqtincha bloklanadi, yechilmaydi. Raqib qoʻshilsa yechiladi, topilmasa toʻliq qaytariladi.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('Maydon narxi')).toBeNull()
    expect(screen.queryByText('155 000 soʻm')).toBeNull()
    expect(screen.queryByText(/tez orada/)).toBeNull()
    expect(api.queries(QUOTE)).toEqual([{ startsAt: tashkentToUtc(DATE, '20:00') }])
    const minimum = screen.getByRole('radio', { name: 'Minimal toʻlov 50\u00A0000 soʻm' })
    expect(minimum).toBeChecked()
    expect(minimum).toHaveAccessibleDescription(
      'Hozir 50\u00A0000 soʻm, qolgani 75\u00A0000 soʻm oʻyin kuni (karta yoki naqd)',
    )
    expect(screen.getByRole('radio', { name: 'Toʻliq toʻlov 125\u00A0000 soʻm' })).not.toBeChecked()
    expect(
      screen.getByText(/gacha bekor qilsangiz, jamoangiz toʻlagani toʻliq qaytariladi/),
    ).toBeInTheDocument()
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(
      screen.getByRole('button', { name: 'Raqib qidirishni boshlash · 50\u00A0000 soʻm' }),
    )
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/games/g7'))
    expect(api.calls('POST /api/games')).toEqual([
      {
        stadiumId: SID,
        startsAt: tashkentToUtc(DATE, '20:00'),
        teamAId: 't1',
        cardId: 'c1',
        paymentOption: 'MINIMUM',
        type: 'team_vs_team',
        maxPlayers: 2,
      },
    ])
  })

  it('holds the full amount when the captain picks it', async () => {
    const api = stub({
      'POST /api/games': { id: 'g7' },
      'GET /api/games/g7': jsonResponse(404, null, 'x'),
    })
    renderApp(URL)
    fireEvent.click(await screen.findByRole('radio', { name: 'Toʻliq toʻlov 125\u00A0000 soʻm' }))
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(
      screen.getByRole('button', { name: 'Raqib qidirishni boshlash · 125\u00A0000 soʻm' }),
    )
    await vi.waitFor(() => expect(api.calls('POST /api/games')).toHaveLength(1))
    expect(api.calls('POST /api/games')[0]).toMatchObject({ paymentOption: 'FULL' })
  })

  it('shows one card and sends FULL when only the full payment is offered', async () => {
    const api = stub({
      [QUOTE]: { ...quote, options: [quote.options[1]] },
      'POST /api/games': { id: 'g7' },
      'GET /api/games/g7': jsonResponse(404, null, 'x'),
    })
    renderApp(URL)
    expect(await screen.findByText('Toʻliq toʻlov')).toBeInTheDocument()
    expect(screen.getByText('Bu vaqt uchun faqat toʻliq toʻlov mavjud.')).toBeInTheDocument()
    expect(screen.queryByText(/Minimal toʻlov/)).toBeNull()
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(
      screen.getByRole('button', { name: 'Raqib qidirishni boshlash · 125\u00A0000 soʻm' }),
    )
    await vi.waitFor(() => expect(api.calls('POST /api/games')).toHaveLength(1))
    expect(api.calls('POST /api/games')[0]).toMatchObject({ paymentOption: 'FULL' })
  })

  it('treats a refused quote as a slot that is gone', async () => {
    stub({ [QUOTE]: jsonResponse(400, null, 'That time slot is already booked') })
    renderApp(URL)
    expect(await screen.findByText('Bu vaqt endi boʻsh emas')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: START })).toBeNull()
  })

  it('retries a quote that failed to load', async () => {
    let fail = true
    stub({ [QUOTE]: () => (fail ? jsonResponse(500, null, 'Internal server error') : quote) })
    renderApp(URL)
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(
      await screen.findByRole('radio', { name: 'Minimal toʻlov 50\u00A0000 soʻm' }),
    ).toBeInTheDocument()
  })

  it('shows a declined hold', async () => {
    stub({
      'POST /api/games': jsonResponse(
        400,
        null,
        'Card payment was declined; the game was not created',
      ),
    })
    renderApp(URL)
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(screen.getByRole('button', { name: START }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Karta rad etildi')
  })

  it('sends the captain to Oʻyinlarim after a server error instead of a retry', async () => {
    stub({ 'POST /api/games': jsonResponse(500, null, 'Internal server error') })
    renderApp(URL)
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(screen.getByRole('button', { name: START }))
    expect(await screen.findByText('Natijani tekshiring')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: START })).not.toBeInTheDocument()
  })

  it('says when it is too late to look for an opponent', async () => {
    stub({
      'POST /api/games': jsonResponse(
        400,
        null,
        "O'yin boshlanishiga 3 soatdan kam qoldi, raqib qidirib bo'lmaydi",
      ),
    })
    renderApp(URL)
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(screen.getByRole('button', { name: START }))
    expect(await screen.findByText(/endi raqib qidirib boʻlmaydi/)).toBeInTheDocument()
  })

  it('explains a taken slot', async () => {
    stub({ 'POST /api/games': jsonResponse(409, null, 'That time slot is already booked') })
    renderApp(URL)
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(screen.getByRole('button', { name: START }))
    expect(await screen.findByText('Bu vaqt band boʻlib qoldi')).toBeInTheDocument()
  })

  it('says card payments are off on 409 CARD_PAYMENTS_DISABLED, not that the slot is taken', async () => {
    stub({
      'POST /api/games': jsonResponse(409, null, 'Karta orqali…', 'CARD_PAYMENTS_DISABLED'),
    })
    renderApp(URL)
    await screen.findByRole('radio', { name: /•••• 1234/ })
    fireEvent.click(screen.getByRole('button', { name: START }))
    expect(
      await screen.findByText(
        'Karta orqali toʻlov hozircha oʻchirilgan. Pul yechilmadi — keyinroq urinib koʻring.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('Bu vaqt band boʻlib qoldi')).not.toBeInTheDocument()
  })

  it('shows the notice instead of the card and the start button while card payments are off', async () => {
    stub({ 'GET /api/config': { cardPaymentsEnabled: false } })
    renderApp(URL)
    expect(await screen.findByTestId('card-payments-off')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: START })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /•••• 1234/ })).not.toBeInTheDocument()
  })

  it('tells a non-captain they cannot start one', async () => {
    stub({ 'GET /api/teams/me': [{ id: 't2', name: 'Sergeli Atlas' }] })
    renderApp(URL)
    expect(
      await screen.findByText('Raqib qidirish uchun jamoa sardori boʻlishingiz kerak.'),
    ).toBeInTheDocument()
  })
})

describe('Maydon — booking choice for captains', () => {
  it('within 3 hours of kick-off the opponent choice is off, and says why', async () => {
    stub({
      'GET /api/users/me': {
        id: ME,
        name: 'Test User',
        firstName: 'Test',
        lastName: 'User',
        phone: '+998901234567',
        language: 'uz',
        isOwner: false,
        isAdmin: false,
        createdAt: '2026-10-01T10:00:00Z',
      },
      [`GET /api/reviews/stadium/${SID}`]: {
        content: [],
        page: 0,
        size: 3,
        totalElements: 0,
        totalPages: 0,
      },
      [`GET /api/stadiums/${SID}/availability`]: {
        stadiumId: SID,
        stadiumName: 'Bunyodkor Arena',
        date: DATE,
        slots: [makeSlot('20:00', { pricePerHour: 15_500_000, teamGameTooLate: true })],
      },
    })
    renderApp(`/stadiums/${SID}?date=${DATE}`)
    fireEvent.click(await screen.findByRole('radio', { name: /^20:00/ }))
    fireEvent.click(screen.getByRole('button', { name: /Band qilish ·/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Qanday band qilasiz?' })
    expect(within(sheet).getByRole('button', { name: /Raqib jamoa topaman/ })).toBeDisabled()
    expect(within(sheet).getByRole('button', { name: /Oʻzim band qilaman/ })).toBeEnabled()
    expect(sheet).toHaveTextContent('Oʻyinga 3 soatdan kam qoldi — raqib qidirib boʻlmaydi.')
    expect(sheet).not.toHaveTextContent('faqat jamoa sardorlari')
  })

  it('a captain chooses between booking alone and finding an opponent', async () => {
    stub({
      // The pitch price and the service fee apart: the card shows what the checkout charges.
      [`GET /api/stadiums/${SID}/availability`]: {
        stadiumId: SID,
        stadiumName: 'Bunyodkor Arena',
        date: DATE,
        slots: [
          makeSlot('20:00', {
            pricePerHour: 15_000_000,
            serviceFee: 500_000,
            totalAmount: 15_500_000,
          }),
        ],
      },
      'GET /api/users/me': {
        id: ME,
        name: 'Test User',
        firstName: 'Test',
        lastName: 'User',
        phone: '+998901234567',
        language: 'uz',
        isOwner: false,
        isAdmin: false,
        createdAt: '2026-10-01T10:00:00Z',
      },
      [`GET /api/reviews/stadium/${SID}`]: {
        content: [],
        page: 0,
        size: 3,
        totalElements: 0,
        totalPages: 0,
      },
    })
    const { router } = renderApp(`/stadiums/${SID}?date=${DATE}`)
    fireEvent.click(await screen.findByRole('radio', { name: /^20:00/ }))
    fireEvent.click(screen.getByRole('button', { name: /Band qilish ·/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Qanday band qilasiz?' })
    expect(sheet).toHaveTextContent('155 000 soʻm')
    expect(sheet).not.toHaveTextContent('150 000 soʻm')
    expect(sheet).toHaveTextContent('Bu imkoniyat faqat jamoa sardorlari uchun mavjud.')
    expect(within(sheet).getByRole('button', { name: /Orqaga qaytish/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Raqib jamoa topaman/ }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/opponent'))
  })
})
