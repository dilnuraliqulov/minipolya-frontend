import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { OwnerStadium, OwnerStats, PricingRule, ScheduleDay } from '../api/owner'
import { tashkentToUtc, tashkentToday } from '../../shared/format'
import { nextDate } from '../stadiums/dates'
import { jsonResponse, makeUser, stubApi } from '../test/api'
import { makeBooking } from '../test/bookings'
import { readySession, renderApp } from '../test/renderApp'
import { makeSlot } from '../test/stadiums'

afterEach(() => {
  vi.unstubAllGlobals()
})

const owner = makeUser({ isOwner: true })
const session = readySession(owner)
const approved: OwnerStadium = {
  id: 's1',
  name: 'Bunyodkor Arena',
  district: 'Chilonzor',
  format: '7x7',
  surfaceType: 'artificial',
  pricePerHour: 15_000_000,
  playerPrice: 15_500_000,
  status: 'approved',
}
const rejected: OwnerStadium = {
  id: 's2',
  name: 'Sergeli Park',
  status: 'rejected',
  statusReason: 'Rasmlar yetarli emas',
}
const TODAY = tashkentToday()
const day: ScheduleDay = {
  date: TODAY,
  bookings: [
    makeBooking({
      id: 'b1',
      stadiumId: 's1',
      startsAt: `${TODAY}T15:00:00Z`,
      endsAt: `${TODAY}T16:00:00Z`,
      clientName: 'Sardor aka',
      clientPhone: '+998901234567',
      isWalkin: true,
      price: 15_000_000,
      paidAmount: 15_000_000,
      remainingAmount: 0,
    }),
  ],
  waitingGames: [],
  totalSlots: 14,
  bookedSlots: 1,
  revenue: 15_000_000,
}
const stats: OwnerStats = {
  stadiumId: 's1',
  stadiumName: 'Bunyodkor Arena',
  todayBookings: 9,
  weekBookings: 40,
  monthBookings: 150,
  totalBookings: 400,
  todayRevenue: 182_000_000,
  weekRevenue: 800_000_000,
  monthRevenue: 3_000_000_000,
  totalRevenue: 9_000_000_000,
  averageRating: 4.83,
  reviewCount: 128,
  occupancyPercent: 64.4,
  todayPaidInApp: 100_000_000,
  todayPaidInCash: 82_000_000,
  todayOutstanding: 30_000_000,
  weekPaidInApp: 500_000_000,
  weekPaidInCash: 300_000_000,
  weekOutstanding: 60_000_000,
  monthPaidInApp: 2_000_000_000,
  monthPaidInCash: 1_000_000_000,
  monthOutstanding: 90_000_000,
}

function stub(overrides: Record<string, unknown> = {}) {
  return stubApi({
    'GET /api/owner/stadiums': [approved, rejected],
    'GET /api/owner/dashboard/stadiums/s1/schedule': [day],
    'GET /api/stadiums/s1/availability': {
      stadiumId: 's1',
      stadiumName: 'Bunyodkor Arena',
      date: TODAY,
      slots: [makeSlot('19:00'), makeSlot('20:00'), makeSlot('21:00')],
    },
    'GET /api/owner/dashboard/stadiums/s1/stats': stats,
    'GET /api/users/me': owner,
    ...overrides,
  } as Parameters<typeof stubApi>[0])
}

