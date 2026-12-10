import { QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureApiClient, createMemoryTokenStore, createQueryClient } from '../../shared/api'
import type { Booking } from '../api/bookings'
import { isCashChosen } from '../bookings/cashChoice'
import { SessionProvider } from '../auth/SessionProvider'
import { ToastProvider } from '../components/ToastProvider'
import '../i18n'
import { routes } from '../routes'
import { jsonResponse, stubApi } from '../test/api'
import { makeBooking, makeCard } from '../test/bookings'
import { installFakeTelegram, removeFakeTelegram } from '../test/fakeTelegram'
import { makeDetail } from '../test/stadiums'
import { readySession } from '../test/renderApp'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  removeFakeTelegram()
})

const STADIUM_ID = '018f3a2c-0000-7000-8000-0000000000a1'

function renderDone(booking?: Booking, extra: Parameters<typeof stubApi>[0] = {}) {
  stubApi({
    'GET /api/bookings': { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 },
    // The live booking: the same as the checkout's unless a test says otherwise.
    ...(booking ? { [`GET /api/bookings/${booking.id}`]: booking } : {}),
    [`GET /api/stadiums/${STADIUM_ID}`]: makeDetail({
      id: STADIUM_ID,
      address: 'Bunyodkor shoh koʻchasi 1',
      latitude: 41.28,
      longitude: 69.2,
      phone: '+998901234567',
    }),
    ...extra,
  })
  configureApiClient({ tokenStore: createMemoryTokenStore() })
  const router = createMemoryRouter(routes, {
    initialEntries: [{ pathname: '/checkout/done', state: booking ? { booking } : null }],
  })
  // The app's own client, with its staleness: a page reached from here must not open on a
  // booking this screen cached before paying or cancelling.
  render(
    <QueryClientProvider client={createQueryClient()}>
      <SessionProvider session={readySession()}>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </SessionProvider>
    </QueryClientProvider>,
  )
  return router
}

