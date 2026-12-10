import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi } from '../test/api'
import { makeBooking, makeCard, makePayment } from '../test/bookings'
import { renderApp } from '../test/renderApp'
import { makeDetail } from '../test/stadiums'
import { isCashChosen, setCashChosen } from './cashChoice'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

const STADIUM_ID = '018f3a2c-0000-7000-8000-0000000000a1'
const BOOKING = 'GET /api/bookings/b1'
const STADIUM = `GET /api/stadiums/${STADIUM_ID}`
const stadium = makeDetail({
  id: STADIUM_ID,
  name: 'Bunyodkor Arena',
  address: 'Bunyodkor koʻchasi 12',
  phone: '+998712001020',
})
const partial = makeBooking({
  id: 'b1',
  stadiumId: STADIUM_ID,
  status: 'confirmed',
  paymentStatus: 'partially_paid',
  price: 15_500_000,
  paidAmount: 5_500_000,
  remainingAmount: 10_000_000,
  refundIfCancelledNow: 5_500_000,
})
const page = <T,>(content: T[]) => ({
  content,
  page: 0,
  size: 20,
  totalElements: content.length,
  totalPages: 1,
})

function stub(booking = partial, overrides: Record<string, unknown> = {}) {
  return stubApi({
    [BOOKING]: booking,
    [STADIUM]: stadium,
    'GET /api/cards': [makeCard({ id: 'c1' })],
    ...overrides,
  } as Parameters<typeof stubApi>[0])
}

/** "Qolganini hozir toʻlash", once the page knows no payment of it is on its way. */
async function payRestButton() {
  const button = await screen.findByRole('button', { name: 'Qolganini hozir toʻlash' })
  await vi.waitFor(() => expect(button).toBeEnabled())
  return button
}