describe('Ega rejimi — Jadval', () => {
  it('shows the day with bookings in their hour and free hours', async () => {
    stub()
    renderApp('/owner', { session })
    expect(await screen.findByRole('heading', { level: 1, name: 'Jadval' })).toBeInTheDocument()
    const list = await screen.findByRole('list', { name: 'Jadval' })
    expect(within(list).getByText('Sardor aka')).toBeInTheDocument()
    expect(within(list).getAllByText('Boʻsh')).toHaveLength(2)
    expect(screen.getByText('Band: 1/14 · Tushum: 150 000 soʻm')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Ega rejimi boʻlimlari' })).toBeInTheDocument()
  })

  it('shows a night booking on the day that opened it', async () => {
    // The backend buckets the schedule by WORKING day, so Friday's 01:00 booking — which
    // really happens on Saturday — arrives in Friday's day and lines up with its slot.
    const nightStartsAt = tashkentToUtc(nextDate(TODAY), '01:00')
    const night = makeBooking({
      id: 'b-night',
      startsAt: nightStartsAt,
      endsAt: tashkentToUtc(nextDate(TODAY), '02:00'),
      status: 'confirmed',
      clientName: 'Tungi mijoz',
      isWalkin: true,
    })
    stub({
      'GET /api/owner/dashboard/stadiums/s1/schedule': [{ ...day, bookings: [night] }],
      'GET /api/stadiums/s1/availability': {
        stadiumId: 's1',
        stadiumName: 'Bunyodkor Arena',
        date: TODAY,
        slots: [
          makeSlot('23:00'),
          makeSlot('01:00', { afterMidnight: true, startsAt: nightStartsAt }),
        ],
      },
    })
    renderApp('/owner', { session })

    const list = await screen.findByRole('list', { name: 'Jadval' })
    // The night hour shows its booking, not an empty slot.
    expect(within(list).getByText('Tungi mijoz')).toBeInTheDocument()
    expect(within(list).getAllByText('Boʻsh')).toHaveLength(1)
  })

  const SUGGESTED = 'GET /api/owner/stadiums/s1/bookings/suggested-price'

  it('walk-in form: Uzbek labels, the owner price prefilled, unpaid by default', async () => {
    const api = stub({
      [SUGGESTED]: { price: 15_000_000 },
      'POST /api/owner/stadiums/s1/bookings': makeBooking(),
    })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    fireEvent.click(within(list).getAllByText('Boʻsh')[0] as HTMLElement)
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    const price = within(sheet).getByLabelText('Narx, soʻm')
    await vi.waitFor(() => expect(price).toHaveValue('150000'))
    expect(api.queries(SUGGESTED)[0]).toEqual({ startsAt: tashkentToUtc(TODAY, '19:00') })
    expect(within(sheet).getByText('Toʻlov holati')).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Toʻlanmagan', pressed: true })).toBeVisible()
    expect(within(sheet).getByRole('button', { name: 'Toʻlangan', pressed: false })).toBeVisible()

    const phone = within(sheet).getByLabelText('Mijoz telefoni')
    fireEvent.change(phone, { target: { value: '901112233' } })
    expect(phone).toHaveValue('+998 90 111 22 33')
    fireEvent.change(within(sheet).getByLabelText('Mijoz ismi'), { target: { value: 'Aziz' } })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Bron qoʻshildi')).toBeInTheDocument()
    expect(api.calls('POST /api/owner/stadiums/s1/bookings')[0]).toMatchObject({
      clientPhone: '+998901112233',
      price: 15_000_000,
      paymentStatus: 'unpaid',
    })
  })

  it('walk-in form still works while card payments are switched off', async () => {
    const api = stub({
      'GET /api/config': { cardPaymentsEnabled: false },
      [SUGGESTED]: { price: 15_000_000 },
      'POST /api/owner/stadiums/s1/bookings': makeBooking(),
    })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    fireEvent.click(within(list).getAllByText('Boʻsh')[0] as HTMLElement)
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    await vi.waitFor(() => expect(within(sheet).getByLabelText('Narx, soʻm')).toHaveValue('150000'))
    fireEvent.change(within(sheet).getByLabelText('Mijoz telefoni'), {
      target: { value: '901112233' },
    })
    fireEvent.change(within(sheet).getByLabelText('Mijoz ismi'), { target: { value: 'Aziz' } })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Bron qoʻshildi')).toBeInTheDocument()
    expect(api.calls('POST /api/owner/stadiums/s1/bookings')).toHaveLength(1)
    // Owner mode never shows the players' "coming soon" notice.
    expect(screen.queryByTestId('card-payments-off')).not.toBeInTheDocument()
  })

  it('walk-in form: a night hour is booked at its real instant, not a day early', async () => {
    // The working day runs past midnight: its 00:00 hour happens on the NEXT date.
    const nightStartsAt = tashkentToUtc(nextDate(TODAY), '00:00')
    const api = stub({
      'GET /api/stadiums/s1/availability': {
        stadiumId: 's1',
        stadiumName: 'Bunyodkor Arena',
        date: TODAY,
        slots: [
          makeSlot('23:00'),
          makeSlot('00:00', { afterMidnight: true, startsAt: nightStartsAt }),
        ],
      },
      [SUGGESTED]: { price: 15_000_000 },
      'POST /api/owner/stadiums/s1/bookings': makeBooking(),
    })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    fireEvent.click(within(list).getAllByText('Boʻsh')[1] as HTMLElement)
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    await vi.waitFor(() => expect(api.queries(SUGGESTED).length).toBeGreaterThan(0))
    expect(api.queries(SUGGESTED).at(-1)).toEqual({ startsAt: nightStartsAt })

    fireEvent.change(within(sheet).getByLabelText('Mijoz ismi'), { target: { value: 'Aziz' } })
    fireEvent.change(within(sheet).getByLabelText('Mijoz telefoni'), {
      target: { value: '+998901112233' },
    })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    await screen.findByText('Bron qoʻshildi')
    expect(api.calls('POST /api/owner/stadiums/s1/bookings')[0]).toMatchObject({
      startsAt: nightStartsAt,
    })
  })

  it('walk-in form: an edited price and "Toʻlangan" are what is sent', async () => {
    const api = stub({
      [SUGGESTED]: { price: 15_000_000 },
      'POST /api/owner/stadiums/s1/bookings': makeBooking(),
    })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    fireEvent.click(within(list).getAllByText('Boʻsh')[0] as HTMLElement)
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    const price = within(sheet).getByLabelText('Narx, soʻm')
    await vi.waitFor(() => expect(price).toHaveValue('150000'))
    fireEvent.change(price, { target: { value: '120000' } })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Toʻlangan' }))
    fireEvent.change(within(sheet).getByLabelText('Mijoz ismi'), { target: { value: 'Aziz' } })
    fireEvent.change(within(sheet).getByLabelText('Mijoz telefoni'), {
      target: { value: '+998901112233' },
    })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    await screen.findByText('Bron qoʻshildi')
    expect(api.calls('POST /api/owner/stadiums/s1/bookings')[0]).toMatchObject({
      price: 12_000_000,
      paymentStatus: 'paid',
    })
  })

  it('walk-in form: an incomplete phone cannot be saved', async () => {
    stub({ [SUGGESTED]: { price: 15_000_000 } })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    fireEvent.click(within(list).getAllByText('Boʻsh')[0] as HTMLElement)
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    await vi.waitFor(() => expect(within(sheet).getByLabelText('Narx, soʻm')).toHaveValue('150000'))
    fireEvent.change(within(sheet).getByLabelText('Mijoz ismi'), { target: { value: 'Aziz' } })
    fireEvent.change(within(sheet).getByLabelText('Mijoz telefoni'), { target: { value: '9011' } })
    expect(within(sheet).getByRole('button', { name: 'Saqlash' })).toBeDisabled()
  })

  it('a walk-in in the Jadval: "Qoʻlda" and its status, "Toʻlandi" to switch it', async () => {
    const walkIn = makeBooking({
      id: 'w1',
      stadiumId: 's1',
      startsAt: `${TODAY}T15:00:00Z`,
      endsAt: `${TODAY}T16:00:00Z`,
      clientName: 'Aziz',
      isWalkin: true,
      paymentStatus: 'unpaid',
      paidAmount: 0,
      remainingAmount: 15_000_000,
    })
    stub({ 'GET /api/owner/dashboard/stadiums/s1/schedule': [{ ...day, bookings: [walkIn] }] })
    renderApp('/owner', { session })
    const row = await screen.findByRole('button', { name: /Aziz/ })
    expect(within(row).getByText('Qoʻlda')).toBeInTheDocument()
    expect(within(row).getByText('Toʻlanmagan')).toBeInTheDocument()
    fireEvent.click(row)
    const sheet = await screen.findByRole('dialog')
    expect(within(sheet).getByRole('button', { name: 'Toʻlandi' })).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Toʻlanmadi' })).toBeInTheDocument()
  })

  it('a paid walk-in shows "Toʻlangan"', async () => {
    const walkIn = makeBooking({
      id: 'w1',
      stadiumId: 's1',
      startsAt: `${TODAY}T15:00:00Z`,
      endsAt: `${TODAY}T16:00:00Z`,
      clientName: 'Aziz',
      isWalkin: true,
      paymentStatus: 'paid',
      paidInCash: 15_000_000,
      remainingAmount: 0,
      remainderMark: 'cash_received',
    })
    stub({ 'GET /api/owner/dashboard/stadiums/s1/schedule': [{ ...day, bookings: [walkIn] }] })
    renderApp('/owner', { session })
    const row = await screen.findByRole('button', { name: /Aziz/ })
    expect(within(row).getByText('Toʻlangan')).toBeInTheDocument()
  })

  it('adds a walk-in for a free hour', async () => {
    const api = stub({ 'POST /api/owner/stadiums/s1/bookings': makeBooking() })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    fireEvent.click(within(list).getAllByText('Boʻsh')[0] as HTMLElement)
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    fireEvent.change(within(sheet).getByLabelText('Mijoz ismi'), { target: { value: 'Aziz' } })
    fireEvent.change(within(sheet).getByLabelText('Mijoz telefoni'), {
      target: { value: '+998901112233' },
    })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Bron qoʻshildi')).toBeInTheDocument()
    const [body] = api.calls('POST /api/owner/stadiums/s1/bookings') as Array<
      Record<string, string>
    >
    expect(body).toMatchObject({
      clientName: 'Aziz',
      clientPhone: '+998901112233',
      startsAt: tashkentToUtc(TODAY, '19:00'),
    })
    expect(body?.paymentMethod).toBeUndefined()
  })

  it('opens a booking, keeps cash for R37 and cancels with a full refund', async () => {
    const api = stub({
      'DELETE /api/owner/bookings/b1': makeBooking({ status: 'cancelled_by_owner' }),
    })
    renderApp('/owner', { session })
    fireEvent.click(await screen.findByRole('button', { name: /Sardor aka/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Bron tafsilotlari' })
    expect(within(sheet).getByRole('link', { name: /\+998901234567/ })).toHaveAttribute(
      'href',
      'tel:+998901234567',
    )
    fireEvent.click(within(sheet).getByRole('button', { name: 'Bronni bekor qilish' }))
    const confirm = await screen.findByRole('dialog', { name: 'Bronni bekor qilasizmi?' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Bronni bekor qilish' }))
    expect(await screen.findByText('Bron bekor qilindi')).toBeInTheDocument()
    expect(api.calls('DELETE /api/owner/bookings/b1')).toHaveLength(1)
  })

  it('labels every amount, in order: own price, player price, app, cash, owner share', async () => {
    const own = makeBooking({
      ...day.bookings[0],
      id: 'b1',
      ownerPrice: 14_000_000,
      price: 15_000_000,
      paidInApp: 5_000_000,
      remainingAmount: 10_000_000,
      ownerReceives: 4_500_000,
    })
    stub({ 'GET /api/owner/dashboard/stadiums/s1/schedule': [{ ...day, bookings: [own] }] })
    renderApp('/owner', { session })
    const row = await screen.findByRole('button', { name: /Sardor aka/ })
    expect(row).toHaveTextContent('Sizning narxingiz140 000 soʻm')
    expect(row).not.toHaveTextContent('150 000 soʻm')
    fireEvent.click(row)
    const sheet = await screen.findByRole('dialog', { name: 'Bron tafsilotlari' })
    const rows = Array.from(sheet.querySelectorAll('dl > div')).map((d) => d.textContent)
    expect(rows).toEqual([
      'Sizning narxingiz140\u00A0000 soʻm',
      'Oʻyinchi toʻlaydi150\u00A0000 soʻm',
      'Ilovada toʻlangan50\u00A0000 soʻm',
      'Naqd olinadi100\u00A0000 soʻm',
      'Sizga tushadi45\u00A0000 soʻm',
    ])
  })

  it('never shows the player price as the owner’s when ownerPrice is missing', async () => {
    const bare = makeBooking({ ...day.bookings[0], id: 'b1', price: 15_000_000 })
    delete (bare as { ownerPrice?: number }).ownerPrice
    stub({ 'GET /api/owner/dashboard/stadiums/s1/schedule': [{ ...day, bookings: [bare] }] })
    renderApp('/owner', { session })
    const row = await screen.findByRole('button', { name: /Sardor aka/ })
    expect(row).not.toHaveTextContent('150 000 soʻm')
    fireEvent.click(row)
    const sheet = await screen.findByRole('dialog', { name: 'Bron tafsilotlari' })
    expect(within(sheet).queryByText('Sizning narxingiz')).not.toBeInTheDocument()
    // The player price appears only under its own label.
    expect(within(sheet).getByText('Oʻyinchi toʻlaydi').closest('div')).toHaveTextContent(
      '150 000 soʻm',
    )
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stub({
      'GET /api/owner/stadiums': () =>
        fail ? jsonResponse(500, null, 'Internal server error') : [approved],
    })
    renderApp('/owner', { session })
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByRole('list', { name: 'Jadval' })).toBeInTheDocument()
  })

  it('an owner without stadiums is offered to add one', async () => {
    stub({ 'GET /api/owner/stadiums': [] })
    const { router } = renderApp('/owner', { session })
    fireEvent.click(await screen.findByRole('button', { name: 'Yangi maydon qoʻshish' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/owner/new'))
  })
})

describe('Ega rejimi — Jadval details', () => {
  it('an expired hold does not hide the live booking or the free hour', async () => {
    const at = (h: string) => tashkentToUtc(TODAY, h)
    stub({
      'GET /api/owner/dashboard/stadiums/s1/schedule': [
        {
          ...day,
          bookings: [
            makeBooking({
              id: 'x1',
              status: 'expired',
              startsAt: at('19:00'),
              endsAt: at('20:00'),
            }),
            makeBooking({
              id: 'x2',
              status: 'confirmed',
              clientName: 'Aziz',
              startsAt: at('19:00'),
              endsAt: at('20:00'),
              ownerPrice: 15_000_000,
              price: 15_500_000,
            }),
            makeBooking({
              id: 'x3',
              status: 'expired',
              startsAt: at('20:00'),
              endsAt: at('21:00'),
            }),
          ],
        },
      ],
    })
    renderApp('/owner', { session })
    const list = await screen.findByRole('list', { name: 'Jadval' })
    expect(within(list).getByText('Aziz')).toBeInTheDocument()
    expect(within(list).getByText('150 000 soʻm')).toBeInTheDocument()
    expect(within(list).getAllByText('Boʻsh')).toHaveLength(2)
  })

  it('warns before a walk-in on an hour a team is waiting on', async () => {
    stub({
      'GET /api/owner/dashboard/stadiums/s1/schedule': [
        {
          ...day,
          bookings: [],
          waitingGames: [
            {
              gameId: 'g1',
              teamName: 'Team Alpha',
              startsAt: tashkentToUtc(TODAY, '20:00'),
              endsAt: tashkentToUtc(TODAY, '21:00'),
            },
          ],
        },
      ],
    })
    renderApp('/owner', { session })
    fireEvent.click(await screen.findByText('Jamoa kutmoqda'))
    const sheet = await screen.findByRole('dialog', { name: 'Qoʻlda band qilish' })
    expect(within(sheet).getByRole('alert')).toHaveTextContent('ularning oʻyini bekor qilinadi')
  })
})

describe('Ega rejimi — Maydonim', () => {
  it('shows the status banner with the reason for a rejected stadium', async () => {
    stub()
    renderApp('/owner/stadium?stadium=s2', { session })
    expect(await screen.findByText('Rad etildi')).toBeInTheDocument()
    expect(screen.getByText('Sabab: Rasmlar yetarli emas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Ish vaqti/ })).toBeEnabled()
  })

  it('lists pricing rules in owner prices and adds one in soʻm', async () => {
    const rule: PricingRule = {
      id: 'r1',
      stadiumId: 's1',
      dayOfWeek: 4,
      startTime: '18:00:00',
      endTime: '23:00:00',
      pricePerHour: 18_000_000,
      playerPrice: 18_600_000,
      isActive: true,
    }
    const api = stub({
      'GET /api/owner/stadiums/s1/pricing': [rule],
      'POST /api/owner/stadiums/s1/pricing': rule,
    })
    renderApp('/owner/stadium/s1/prices', { session })
    expect(await screen.findByText('Juma, 18:00–23:00')).toBeInTheDocument()
    expect(screen.getByText('180 000 soʻm')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Narx qoidasi qoʻshish' }))
    const sheet = await screen.findByRole('dialog', { name: 'Narx qoidasi qoʻshish' })
    fireEvent.change(within(sheet).getByLabelText('Soatlik narx (soʻm)'), {
      target: { value: '200 000' },
    })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Qoʻshish' }))
    expect(await screen.findByText('Narx qoidasi qoʻshildi')).toBeInTheDocument()
    expect(api.calls('POST /api/owner/stadiums/s1/pricing')).toEqual([
      { dayOfWeek: 0, startTime: '18:00:00', endTime: '23:00:00', pricePerHour: 20_000_000 },
    ])
  })

  it('edits the base price in soʻm and sends tiyin', async () => {
    const api = stub({
      'GET /api/owner/stadiums/s1/pricing': [],
      'PUT /api/owner/stadiums/s1': { ...approved, pricePerHour: 16_000_000 },
    })
    renderApp('/owner/stadium/s1/prices', { session })
    fireEvent.click(await screen.findByRole('button', { name: 'Asosiy narxni oʻzgartirish' }))
    const sheet = await screen.findByRole('dialog', { name: 'Asosiy narx' })
    const field = within(sheet).getByLabelText('Soatlik narx (soʻm)')
    expect(field).toHaveValue('150000')
    fireEvent.change(field, { target: { value: '' } })
    expect(within(sheet).getByRole('button', { name: 'Saqlash' })).toBeDisabled()
    fireEvent.change(field, { target: { value: '160 000' } })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Saqlandi')).toBeInTheDocument()
    expect(api.calls('PUT /api/owner/stadiums/s1')).toEqual([{ pricePerHour: 16_000_000 }])
  })

  it('edits a pricing rule with PUT, prefilled from the rule', async () => {
    const rule: PricingRule = {
      id: 'r1',
      stadiumId: 's1',
      dayOfWeek: 4,
      startTime: '18:00:00',
      endTime: '23:00:00',
      pricePerHour: 18_000_000,
      isActive: true,
    }
    const api = stub({
      'GET /api/owner/stadiums/s1/pricing': [rule],
      'PUT /api/owner/stadiums/s1/pricing/r1': { ...rule, pricePerHour: 19_000_000 },
    })
    renderApp('/owner/stadium/s1/prices', { session })
    fireEvent.click(await screen.findByRole('button', { name: 'Juma, 18:00–23:00 — oʻzgartirish' }))
    const sheet = await screen.findByRole('dialog', { name: 'Narx qoidasini oʻzgartirish' })
    expect(within(sheet).getByLabelText('Kun')).toHaveValue('4')
    expect(within(sheet).getByLabelText('Soatlik narx (soʻm)')).toHaveValue('180000')
    fireEvent.change(within(sheet).getByLabelText('Soatlik narx (soʻm)'), {
      target: { value: '190000' },
    })
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Narx qoidasi saqlandi')).toBeInTheDocument()
    expect(api.calls('PUT /api/owner/stadiums/s1/pricing/r1')).toEqual([
      { dayOfWeek: 4, startTime: '18:00:00', endTime: '23:00:00', pricePerHour: 19_000_000 },
    ])
  })

  it('shows the totals per period from the stats', async () => {
    stub()
    renderApp('/owner/report', { session })
    expect(await screen.findByText('9')).toBeInTheDocument()
    expect(screen.getByText('1 820 000 soʻm')).toBeInTheDocument()
    expect(screen.getByText('★ 4.8 (128)')).toBeInTheDocument()
    expect(screen.getByText('64%')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Hafta' }))
    expect(screen.getByText('40')).toBeInTheDocument()
  })
})
