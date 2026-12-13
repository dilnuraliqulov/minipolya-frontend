import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../shared/api'
import { tashkentToday } from '../../shared/format'
import { stubRuntimeConfig } from '../../test/runtimeConfig'
import { nextDate } from '../stadiums/dates'
import { jsonResponse, stubApi } from '../test/api'
import { makeCard } from '../test/bookings'
import { removeFakeTelegram } from '../test/fakeTelegram'
import { renderApp } from '../test/renderApp'
import { makeDetail, makeReview, makeSlot, page } from '../test/stadiums'
import { cardPaymentsErrorHandler, PUBLIC_CONFIG_KEY, type PublicConfig } from './cardPayments'

// Leaflet needs a real layout; the map itself is checked by eye.
vi.mock('../stadiums/StadiumMap', () => ({ StadiumMap: () => <div data-testid="map" /> }))

afterEach(() => {
  vi.unstubAllGlobals()
  removeFakeTelegram()
})

const ID = '018f3a2c-0000-7000-8000-0000000000a1'
const DATE = nextDate(tashkentToday())
const CONFIG = 'GET /api/config'
const OFF = { cardPaymentsEnabled: false }
const ON = { cardPaymentsEnabled: true }
const PHONE = '+998 71 200 00 00'

const stadium = makeDetail({ id: ID, name: 'Bunyodkor Arena', phone: PHONE })
const availability = {
  stadiumId: ID,
  stadiumName: 'Bunyodkor Arena',
  date: DATE,
  slots: [
    makeSlot('20:00', {
      pricePerHour: 20_000_000,
      serviceFee: 500_000,
      totalAmount: 20_500_000,
    }),
  ],
}

function stub(config: PublicConfig | Response, overrides: Record<string, unknown> = {}) {
  return stubApi({
    [CONFIG]: config,
    [`GET /api/stadiums/${ID}`]: stadium,
    [`GET /api/stadiums/${ID}/availability`]: availability,
    [`GET /api/reviews/stadium/${ID}`]: page([makeReview()]),
    'GET /api/cards': [makeCard({ id: 'c1' })],
    ...overrides,
  } as Parameters<typeof stubApi>[0])
}

const notice = () => screen.findByTestId('card-payments-off')
const CHECKOUT = `/checkout?stadium=${ID}&date=${DATE}&start=20:00`

