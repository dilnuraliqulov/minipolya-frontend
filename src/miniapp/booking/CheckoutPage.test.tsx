import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { tashkentToUtc, tashkentToday } from '../../shared/format'
import { dayTitle, nextDate } from '../stadiums/dates'
import { jsonResponse, makeUser, stubApi } from '../test/api'
import { makeBooking, makeCard, makePayment } from '../test/bookings'
import { installFakeTelegram, removeFakeTelegram } from '../test/fakeTelegram'
import { renderApp } from '../test/renderApp'
import { makeDetail, makeSlot } from '../test/stadiums'
import { markAvailable } from '../test/missing'
import { SLOT_CANCELLATION_DEADLINE } from '../api/stadiums'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  removeFakeTelegram()
})

const ID = '018f3a2c-0000-7000-8000-0000000000a1'
const DATE = nextDate(tashkentToday())
const URL = `/checkout?stadium=${ID}&date=${DATE}&start=20:00`
const DETAIL = `GET /api/stadiums/${ID}`
const AVAILABILITY = `GET /api/stadiums/${ID}/availability`
const CARDS = 'GET /api/cards'
const BOOK = 'POST /api/bookings'
const PAYMENTS = 'GET /api/payments/my'

const stadium = makeDetail({
  id: ID,
  name: 'Bunyodkor Arena',
  minBookingAmount: 5_500_000,
  cancellationPolicy: { cancellationHours: 24 },
})
const availability = {
  stadiumId: ID,
  stadiumName: 'Bunyodkor Arena',
  date: DATE,
  slots: [
    makeSlot('19:00'),
    // The brief's example: P = 200 000 as the owner set it, S = 5 000, M = 50 000.
    makeSlot('20:00', {
      pricePerHour: 20_000_000,
      serviceFee: 500_000,
      totalAmount: 20_500_000,
      depositAmount: 5_000_000,
      remainderAmount: 15_500_000,
    }),
  ],
}
const cards = [
  makeCard({ id: 'c1', maskedNumber: '8600 •••• 1234', cardType: 'humo' }),
  makeCard({ id: 'c2', maskedNumber: '8600 •••• 5678', cardType: 'uzcard' }),
]
const page = <T,>(content: T[]) => ({
  content,
  page: 0,
  size: 20,
  totalElements: content.length,
  totalPages: 1,
})

function stub(overrides: Record<string, unknown> = {}) {
  return stubApi({
    [DETAIL]: stadium,
    [AVAILABILITY]: availability,
    [CARDS]: cards,
    ...overrides,
  } as Parameters<typeof stubApi>[0])
}

const payButton = () => screen.findByRole('button', { name: /toʻlab, bron qilish$/ })