describe('Band qilindi', () => {
  it('shows what was paid and the cancellation deadline from the booking', async () => {
    renderDone(
      makeBooking({
        paidAmount: 15_500_000,
        remainingAmount: 0,
        cancellationDeadline: '2099-11-05T15:00:00Z',
      }),
    )
    expect(
      await screen.findByRole('heading', { name: 'Broningiz tasdiqlandi!' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Bunyodkor Arena')).toBeInTheDocument()
    expect(screen.getByText('Sana').nextSibling).toHaveTextContent('Juma, 6-noyabr')
    expect(screen.getByText('Vaqt').nextSibling).toHaveTextContent(/^20:00⁠–⁠21:00$/)
    expect(screen.getByText('Umumiy summa').nextSibling).toHaveTextContent(/^155\s000 soʻm$/)
    expect(screen.getByText('Toʻlangan').nextSibling).toHaveTextContent(/^155\s000 soʻm$/)
    expect(screen.queryByText('Qolgan toʻlov')).not.toBeInTheDocument()
    expect(screen.getByText('Toʻliq toʻlangan')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Toʻlov holati' })).toHaveAttribute(
      'aria-valuenow',
      '15500000',
    )
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(
      screen.getByText('Bekor qilish muddati: 5-noyabr, 2099, 20:00 gacha'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bronlarimni koʻrish' })).toHaveAttribute(
      'href',
      '/games',
    )
    expect(screen.getByRole('link', { name: 'Bosh sahifa' })).toHaveAttribute('href', '/')
  })

  it('says nothing comes back, not a past deadline, when booked inside the window', async () => {
    renderDone(
      makeBooking({
        paidAmount: 5_500_000,
        remainingAmount: 10_000_000,
        refundIfCancelledNow: 0,
        cancellationDeadline: new Date(Date.now() - 24 * 60 * 60_000).toISOString(),
      }),
    )
    // No orange block on the page: the terms sit behind a quiet grey link.
    await screen.findByRole('heading', { name: 'Broningiz tasdiqlandi!' })
    expect(
      screen.queryByText('Hozir bekor qilsangiz, toʻlov qaytarilmaydi'),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/Bekor qilish muddati/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Bekor qilish shartlari' }))
    const sheet = screen.getByRole('dialog', { name: 'Bekor qilish shartlari' })
    expect(
      within(sheet).getByText('Hozir bekor qilsangiz, toʻlov qaytarilmaydi'),
    ).toBeInTheDocument()
    expect(within(sheet).getByText(/24 soat oldingacha bekor qilsangiz/)).toBeInTheDocument()
  })

  it('offers the route to the pitch in Yandex or Google Maps', async () => {
    const telegram = installFakeTelegram()
    renderDone(makeBooking())
    const directions = await screen.findByRole('button', { name: 'Yoʻnalish' })
    await vi.waitFor(() => expect(directions).toBeEnabled())
    fireEvent.click(directions)
    fireEvent.click(screen.getByRole('button', { name: 'Yandex Maps' }))
    expect(telegram.webApp.openLink).toHaveBeenCalledWith(
      'https://yandex.uz/maps/?rtext=~41.28,69.2&rtt=auto',
    )
  })

  it('invites friends through Telegram’s share screen with a link to the stadium', async () => {
    vi.stubEnv('VITE_TELEGRAM_BOT_USERNAME', 'minipolya_bot')
    vi.stubEnv('VITE_TELEGRAM_APP_NAME', 'app')
    const telegram = installFakeTelegram()
    renderDone(makeBooking())
    fireEvent.click(await screen.findByRole('button', { name: 'Doʻstlarni taklif qilish' }))
    const shared = new URL(vi.mocked(telegram.webApp.openTelegramLink).mock.calls[0]?.[0] ?? '')
    expect(shared.origin + shared.pathname).toBe('https://t.me/share/url')
    expect(shared.searchParams.get('url')).toBe(
      `https://t.me/minipolya_bot/app?startapp=stadium_${STADIUM_ID}`,
    )
    expect(shared.searchParams.get('text')).toMatch(/^Futbol: Bunyodkor Arena, /)
  })

  it('promises the reminder only when the backend will send it', async () => {
    renderDone(makeBooking({ startsAt: new Date(Date.now() + 5 * 60 * 60_000).toISOString() }))
    expect(
      await screen.findByText('Oʻyindan 2 soat oldin Telegramʼda eslatamiz'),
    ).toBeInTheDocument()
  })

  it('does not promise a reminder for a game starting within the reminder window', async () => {
    renderDone(makeBooking({ startsAt: new Date(Date.now() + 60 * 60_000).toISOString() }))
    await screen.findByRole('heading', { name: 'Broningiz tasdiqlandi!' })
    expect(screen.queryByText(/eslatamiz/)).not.toBeInTheDocument()
  })

  it('shows the remainder when part is still due', async () => {
    renderDone(
      makeBooking({
        paymentStatus: 'partially_paid',
        paidAmount: 5_500_000,
        remainingAmount: 10_000_000,
      }),
    )
    expect((await screen.findByText('Toʻlangan')).nextSibling).toHaveTextContent(/^55\s000 soʻm$/)
    expect(screen.getByText('Qolgan toʻlov').nextSibling).toHaveTextContent(/^100\s000 soʻm$/)
    expect(screen.getByText('Depozit toʻlangan')).toBeInTheDocument()
    expect(screen.getByText(/^55\s000 \/ 155\s000 soʻm$/)).toBeInTheDocument()
    // Paying in the app is offered first.
    expect(screen.getByRole('radio', { name: /Ilova orqali toʻlash/ })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Qolganini hozir toʻlash' })).toBeEnabled()
  })

  it('folds a cash choice into "Toʻlov usuli · Kutilmoqda" without asking the server', async () => {
    renderDone(
      makeBooking({
        paymentStatus: 'partially_paid',
        paidAmount: 5_500_000,
        remainingAmount: 10_000_000,
      }),
    )
    fireEvent.click(await screen.findByRole('radio', { name: /Stadionda naqd toʻlash/ }))
    expect(
      screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' }),
    ).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Naqd toʻlayman' }))
    expect(screen.getByText('Toʻlov usuli')).toBeInTheDocument()
    expect(screen.getByText('Kutilmoqda')).toBeInTheDocument()
    expect(
      screen.getByText(/^Oʻyin kuni stadion egasiga 100\s000 soʻm toʻlaysiz$/),
    ).toBeInTheDocument()
    // Remembered on this device, so the booking's own page does not ask again.
    expect(isCashChosen(makeBooking().id)).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Oʻzgartirish' }))
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
    expect(isCashChosen(makeBooking().id)).toBe(false)
  })

  it('calls the stadium and opens cancelling from the list', async () => {
    renderDone(makeBooking())
    await vi.waitFor(() =>
      expect(screen.getByRole('link', { name: 'Stadion bilan bogʻlanish' })).toHaveAttribute(
        'href',
        expect.stringMatching(/^tel:/),
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Bronni bekor qilish' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('shows the pitch’s cover photo when the booking has one', async () => {
    renderDone(
      makeBooking({ stadiumCoverPhotoUrl: '/api/uploads/cover.jpg', stadiumDistrict: 'Mirobod' }),
    )
    await screen.findByRole('heading', { name: 'Broningiz tasdiqlandi!' })
    expect(document.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('/api/uploads/cover.jpg'),
    )
    expect(screen.getByText('Mirobod tumani')).toBeInTheDocument()
  })

  it('replaces the checkout’s figures with the live booking once it loads', async () => {
    const partial = makeBooking({
      paymentStatus: 'partially_paid',
      paidAmount: 5_500_000,
      remainingAmount: 10_000_000,
    })
    renderDone(partial, {
      [`GET /api/bookings/${partial.id}`]: {
        ...partial,
        paymentStatus: 'paid',
        paidAmount: 15_500_000,
        remainingAmount: 0,
      },
    })
    await vi.waitFor(() => expect(screen.queryByText('Qolgan toʻlov')).toBeNull())
    expect(screen.queryByRole('button', { name: 'Qolganini hozir toʻlash' })).toBeNull()
  })

  it('sends an unclear remainder payment to the booking’s page instead of offering it again', async () => {
    const partial = makeBooking({
      paymentStatus: 'partially_paid',
      paidAmount: 5_500_000,
      remainingAmount: 10_000_000,
    })
    const router = renderDone(partial, {
      'GET /api/cards': [makeCard({ id: 'c1' })],
      [`POST /api/bookings/${partial.id}/pay-remainder`]: () =>
        jsonResponse(500, null, 'Internal server error'),
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Qolganini hozir toʻlash' }))
    const sheet = await screen.findByRole('dialog', { name: 'Qolganini toʻlash' })
    fireEvent.click(await within(sheet).findByRole('button', { name: /Toʻlash · / }))
    expect(await within(sheet).findByRole('alert', {}, { timeout: 5000 })).toHaveTextContent(
      /qayta urinmang/,
    )
    // No second charge from the sheet: only "Ortga".
    expect(within(sheet).queryByRole('button', { name: /Toʻlash · / })).toBeNull()
    fireEvent.click(within(sheet).getByRole('button', { name: 'Ortga' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/bookings/${partial.id}`), {
      timeout: 5000,
    })
  })

  it('opens the booking’s page on the paid booking after paying the rest here', async () => {
    const partial = makeBooking({
      paymentStatus: 'partially_paid',
      paidAmount: 5_500_000,
      remainingAmount: 10_000_000,
    })
    const paid: Booking = {
      ...partial,
      paymentStatus: 'paid',
      paidAmount: 15_500_000,
      remainingAmount: 0,
    }
    let live: Booking = partial
    const router = renderDone(partial, {
      [`GET /api/bookings/${partial.id}`]: () => live,
      'GET /api/cards': [makeCard({ id: 'c1' })],
      'GET /api/payments/my': { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 },
      [`POST /api/bookings/${partial.id}/pay-remainder`]: () => {
        live = paid
        return paid
      },
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Qolganini hozir toʻlash' }))
    const sheet = await screen.findByRole('dialog', { name: 'Qolganini toʻlash' })
    fireEvent.click(await within(sheet).findByRole('button', { name: /Toʻlash · / }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/bookings/${partial.id}`))
    await vi.waitFor(() => expect(screen.queryByText(/Qolgan/)).toBeNull())
    expect(screen.queryByRole('button', { name: /toʻlash/i })).toBeNull()
  })

  it('opens the booking’s page on the cancelled booking after cancelling here', async () => {
    const booking = makeBooking({ cancellationDeadline: '2099-11-05T15:00:00Z' })
    let live: Booking = booking
    const router = renderDone(booking, {
      [`GET /api/bookings/${booking.id}`]: () => live,
      [`POST /api/bookings/${booking.id}/cancel`]: () => {
        live = { ...booking, status: 'cancelled_by_user' }
        return live
      },
    })
    fireEvent.click(await screen.findByRole('button', { name: /Bronni bekor qilish/ }))
    const sheet = await screen.findByRole('dialog')
    fireEvent.click(within(sheet).getByRole('button', { name: /bekor qilish/i }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/bookings/${booking.id}`))
    await vi.waitFor(() =>
      expect(screen.queryByRole('button', { name: /Bronni bekor qilish/ })).toBeNull(),
    )
  })

  it('offers no calendar entry', async () => {
    renderDone(makeBooking({ startsAt: '2027-01-08T15:00:00Z', endsAt: '2027-01-08T16:00:00Z' }))
    await screen.findByRole('heading', { name: 'Broningiz tasdiqlandi!' })
    expect(screen.queryByRole('button', { name: /kalendar/i })).toBeNull()
  })

  it('goes to Oʻyinlarim when opened without a booking', async () => {
    const router = renderDone()
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/games'))
  })
})