describe('Booking detail', () => {
  it('shows the stadium, time, contacts and the payment card from the API', async () => {
    stub()
    renderApp('/bookings/b1')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Tasdiqlangan')).toBeInTheDocument()
    expect(screen.getByText('Juma, 6-noyabr')).toBeInTheDocument()
    expect(screen.getByText('20:00\u2060–\u206021:00')).toBeInTheDocument()
    expect(await screen.findByText('Bunyodkor koʻchasi 12')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Stadion bilan bogʻlanish/ })).toHaveAttribute(
      'href',
      'tel:+998712001020',
    )
    const pay = screen.getByRole('region', { name: 'Toʻlov' })
    expect(within(pay).getByText('155 000 soʻm')).toBeInTheDocument()
    expect(within(pay).getByText('55 000 soʻm')).toBeInTheDocument()
    expect(within(pay).getByText('100 000 soʻm')).toBeInTheDocument()
    // The game is ahead: the rest is due on the day, not "unpaid".
    expect(within(pay).getByText('Oʻyin kuni toʻlanadi')).toBeInTheDocument()
    expect(within(pay).queryByText('Toʻlanmagan')).toBeNull()
  })

  it('breaks a service-fee booking down: Maydon ijarasi, Xizmat haqi, Jami, and links the receipt', async () => {
    stub(
      makeBooking({
        ...partial,
        price: 20_500_000,
        pitchPrice: 20_000_000,
        serviceFee: 500_000,
        paidAmount: 5_000_000,
        remainingAmount: 15_500_000,
        ofdUrl: 'https://ofd.example/r/1',
      }),
    )
    renderApp('/bookings/b1')
    const pay = await screen.findByRole('region', { name: 'Toʻlov' })
    const rowOf = (label: string) => within(pay).getByText(label, { selector: 'dt' }).parentElement!
    expect(rowOf('Maydon ijarasi')).toHaveTextContent('200 000 soʻm')
    expect(rowOf('Xizmat haqi')).toHaveTextContent('5 000 soʻm')
    expect(rowOf('Jami')).toHaveTextContent('205 000 soʻm')
    expect(rowOf('Toʻlangan')).toHaveTextContent('50 000 soʻm')
    expect(within(pay).getByText('155 000 soʻm')).toBeInTheDocument()
    expect(within(pay).getByRole('link', { name: 'Chekni koʻrish' })).toHaveAttribute(
      'href',
      'https://ofd.example/r/1',
    )
    // Players never see the ATMOS fee.
    expect(within(pay).queryByText(/ATMOS|komissiya/i)).toBeNull()
  })

  it('reads an older booking with no breakdown: just its price', async () => {
    stub()
    renderApp('/bookings/b1')
    const pay = await screen.findByRole('region', { name: 'Toʻlov' })
    expect(within(pay).queryByText('Maydon ijarasi')).toBeNull()
    expect(within(pay).queryByText('Xizmat haqi')).toBeNull()
    expect(within(pay).queryByRole('link', { name: 'Chekni koʻrish' })).toBeNull()
  })

  it('renders without the stadium when its request fails', async () => {
    stub(partial, { [STADIUM]: jsonResponse(500, null, 'Internal server error') })
    renderApp('/bookings/b1')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Stadion bilan bogʻlanish/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
  })

  it('pays the rest with a saved card', async () => {
    let paid = false
    const api = stub(partial, {
      [BOOKING]: () =>
        paid
          ? { ...partial, paymentStatus: 'paid', paidAmount: 15_500_000, remainingAmount: 0 }
          : partial,
      'POST /api/bookings/b1/pay-remainder': () => {
        paid = true
        return { ...partial, paymentStatus: 'paid', paidAmount: 15_500_000, remainingAmount: 0 }
      },
    })
    renderApp('/bookings/b1')
    fireEvent.click(await payRestButton())
    const sheet = await screen.findByRole('dialog', { name: 'Qolganini toʻlash' })
    fireEvent.click(
      await within(sheet).findByRole('button', { name: 'Toʻlash · 100\u00A0000 soʻm' }),
    )
    expect(await screen.findByText('Toʻlov qabul qilindi')).toBeInTheDocument()
    expect(api.calls('POST /api/bookings/b1/pay-remainder')).toEqual([{ cardId: 'c1' }])
    expect(await screen.findByText('Toʻliq toʻlangan')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
  })

  it('shows a declined remainder payment inside the sheet', async () => {
    stub(partial, {
      'POST /api/bookings/b1/pay-remainder': partial,
      'GET /api/payments/my': page([
        makePayment({ bookingId: 'b1', paymentType: 'remainder', status: 'failed' }),
      ]),
    })
    renderApp('/bookings/b1')
    fireEvent.click(await payRestButton())
    const sheet = await screen.findByRole('dialog', { name: 'Qolganini toʻlash' })
    fireEvent.click(await within(sheet).findByRole('button', { name: /Toʻlash · / }))
    expect(await within(sheet).findByRole('alert')).toHaveTextContent('Karta rad etildi')
  })

  it('says why the remainder was refused from declineReason, without reading the payments', async () => {
    const api = stub(
      { ...partial, paymentState: 'paid' },
      {
        'POST /api/bookings/b1/pay-remainder': {
          ...partial,
          paymentState: 'declined',
          declineReason: 'CARD_EXPIRED',
        },
      },
    )
    renderApp('/bookings/b1')
    fireEvent.click(await payRestButton())
    const sheet = await screen.findByRole('dialog', { name: 'Qolganini toʻlash' })
    fireEvent.click(await within(sheet).findByRole('button', { name: /Toʻlash · / }))
    expect(await within(sheet).findByRole('alert')).toHaveTextContent(
      'Kartaning amal qilish muddati tugagan',
    )
    expect(api.calls('GET /api/payments/my')).toHaveLength(0)
  })

  it('reads a processing remainder from paymentState, without reading the payments', async () => {
    const api = stub({ ...partial, paymentState: 'processing' })
    renderApp('/bookings/b1')
    expect(await screen.findByText(/Toʻlov tekshirilmoqda/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' })).toBeNull()
    expect(api.calls('GET /api/payments/my')).toHaveLength(0)
  })

  it('does not offer pay-the-rest again while a remainder payment is processing', async () => {
    stub(partial, {
      'GET /api/payments/my': page([
        makePayment({ bookingId: 'b1', paymentType: 'remainder', status: 'processing' }),
      ]),
    })
    renderApp('/bookings/b1')
    expect(await screen.findByText(/Toʻlov tekshirilmoqda/)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
  })

  it('has no pay-the-rest button when paid in full', async () => {
    stub(makeBooking({ id: 'b1', stadiumId: STADIUM_ID }))
    renderApp('/bookings/b1')
    expect(await screen.findByText('Toʻliq toʻlangan')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
  })

  it('cancel shows the API refund before and after', async () => {
    let cancelled = false
    const api = stub(partial, {
      [BOOKING]: () => (cancelled ? { ...partial, status: 'cancelled_by_user' } : partial),
      'POST /api/bookings/b1/cancel': () => {
        cancelled = true
        return { ...partial, status: 'cancelled_by_user', refundAmount: 5_500_000 }
      },
    })
    renderApp('/bookings/b1')
    expect(
      await screen.findByText('Hozir bekor qilsangiz: 55 000 soʻm qaytariladi'),
    ).toBeInTheDocument()
    expect(screen.getByText(/5-noyabr, 2099, 20:00 gacha bekor qilsangiz/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Bronni bekor qilish' }))
    const sheet = await screen.findByRole('dialog', { name: 'Bronni bekor qilasizmi?' })
    expect(
      within(sheet).getByText('Hozir bekor qilsangiz: 55 000 soʻm qaytariladi'),
    ).toBeInTheDocument()
    fireEvent.click(within(sheet).getByRole('button', { name: 'Ha, bekor qilish' }))
    expect(
      await screen.findByText('Bron bekor qilindi · 55 000 soʻm qaytarildi'),
    ).toBeInTheDocument()
    expect(api.calls('POST /api/bookings/b1/cancel')).toHaveLength(1)
    expect(await screen.findByText('Bekor qilingan')).toBeInTheDocument()
  })

  it('warns when nothing would come back', async () => {
    stub({ ...partial, refundIfCancelledNow: 0 })
    renderApp('/bookings/b1')
    expect(
      await screen.findByText('Hozir bekor qilsangiz, toʻlov qaytarilmaydi'),
    ).toBeInTheDocument()
  })

  it('gives the general rule, not a date in the past, once the deadline has passed', async () => {
    stub({
      ...partial,
      refundIfCancelledNow: 0,
      cancellationDeadline: new Date(Date.now() - 60 * 60_000).toISOString(),
    })
    renderApp('/bookings/b1')
    expect(
      await screen.findByText(/24 soat oldingacha bekor qilsangiz, toʻlov toʻliq qaytariladi/),
    ).toBeInTheDocument()
    expect(screen.queryByText(/\d{2}:\d{2} gacha/)).not.toBeInTheDocument()
    expect(screen.getByText('Hozir bekor qilsangiz, toʻlov qaytarilmaydi')).toBeInTheDocument()
  })

  describe('a pending booking whose card was declined (R28)', () => {
    const pending = (expiresAt: string, extra = {}) =>
      makeBooking({
        id: 'b1',
        stadiumId: STADIUM_ID,
        status: 'pending',
        paymentStatus: 'unpaid',
        paidAmount: 0,
        remainingAmount: 15_500_000,
        refundIfCancelledNow: 0,
        expiresAt,
        paymentState: 'declined',
        declineReason: 'CARD_DECLINED',
        ...extra,
      })
    // The first attempt asked for the deposit: that is what the server charges again.
    const firstAttempt = page([
      makePayment({ bookingId: 'b1', paymentType: 'booking', status: 'failed', amount: 5_500_000 }),
    ])

    it('offers no sharing or directions while the hold is unpaid', async () => {
      const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString()
      stub(pending(expiresAt), { 'GET /api/payments/my': firstAttempt })
      renderApp('/bookings/b1')
      expect(await screen.findByText('Kutilmoqda')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Yoʻnalish' })).toBeNull()
      expect(screen.queryByRole('button', { name: /Doʻstlarni taklif qilish/ })).toBeNull()
    })

    it('shows the hold and pays it again for the amount of the first attempt', async () => {
      const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString()
      const api = stub(pending(expiresAt), {
        'GET /api/payments/my': firstAttempt,
        'POST /api/bookings/b1/pay': makeBooking({ id: 'b1', stadiumId: STADIUM_ID }),
      })
      renderApp('/bookings/b1')
      expect(await screen.findByText('Kutilmoqda')).toBeInTheDocument()
      expect(screen.getByText(/Bron yana 0[45]:[0-9]{2} saqlanadi/)).toBeInTheDocument()
      fireEvent.click(await screen.findByRole('button', { name: 'Toʻlash · 55\u00A0000 soʻm' }))
      const sheet = await screen.findByRole('dialog', { name: 'Bronni toʻlash' })
      fireEvent.click(
        await within(sheet).findByRole('button', { name: 'Toʻlash · 55\u00A0000 soʻm' }),
      )
      await vi.waitFor(() =>
        expect(api.calls('POST /api/bookings/b1/pay')).toEqual([{ cardId: 'c1' }]),
      )
      expect(await screen.findByText('Toʻlov qabul qilindi')).toBeInTheDocument()
    })

    it('says the hold ran out when the retry comes too late', async () => {
      const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString()
      stub(pending(expiresAt), {
        'GET /api/payments/my': firstAttempt,
        'POST /api/bookings/b1/pay': jsonResponse(409, null, 'expired', 'BOOKING_EXPIRED'),
      })
      renderApp('/bookings/b1')
      fireEvent.click(await screen.findByRole('button', { name: /^Toʻlash/ }))
      const sheet = await screen.findByRole('dialog', { name: 'Bronni toʻlash' })
      fireEvent.click(await within(sheet).findByRole('button', { name: /^Toʻlash/ }))
      expect(await within(sheet).findByRole('alert')).toHaveTextContent(
        'Bron saqlanish vaqti tugadi',
      )
      expect(within(sheet).queryByRole('button', { name: /^Toʻlash/ })).toBeNull()
    })

    it('offers no payment once the hold is over, or while a payment is processing', async () => {
      stub(pending(new Date(Date.now() - 1_000).toISOString()))
      const { unmount } = renderApp('/bookings/b1')
      expect(await screen.findByText('Bron muddati tugadi')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /^Toʻlash/ })).toBeNull()
      unmount()
      stub(
        pending(new Date(Date.now() + 5 * 60_000).toISOString(), {
          paymentState: 'processing',
          declineReason: undefined,
        }),
      )
      renderApp('/bookings/b1')
      expect(await screen.findByText('Kutilmoqda')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /^Toʻlash/ })).toBeNull()
    })

    // ATMOS answers the confirmation with a connection error for money it has in fact
    // taken, so a booking whose payment is still being checked must not be called unpaid.
    // The page reads it again by itself until it settles (queries.ts).
    it('says the payment is being checked rather than unpaid', async () => {
      stub(
        pending(new Date(Date.now() + 5 * 60_000).toISOString(), {
          paymentState: 'processing',
          declineReason: undefined,
        }),
      )
      renderApp('/bookings/b1')
      const pay = await screen.findByRole('region', { name: 'Toʻlov' })
      expect(await within(pay).findByText('Toʻlov tekshirilmoqda')).toBeInTheDocument()
      expect(within(pay).queryByText('Toʻlanmagan')).toBeNull()
    })
  })

  it('shows a cancelled booking without actions', async () => {
    stub(
      makeBooking({
        id: 'b1',
        stadiumId: STADIUM_ID,
        status: 'cancelled_by_user',
        cancelledAt: '2026-11-04T10:00:00Z',
        refundIfCancelledNow: undefined,
      }),
    )
    renderApp('/bookings/b1')
    expect(await screen.findByText('Bekor qilingan')).toBeInTheDocument()
    expect(screen.getByText('Bron bekor qilindi')).toBeInTheDocument()
    expect(screen.getByText('4-noyabr, 2026, 15:00')).toBeInTheDocument()
    expect(screen.queryByText('Toʻliq toʻlangan')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Bronni bekor qilish' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Yangi bron qilish' })).toHaveAttribute(
      'href',
      `/stadiums/${STADIUM_ID}`,
    )
  })

  it.each([
    ['in_progress', 'Jarayonda', 'Toʻlov qilingan kartangizga avtomatik qaytariladi.'],
    ['refunded', 'Qaytarildi', 'Toʻlov qilingan kartangizga qaytarildi.'],
    ['failed', 'Kechikmoqda', /Qaytarishda muammo chiqdi/],
  ])('shows where the refund stands: %s', async (refundState, badge, text) => {
    stub(
      makeBooking({
        id: 'b1',
        stadiumId: STADIUM_ID,
        status: 'cancelled_by_user',
        cancelledAt: '2026-11-04T10:00:00Z',
        refundState,
        refundTotal: 5_000_000,
      }),
    )
    renderApp('/bookings/b1')
    const refund = await screen.findByRole('region', { name: 'Pulni qaytarish' })
    expect(within(refund).getByText(badge)).toBeInTheDocument()
    expect(within(refund).getByText('50 000 soʻm')).toBeInTheDocument()
    expect(within(refund).getByText(text)).toBeInTheDocument()
    expect(within(refund).getByText('Bank kartasi')).toBeInTheDocument()
  })

  it('says nothing came back when a paid booking was cancelled without a refund', async () => {
    stub(
      makeBooking({
        id: 'b1',
        stadiumId: STADIUM_ID,
        status: 'cancelled_by_user',
        cancelledAt: '2026-11-04T10:00:00Z',
      }),
    )
    renderApp('/bookings/b1')
    expect(await screen.findByText('Bu bron uchun toʻlov qaytarilmadi.')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Pulni qaytarish' })).toBeNull()
  })

  it('sends the player to another pitch when the owner cancelled', async () => {
    stub(
      makeBooking({
        id: 'b1',
        stadiumId: STADIUM_ID,
        status: 'cancelled_by_owner',
        cancelledAt: '2026-11-04T10:00:00Z',
        refundState: 'refunded',
        refundTotal: 5_000_000,
      }),
    )
    renderApp('/bookings/b1')
    expect(await screen.findByText('Maydon egasi bronni bekor qildi')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Boshqa maydon topish' })).toHaveAttribute('href', '/')
  })

  it('shows an expired booking without actions', async () => {
    stub(
      makeBooking({ id: 'b1', stadiumId: STADIUM_ID, status: 'expired', paymentStatus: 'unpaid' }),
    )
    renderApp('/bookings/b1')
    expect(await screen.findByText('Muddati oʻtgan')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Bronni bekor qilish' })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
  })

  it('shows a skeleton while loading', () => {
    stub(partial, { [BOOKING]: new Promise(() => {}) })
    renderApp('/bookings/b1')
    expect(screen.getByRole('status', { name: 'Yuklanmoqda' })).toBeInTheDocument()
  })

  it('says the booking was not found on a 404', async () => {
    stub(partial, { [BOOKING]: jsonResponse(404, null, 'Booking not found') })
    renderApp('/bookings/b1')
    expect(await screen.findByText('Bron topilmadi')).toBeInTheDocument()
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stub(partial, {
      [BOOKING]: () => (fail ? jsonResponse(500, null, 'Internal server error') : partial),
    })
    renderApp('/bookings/b1')
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' }),
    ).toBeInTheDocument()
  })
})

describe('Booking detail — what is left to pay (E10)', () => {
  it('shows the remainder up top: the bar, the pay button and cash — without asking again', async () => {
    stub()
    renderApp('/bookings/b1')
    const box = await screen.findByRole('region', { name: 'Qolgan summa' })
    expect(box).toHaveTextContent(/100\s000 soʻm/)
    expect(within(box).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '5500000')
    expect(within(box).getByText('Depozit toʻlangan')).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(await payRestButton()).toBeEnabled()
    expect(screen.getByRole('button', { name: 'yoki maydonda naqd toʻlang' })).toBeInTheDocument()
  })

  it('folds a cash choice into "Kutilmoqda", remembers it, and lets it be changed', async () => {
    stub()
    renderApp('/bookings/b1')
    fireEvent.click(await screen.findByRole('button', { name: 'yoki maydonda naqd toʻlang' }))
    expect(screen.getByText('Kutilmoqda')).toBeInTheDocument()
    expect(isCashChosen('b1')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Oʻzgartirish' }))
    expect(await payRestButton()).toBeInTheDocument()
    expect(isCashChosen('b1')).toBe(false)
  })

  it('shows the cash choice made right after booking instead of asking', async () => {
    setCashChosen('b1', true)
    stub()
    renderApp('/bookings/b1')
    expect(await screen.findByText('Kutilmoqda')).toBeInTheDocument()
    expect(screen.getByText('Stadionda naqd')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' })).toBeNull()
  })

  it('offers sharing and the way there, and no calendar, for a game still ahead', async () => {
    stub({
      ...partial,
      startsAt: '2027-01-08T15:00:00Z',
      endsAt: '2027-01-08T16:00:00Z',
    })
    renderApp('/bookings/b1')
    expect(await screen.findByRole('button', { name: 'Yoʻnalish' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /kalendar/i })).toBeNull()
  })

  it('keeps the remainder (and paying it) when the owner marked it not paid', async () => {
    stub({ ...partial, remainderMark: 'not_paid' })
    renderApp('/bookings/b1')
    await screen.findByRole('region', { name: 'Qolgan summa' })
    expect(await screen.findByRole('button', { name: 'Qolganini hozir toʻlash' })).toBeEnabled()
  })

  it('says "Toʻliq toʻlangan" when everything was paid in the app', async () => {
    stub(makeBooking({ id: 'b1', stadiumId: STADIUM_ID }))
    renderApp('/bookings/b1')
    const pay = await screen.findByRole('region', { name: 'Toʻlov' })
    expect(within(pay).getByText('Toʻliq toʻlangan')).toBeInTheDocument()
    expect(screen.queryByText(/Qolgan summa:/)).not.toBeInTheDocument()
    expect(screen.queryByText('Maydonda naqd toʻlangan')).not.toBeInTheDocument()
  })

  it('says "Maydonda naqd toʻlangan" when the rest was taken in cash', async () => {
    stub(
      makeBooking({
        id: 'b1',
        stadiumId: STADIUM_ID,
        paidAmount: 15_500_000,
        paidInCash: 10_000_000,
        remainderMark: 'cash_received',
        refundIfCancelledNow: 5_500_000,
      }),
    )
    renderApp('/bookings/b1')
    const pay = await screen.findByRole('region', { name: 'Toʻlov' })
    expect(within(pay).getByText('Maydonda naqd toʻlangan')).toBeInTheDocument()
    expect(
      within(pay).getByText('55 000 soʻm ilovada · 100 000 soʻm maydonda naqd'),
    ).toBeInTheDocument()
    expect(within(pay).getByText('Naqd toʻlovlar ilova orqali qaytarilmaydi.')).toBeInTheDocument()
    expect(within(pay).queryByText('Toʻliq toʻlangan')).not.toBeInTheDocument()
    expect(
      screen.getByText('Hozir bekor qilsangiz: 55 000 soʻm qaytariladi, naqd qismi qaytarilmaydi'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
  })

  it('treats paidInCash alone (no mark) as paid in cash', async () => {
    stub(makeBooking({ id: 'b1', stadiumId: STADIUM_ID, paidInCash: 10_000_000 }))
    renderApp('/bookings/b1')
    expect(await screen.findByText('Maydonda naqd toʻlangan')).toBeInTheDocument()
  })
})