describe('Checkout', () => {
  it('shows the summary, both payment options, the remainder note and the cancellation rule', async () => {
    stub()
    renderApp(URL)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Bronni tasdiqlash' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Bunyodkor Arena')).toBeInTheDocument()
    expect(screen.getByText('20:00–21:00')).toBeInTheDocument()
    expect(screen.getByText('1 soat')).toBeInTheDocument()
    // The breakdown: the owner's price as set, the service fee, the total.
    const breakdown = screen.getByRole('region', { name: 'Toʻlov tafsilotlari' })
    expect(within(breakdown).getByText('Maydon ijarasi').nextSibling).toHaveTextContent(
      '200 000 soʻm',
    )
    expect(within(breakdown).getByText('Xizmat haqi').nextSibling).toHaveTextContent('5 000 soʻm')
    expect(within(breakdown).getByText('Jami summa').nextSibling).toHaveTextContent('205 000 soʻm')
    const minimum = screen.getByRole('radio', { name: 'Minimal toʻlov 50 000 soʻm' })
    const full = screen.getByRole('radio', { name: 'Toʻliq toʻlov 205 000 soʻm' })
    expect(minimum).toBeChecked()
    expect(full).not.toBeChecked()
    // The minimum: what is paid now and the rest on its own row; no "recommended" badge.
    expect(screen.queryByText('Tavsiya etiladi')).not.toBeInTheDocument()
    expect(within(minimum).getByText('Hozir toʻlaysiz')).toBeInTheDocument()
    expect(within(minimum).getByText('Oʻyin kuni toʻlaysiz').nextSibling).toHaveTextContent(
      '155 000 soʻm',
    )
    expect(within(minimum).getByText('Tanlangan')).toBeInTheDocument()
    expect(within(full).queryByText('Tanlangan')).not.toBeInTheDocument()
    expect(screen.getByText(/24 soat oldingacha bekor qilsangiz/)).toBeInTheDocument()
    expect(screen.getByText('Hozir toʻlanadi').nextSibling).toHaveTextContent('50 000 soʻm')
    expect(await payButton()).toHaveTextContent('50 000 soʻm toʻlab, bron qilish')

    fireEvent.click(full)
    expect(full).toBeChecked()
    expect(screen.getByText('Hozir toʻlanadi').nextSibling).toHaveTextContent('205 000 soʻm')
    expect(await payButton()).toHaveTextContent('205 000 soʻm toʻlab, bron qilish')
  })

  it('tags the date "Ertaga", explains the service fee behind ⓘ, and says the payment is secure', async () => {
    stub()
    renderApp(URL)
    const date = await screen.findByText('Sana')
    expect(date.nextSibling).toHaveTextContent(`Ertaga${dayTitle(DATE)}`)
    const about = screen.getByRole('button', { name: 'Xizmat haqi nima?' })
    expect(about).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(about)
    expect(about).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Xizmat haqi MiniPolya platformasi uchun/)).toBeInTheDocument()
    const secure = screen.getByText('Xavfsiz onlayn toʻlov')
    expect(within(secure).queryByText('UZCARD')).not.toBeInTheDocument()
    expect(within(secure).queryByText('HUMO')).not.toBeInTheDocument()
  })

  it('R48: says until when cancelling is free, above the pay button', async () => {
    markAvailable(SLOT_CANCELLATION_DEADLINE)
    stub({
      [AVAILABILITY]: {
        ...availability,
        slots: availability.slots.map((slot) =>
          slot.startTime.startsWith('20:')
            ? { ...slot, cancellationDeadline: '2099-11-05T15:00:00Z' }
            : slot,
        ),
      },
    })
    renderApp(URL)
    expect(
      await screen.findByText('5-noyabr, 2099, 20:00 gacha bepul bekor qilish mumkin'),
    ).toBeInTheDocument()
    // The general note gives way to the exact line.
    expect(screen.queryByText(/24 soat oldingacha bekor qilsangiz/)).not.toBeInTheDocument()
  })

  it('R48: warns that nothing comes back once the deadline has passed', async () => {
    markAvailable(SLOT_CANCELLATION_DEADLINE)
    stub({
      [AVAILABILITY]: {
        ...availability,
        slots: availability.slots.map((slot) =>
          slot.startTime.startsWith('20:')
            ? { ...slot, cancellationDeadline: '2020-01-01T00:00:00Z' }
            : slot,
        ),
      },
    })
    renderApp(URL)
    expect(
      await screen.findByText(
        'Bekor qilish muddati oʻtgan: bu bron bekor qilinsa, toʻlov qaytarilmaydi.',
      ),
    ).toBeInTheDocument()
  })

  it('keeps the general note while the backend sends no slot deadline (R48)', async () => {
    stub()
    renderApp(URL)
    expect(await screen.findByText(/24 soat oldingacha bekor qilsangiz/)).toBeInTheDocument()
    expect(screen.queryByText(/bepul bekor qilish mumkin/)).not.toBeInTheDocument()
  })

  it('offers only full payment, with the reason, when the slot has no minimum', async () => {
    // The stadium's own minimum is not read: only the slot's depositAmount counts. The
    // backend sends no depositAmount and says why only full is offered.
    const api = stub({
      [AVAILABILITY]: {
        ...availability,
        slots: [
          makeSlot('20:00', {
            pricePerHour: 20_000_000,
            serviceFee: 500_000,
            totalAmount: 20_500_000,
            minimumUnavailableReason: 'minimum_not_above_fee',
          }),
        ],
      },
      [BOOK]: makeBooking({ paymentStatus: 'paid' }),
    })
    renderApp(URL)
    expect(await screen.findByText('Toʻliq toʻlov')).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: 'Toʻlov turi' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Minimal toʻlov/)).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'Bu maydonning minimal toʻlovi xizmat haqidan katta emas, shuning uchun faqat toʻliq toʻlov mavjud.',
      ),
    ).toBeInTheDocument()
    fireEvent.click(await payButton())
    expect(await payButton()).toHaveTextContent('205 000 soʻm toʻlab, bron qilish')
    await vi.waitFor(() =>
      expect(api.calls(BOOK)).toEqual([expect.objectContaining({ paymentOption: 'FULL' })]),
    )
  })

  it('reads an older backend that sends no service fee: the price is the whole of it', async () => {
    stub({
      [AVAILABILITY]: {
        ...availability,
        slots: [makeSlot('20:00', { pricePerHour: 15_500_000 })],
      },
    })
    renderApp(URL)
    expect(await screen.findByText('Toʻliq toʻlov')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Toʻlov tafsilotlari' })).not.toBeInTheDocument()
    expect(screen.getByText('Bu vaqt uchun faqat toʻliq toʻlov mavjud.')).toBeInTheDocument()
    expect(await payButton()).toHaveTextContent('155 000 soʻm toʻlab, bron qilish')
  })

  it('takes the minimum from the slot, not from the stadium minimum', async () => {
    stub({ [DETAIL]: makeDetail({ id: ID, minBookingAmount: 3_000_000 }) })
    renderApp(URL)
    expect(await screen.findByRole('radio', { name: 'Minimal toʻlov 50 000 soʻm' })).toBeChecked()
    expect(screen.queryByText(/30 000 soʻm/)).not.toBeInTheDocument()
  })

  it('creates and pays the booking with the chosen card and option', async () => {
    const api = stub({ [BOOK]: makeBooking({ paymentStatus: 'partially_paid' }) })
    const { router } = renderApp(URL)
    fireEvent.click(await screen.findByRole('radio', { name: /•••• 5678/ }))
    fireEvent.click(await payButton())
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
    expect(api.calls(BOOK)).toEqual([
      {
        stadiumId: ID,
        startsAt: tashkentToUtc(DATE, '20:00'),
        cardId: 'c2',
        paymentOption: 'MINIMUM',
      },
    ])
  })

  // The staging bug: "Toʻlash" answered 403 and the player saw only "no permission".
  it('tells the owner up front that the pitch is theirs, and never posts the booking', async () => {
    const api = stub({ [DETAIL]: { ...stadium, ownerId: makeUser().id } })
    const { router } = renderApp(URL)
    expect(await screen.findByText('Bu sizning maydoningiz')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /toʻlab, bron qilish$/ })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ega rejimiga oʻtish' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/owner'))
    expect(api.calls(BOOK)).toEqual([])
  })

  it('shows the backend message for a 403 on Toʻlash, not a generic "no permission"', async () => {
    const api = stub({
      [BOOK]: jsonResponse(403, null, 'This card does not belong to you'),
    })
    renderApp(URL)
    fireEvent.click(await payButton())
    expect(await screen.findByText('This card does not belong to you')).toBeInTheDocument()
    expect(screen.queryByText('Bu amalga ruxsatingiz yoʻq.')).not.toBeInTheDocument()
    // Exactly the one request the button sends, with the body the backend expects.
    expect(api.calls(BOOK)).toEqual([
      {
        stadiumId: ID,
        startsAt: tashkentToUtc(DATE, '20:00'),
        cardId: 'c1',
        paymentOption: 'MINIMUM',
      },
    ])
  })

  it('shows the owner text for a 403 OWN_STADIUM from the server', async () => {
    stub({ [BOOK]: jsonResponse(403, null, 'Bu sizning maydoningiz', 'OWN_STADIUM') })
    renderApp(URL)
    fireEvent.click(await payButton())
    expect(
      await screen.findByText(
        'Bu sizning maydoningiz. Uni band qilish uchun ega rejimida qoʻlda bron qoʻshing.',
      ),
    ).toBeInTheDocument()
  })

  it('shows Toʻlanmoqda… while the payment runs and pays once', async () => {
    let release: (value: unknown) => void = () => {}
    const api = stub({ [BOOK]: () => new Promise((resolve) => (release = resolve)) })
    renderApp(URL)
    const pay = await payButton()
    fireEvent.click(pay)
    expect(await screen.findByRole('button', { name: /Toʻlanmoqda…/ })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: /Toʻlanmoqda…/ }))
    release(makeBooking())
    await vi.waitFor(() => expect(api.calls(BOOK)).toHaveLength(1))
  })

  it('keeps the form while paying even if a background refetch fails', async () => {
    let release: (value: unknown) => void = () => {}
    let cardsFail = false
    stub({
      [BOOK]: () => new Promise((resolve) => (release = resolve)),
      [CARDS]: () => (cardsFail ? jsonResponse(500, null, 'Internal server error') : cards),
    })
    const { router, queryClient } = renderApp(URL)
    fireEvent.click(await payButton())
    await screen.findByRole('button', { name: /Toʻlanmoqda…/ })
    cardsFail = true
    await queryClient.invalidateQueries()
    expect(screen.getByRole('button', { name: /Toʻlanmoqda…/ })).toBeInTheDocument()
    expect(screen.queryByText('Qayta urinish')).not.toBeInTheDocument()
    release(makeBooking())
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
  })

  it('pays with a just-added card before the card list refetch lands', async () => {
    const added = makeCard({ id: 'c9', maskedNumber: '8600 •••• 9012' })
    let calls = 0
    const api = stub({
      [CARDS]: () => (calls++ === 0 ? cards : new Promise(() => {})),
      'POST /api/cards': { bindingId: 'b1', maskedPhone: '********9999' },
      'POST /api/cards/confirm': added,
      [BOOK]: makeBooking(),
    })
    renderApp(URL)
    fireEvent.click(await screen.findByRole('button', { name: /Yangi karta qoʻshish/ }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Karta raqami'), {
      target: { value: '8600123456789012' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Amal qilish muddati/), {
      target: { value: '1227' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Davom etish' }))
    fireEvent.change(await screen.findByLabelText('SMS kod'), { target: { value: '111111' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    expect(await screen.findByRole('radio', { name: /•••• 9012/ })).toBeChecked()
    fireEvent.click(await payButton())
    await vi.waitFor(() => expect(api.calls(BOOK)).toHaveLength(1))
    expect(api.calls(BOOK)[0]).toMatchObject({ cardId: 'c9' })
  })

  it('ignores Back while paying', async () => {
    const telegram = installFakeTelegram()
    let release: (value: unknown) => void = () => {}
    stub({ [BOOK]: () => new Promise((resolve) => (release = resolve)) })
    const { router } = renderApp(URL)
    fireEvent.click(await payButton())
    await screen.findByRole('button', { name: /Toʻlanmoqda…/ })
    telegram.backButton.click()
    expect(router.state.location.pathname).toBe('/checkout')
    release(makeBooking())
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
  })

  describe('after a decline (R28)', () => {
    const held = (expiresAt: string, reason = 'CARD_DECLINED') =>
      makeBooking({
        id: 'b9',
        status: 'pending',
        paymentStatus: 'unpaid',
        paidAmount: 0,
        expiresAt,
        paymentState: 'declined',
        declineReason: reason,
      })
    const PAY = 'POST /api/bookings/b9/pay'

    it('shows the hold countdown and pays the same booking again with the same card', async () => {
      const expiresAt = new Date(Date.now() + 9 * 60_000 + 30_000).toISOString()
      const api = stub({ [BOOK]: held(expiresAt), [PAY]: makeBooking({ id: 'b9' }) })
      const { router } = renderApp(URL)
      fireEvent.click(await payButton())
      expect(await screen.findByRole('alert')).toHaveTextContent('Karta rad etildi')
      expect(screen.getByText(/Bron 09:(29|30) davomida saqlanadi/)).toBeInTheDocument()
      // The declined card is outlined; the list stays locked until "Boshqa karta".
      expect(screen.getByRole('radio', { name: /•••• 1234/ }).className).toContain(
        'border-danger-text',
      )
      fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
      expect(api.calls(PAY)).toEqual([{ cardId: 'c1' }])
      // One booking: the retry does not create another.
      expect(api.calls(BOOK)).toHaveLength(1)
    })

    it('"Boshqa karta" unlocks the list; the other card pays and succeeds', async () => {
      const expiresAt = new Date(Date.now() + 9 * 60_000).toISOString()
      const api = stub({
        [BOOK]: held(expiresAt, 'INSUFFICIENT_FUNDS'),
        [PAY]: makeBooking({ id: 'b9' }),
      })
      const { router } = renderApp(URL)
      fireEvent.click(await payButton())
      expect(await screen.findByRole('alert')).toHaveTextContent('Kartada mablagʻ yetarli emas')
      fireEvent.click(screen.getByRole('button', { name: 'Boshqa karta' }))
      expect(
        screen.getByText('Boshqa kartani tanlang yoki yangisini qoʻshing.'),
      ).toBeInTheDocument()
      fireEvent.click(screen.getByRole('radio', { name: /•••• 5678/ }))
      // The payment option is fixed now: the server charges what the first attempt asked.
      fireEvent.click(await payButton())
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
      expect(api.calls(PAY)).toEqual([{ cardId: 'c2' }])
    })

    it('a second decline says the new reason and keeps the same hold', async () => {
      const expiresAt = new Date(Date.now() + 9 * 60_000).toISOString()
      stub({ [BOOK]: held(expiresAt), [PAY]: held(expiresAt, 'CARD_EXPIRED') })
      renderApp(URL)
      fireEvent.click(await payButton())
      await screen.findByText(/Karta rad etildi/)
      fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
      expect(
        await screen.findByText(
          'Kartaning amal qilish muddati tugagan. Boshqa kartadan foydalaning.',
        ),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Qayta urinish' })).toBeEnabled()
    })

    it('when the hold runs out: "Bron muddati tugadi" and back to the slots', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const expiresAt = new Date(Date.now() + 5_000).toISOString()
      const api = stub({ [BOOK]: held(expiresAt) })
      const { router } = renderApp(URL)
      fireEvent.click(await payButton())
      await screen.findByText(/Karta rad etildi/)
      await vi.advanceTimersByTimeAsync(6_000)
      expect(await screen.findByText('Bron muddati tugadi')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Qayta urinish' })).toBeNull()
      const before = api.queries(AVAILABILITY).length
      fireEvent.click(screen.getByRole('button', { name: 'Vaqtni qayta tanlash' }))
      await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/stadiums/${ID}`))
      expect(router.state.location.search).toBe(`?date=${DATE}`)
      await vi.waitFor(() => expect(api.queries(AVAILABILITY).length).toBeGreaterThan(before))
      expect(api.calls(PAY)).toHaveLength(0)
    })

    it('a 409 BOOKING_EXPIRED on the retry shows the same', async () => {
      const expiresAt = new Date(Date.now() + 9 * 60_000).toISOString()
      stub({
        [BOOK]: held(expiresAt),
        [PAY]: jsonResponse(409, null, "The booking's hold has expired", 'BOOKING_EXPIRED'),
      })
      renderApp(URL)
      fireEvent.click(await payButton())
      await screen.findByText(/Karta rad etildi/)
      fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
      expect(await screen.findByText('Bron muddati tugadi')).toBeInTheDocument()
    })
  })

  it.each([
    ['CARD_DECLINED', 'Karta rad etildi. Boshqa karta tanlang yoki kartani tekshiring.'],
    [
      'INSUFFICIENT_FUNDS',
      'Kartada mablagʻ yetarli emas. Boshqa karta tanlang yoki kartani toʻldiring.',
    ],
    ['CARD_EXPIRED', 'Kartaning amal qilish muddati tugagan. Boshqa kartadan foydalaning.'],
  ])('says why from declineReason %s, without reading the payments', async (reason, text) => {
    const expiresAt = new Date(Date.now() + 9 * 60_000).toISOString()
    const api = stub({
      [BOOK]: makeBooking({
        status: 'pending',
        paymentStatus: 'unpaid',
        paidAmount: 0,
        expiresAt,
        paymentState: 'declined',
        declineReason: reason,
      }),
    })
    renderApp(URL)
    fireEvent.click(await payButton())
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Toʻlov amalga oshmadi')
    expect(alert).toHaveTextContent(text)
    expect(api.calls(PAYMENTS)).toHaveLength(0)
  })

  it('sends the player back to the slots when the hour was taken', async () => {
    const api = stub({ [BOOK]: jsonResponse(409, null, 'Slot is already booked') })
    const { router } = renderApp(URL)
    fireEvent.click(await payButton())
    expect(await screen.findByText('Bu vaqt band boʻlib qoldi')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bronlarim' })).toHaveAttribute('href', '/games')
    const before = api.queries(AVAILABILITY).length
    fireEvent.click(screen.getByRole('button', { name: 'Boshqa vaqt tanlash' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/stadiums/${ID}`))
    expect(router.state.location.search).toBe(`?date=${DATE}`)
    await vi.waitFor(() => expect(api.queries(AVAILABILITY).length).toBeGreaterThan(before))
  })

  it('after a network error sends the player to check, never to pay again', async () => {
    const api = stub({
      [BOOK]: () => {
        throw new TypeError('Failed to fetch')
      },
    })
    renderApp(URL)
    fireEvent.click(await payButton())
    expect(await screen.findByRole('heading', { name: 'Natijani tekshiring' })).toBeInTheDocument()
    expect(screen.getByText(/qayta urinmang/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Oʻyinlarimga oʻtish' })).toHaveAttribute(
      'href',
      '/games',
    )
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).toBeNull()
    expect(screen.queryByRole('button', { name: /toʻlab, bron qilish/ })).toBeNull()
    expect(api.calls(BOOK)).toHaveLength(1)
  })

  it('after a server error the same: the booking may exist, so it is not posted again', async () => {
    const api = stub({ [BOOK]: () => jsonResponse(500, null, 'Internal server error') })
    renderApp(URL)
    fireEvent.click(await payButton())
    expect(await screen.findByRole('heading', { name: 'Natijani tekshiring' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).toBeNull()
    expect(api.calls(BOOK)).toHaveLength(1)
  })

  it('still offers Qayta urinish after a clear refusal', async () => {
    let calls = 0
    const api = stub({
      [BOOK]: () => {
        calls += 1
        return calls === 1 ? jsonResponse(400, null, 'Invalid request') : makeBooking()
      },
    })
    const { router } = renderApp(URL)
    fireEvent.click(await payButton())
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
    expect(api.calls(BOOK)).toHaveLength(2)
  })

  it('shows Toʻlov tekshirilmoqda when the payment is still processing', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const pending = makeBooking({ status: 'pending', paymentStatus: 'unpaid', paidAmount: 0 })
    stub({
      [BOOK]: pending,
      [PAYMENTS]: page([makePayment({ status: 'processing' })]),
      [`GET /api/bookings/${pending.id}`]: pending,
    })
    renderApp(URL)
    fireEvent.click(await payButton())
    await vi.advanceTimersByTimeAsync(16_000)
    expect(await screen.findByText('Toʻlov tekshirilmoqda')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bronni koʻrish' })).toHaveAttribute(
      'href',
      `/bookings/${pending.id}`,
    )
  })

  it('asks for a card first when there is none, and selects a newly added one', async () => {
    const added = makeCard({ id: 'c9', maskedNumber: '8600 •••• 9012' })
    let saved = false
    stub({
      [CARDS]: () => (saved ? [added] : []),
      'POST /api/cards': { bindingId: 'b1', maskedPhone: '********9999' },
      'POST /api/cards/confirm': () => {
        saved = true
        return added
      },
    })
    renderApp(URL)
    expect(await screen.findByText('Toʻlash uchun avval karta qoʻshing')).toBeInTheDocument()
    expect(await payButton()).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: /Yangi karta qoʻshish/ }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Karta raqami'), {
      target: { value: '8600123456789012' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Amal qilish muddati/), {
      target: { value: '1227' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Davom etish' }))
    fireEvent.change(await screen.findByLabelText('SMS kod'), { target: { value: '111111' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    expect(await screen.findByRole('radio', { name: /•••• 9012/ })).toBeChecked()
  })

  it.each([
    ['a garbage date', `/checkout?stadium=${ID}&date=garbage&start=20:00`],
    ['no start', `/checkout?stadium=${ID}&date=${DATE}`],
  ])('explains %s and links back to the slots', async (_, path) => {
    stub()
    const { router } = renderApp(path)
    expect(await screen.findByText('Vaqt tanlanmagan')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Vaqtni tanlash' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/stadiums/${ID}`))
  })

  it('says the hour is no longer free when availability has it booked', async () => {
    stub({
      [AVAILABILITY]: {
        ...availability,
        slots: [makeSlot('20:00', { available: false, status: 'booked', pricePerHour: undefined })],
      },
    })
    renderApp(URL)
    expect(await screen.findByText('Bu vaqt endi boʻsh emas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Vaqtni tanlash' })).toBeInTheDocument()
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stub({
      [DETAIL]: () => (fail ? jsonResponse(500, null, 'Internal server error') : stadium),
    })
    renderApp(URL)
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByText('Bunyodkor Arena')).toBeInTheDocument()
  })
})

describe('Toʻlov — an hour after midnight', () => {
  const NIGHT_URL = `/checkout?stadium=${ID}&date=${DATE}&start=01:00`
  /** The API's own instant: 01:00 on the day AFTER the working date. */
  const NIGHT_STARTS_AT = tashkentToUtc(nextDate(DATE), '01:00')

  function nightStub(overrides: Record<string, unknown> = {}) {
    return stub({
      [AVAILABILITY]: {
        ...availability,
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

  it('books the real instant the API gave, not the working date', async () => {
    const api = nightStub({ [BOOK]: makeBooking({ paymentStatus: 'paid' }) })
    const { router } = renderApp(NIGHT_URL)
    fireEvent.click(await screen.findByRole('radio', { name: /•••• 5678/ }))
    fireEvent.click(await payButton())
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'))
    expect((api.calls(BOOK)[0] as { startsAt: string }).startsAt).toBe(NIGHT_STARTS_AT)
  })

  it('shows the real date in the summary, with the night it belongs to', async () => {
    nightStub()
    renderApp(NIGHT_URL)
    // The hour happens the next morning, so the summary names that date, and says which
    // night it belongs to.
    const when = await screen.findByText(new RegExp(dayTitle(nextDate(DATE))))
    expect(when).toHaveTextContent(/kechasi\)$/)
  })
})

describe('Checkout without a verified phone', () => {
  const noPhone = makeUser({ phoneVerified: false })
  const verified = makeUser({ phone: '+998911234543', phoneVerified: true })

  it('says why up front and pays the same hour, option and card once the phone is shared', async () => {
    let shareCallback: ((shared: boolean) => void) | undefined
    const telegram = installFakeTelegram({
      requestContact: vi.fn((cb: (shared: boolean) => void) => (shareCallback = cb)),
    } as never)
    let reads = 0
    const api = stub({
      'GET /api/users/me': () => (++reads < 3 ? noPhone : verified),
      [BOOK]: makeBooking({ paymentStatus: 'partially_paid' }),
    })
    const { router } = renderApp(URL)

    // One quiet line, and the button still says what it does: pay.
    expect(await screen.findByText('Telegram telefon raqamingizni soʻraydi')).toBeInTheDocument()
    expect(screen.queryByText(/Bron uchun raqamingiz kerak/)).toBeNull()
    expect(screen.queryByRole('button', { name: /Raqamni ulashish/ })).toBeNull()
    fireEvent.click(await screen.findByRole('radio', { name: /•••• 5678/ }))
    fireEvent.click(screen.getByRole('button', { name: /toʻlab, bron qilish$/ }))
    expect(telegram.webApp.requestContact).toHaveBeenCalledOnce()
    expect(api.calls(BOOK)).toEqual([])

    shareCallback?.(true)
    expect(await screen.findByText('Raqam tasdiqlanmoqda…')).toBeInTheDocument()
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout/done'), {
      timeout: 5000,
    })
    expect(api.calls(BOOK)).toEqual([
      {
        stadiumId: ID,
        startsAt: tashkentToUtc(DATE, '20:00'),
        cardId: 'c2',
        paymentOption: 'MINIMUM',
      },
    ])
  })

  it('a 409 PHONE_REQUIRED from the server is not "slot taken": it asks for the phone', async () => {
    installFakeTelegram({ requestContact: vi.fn() } as never)
    stub({
      'GET /api/users/me': verified,
      [BOOK]: jsonResponse(409, null, 'A verified phone number is required', 'PHONE_REQUIRED'),
    })
    renderApp(URL)
    fireEvent.click(await payButton())
    expect(
      await screen.findByRole('dialog', { name: 'Telefon raqamingiz kerak' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Bu vaqt band boʻlib qoldi')).not.toBeInTheDocument()
  })
})