describe('Card payments switched off', () => {
  it('the stadium page stays browsable, with a notice instead of the booking button', async () => {
    stubRuntimeConfig({ supportUsername: 'minipolya_help' })
    stub(OFF)
    renderApp(`/stadiums/${ID}?date=${DATE}`)
    const box = within(await notice())
    expect(box.getByText('Onlayn bron qilish tez orada ishga tushadi')).toBeInTheDocument()
    expect(
      box.getByText(
        'Hozircha maydon bilan bevosita yoki qoʻllab-quvvatlash xizmati orqali bogʻlaning.',
      ),
    ).toBeInTheDocument()
    expect(box.getByRole('link', { name: PHONE })).toHaveAttribute('href', 'tel:+998712000000')
    expect(box.getByRole('button', { name: '@minipolya_help' })).toBeInTheDocument()
    // Browsing as before: the name, the price and the hours are all there.
    expect(screen.getByRole('heading', { name: 'Bunyodkor Arena' })).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('radio', { name: /^20:00–21:00/ }))
    expect(screen.queryByRole('button', { name: /band qilish/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Vaqtni tanlang' })).not.toBeInTheDocument()
  })

  it('the checkout shows no card and no pay button, only the notice', async () => {
    stub(OFF)
    renderApp(CHECKOUT)
    expect(await notice()).toBeInTheDocument()
    expect(screen.getByText('Bunyodkor Arena')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /toʻlab, bron qilish$/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Toʻlov kartasi' })).not.toBeInTheDocument()
  })

  it('Kartalarim offers no "Karta qoʻshish"', async () => {
    stub(OFF)
    renderApp('/profile/cards')
    expect(await notice()).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Karta qoʻshish' })).not.toBeInTheDocument()
  })

  it('is picked up again when the player comes back to the app', async () => {
    let config = ON
    stub(OFF, { [CONFIG]: () => config })
    renderApp(`/stadiums/${ID}?date=${DATE}`)
    expect(await screen.findByRole('button', { name: 'Vaqtni tanlang' })).toBeInTheDocument()
    config = OFF
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(await notice()).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Vaqtni tanlang' })).not.toBeInTheDocument()
  })
})

describe('Card payments switched on', () => {
  it('the stadium page and the checkout work as before', async () => {
    stub(ON)
    renderApp(`/stadiums/${ID}?date=${DATE}`)
    expect(await screen.findByRole('button', { name: 'Vaqtni tanlang' })).toBeInTheDocument()
    expect(screen.queryByTestId('card-payments-off')).not.toBeInTheDocument()
  })

  it('the checkout has its card and pay button', async () => {
    stub(ON)
    renderApp(CHECKOUT)
    expect(await screen.findByRole('button', { name: /toʻlab, bron qilish$/ })).toBeInTheDocument()
    expect(screen.queryByTestId('card-payments-off')).not.toBeInTheDocument()
  })

  it('a config that cannot be read leaves the flows as they are', async () => {
    stub(jsonResponse(500, null, 'boom'))
    renderApp(CHECKOUT)
    expect(await screen.findByRole('button', { name: /toʻlab, bron qilish$/ })).toBeInTheDocument()
  })
})

describe('The two 409s', () => {
  it('CARD_PAYMENTS_DISABLED: the switch went off meanwhile — said plainly, not "slot taken"', async () => {
    stub(ON, {
      'POST /api/bookings': jsonResponse(
        409,
        null,
        'Karta orqali toʻlov hozircha oʻchirilgan. Keyinroq urinib koʻring',
        'CARD_PAYMENTS_DISABLED',
      ),
    })
    renderApp(CHECKOUT)
    fireEvent.click(await screen.findByRole('button', { name: /toʻlab, bron qilish$/ }))
    expect(
      await screen.findByText(
        'Karta orqali toʻlov hozircha oʻchirilgan. Pul yechilmadi — keyinroq urinib koʻring.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('Bu vaqt band boʻlib qoldi')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Boshqa vaqt tanlash' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
  })

  it('OWNER_NOT_READY: this pitch cannot take card payments yet', async () => {
    stub(ON, {
      'POST /api/bookings': jsonResponse(
        409,
        null,
        'Bu maydon hozircha karta orqali toʻlov qabul qila olmaydi. Keyinroq urinib koʻring',
        'OWNER_NOT_READY',
      ),
    })
    renderApp(CHECKOUT)
    fireEvent.click(await screen.findByRole('button', { name: /toʻlab, bron qilish$/ }))
    const alert = await screen.findByText(
      'Bu maydon hozircha karta orqali toʻlov qabul qila olmaydi. Pul yechilmadi — keyinroq urinib koʻring.',
    )
    expect(alert.closest('[data-tone]')).toHaveAttribute('data-tone', 'warning')
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
  })

  it('a CARD_PAYMENTS_DISABLED answer anywhere turns every card flow off at once', async () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData<PublicConfig>(PUBLIC_CONFIG_KEY, ON)
    const onError = cardPaymentsErrorHandler(queryClient)
    onError(new ApiError('Not found', 404))
    expect(queryClient.getQueryData(PUBLIC_CONFIG_KEY)).toEqual(ON)
    onError(new ApiError('…', 409, 'OWNER_NOT_READY'))
    expect(queryClient.getQueryData(PUBLIC_CONFIG_KEY)).toEqual(ON)
    onError(new ApiError('…', 409, 'CARD_PAYMENTS_DISABLED'))
    await waitFor(() => expect(queryClient.getQueryData(PUBLIC_CONFIG_KEY)).toEqual(OFF))
  })
})
