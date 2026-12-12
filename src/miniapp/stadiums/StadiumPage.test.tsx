import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi } from '../test/api'
import { installFakeTelegram, removeFakeTelegram } from '../test/fakeTelegram'
import { renderApp } from '../test/renderApp'
import { markAvailable } from '../test/missing'
import { STADIUM_FIELD_SIZE, STADIUM_NEAREST_METRO } from '../api/stadiums'
import { makeDetail, makeReview, page } from '../test/stadiums'
import { nextDate } from './dates'
import { tashkentToday } from '../../shared/format'

// Leaflet needs a real layout; the map itself is checked by eye.
vi.mock('./StadiumMap', () => ({ StadiumMap: () => <div data-testid="map" /> }))

afterEach(() => {
  vi.unstubAllGlobals()
  removeFakeTelegram()
})

const ID = '018f3a2c-0000-7000-8000-0000000000a1'
const DETAIL = `GET /api/stadiums/${ID}`
const REVIEWS = `GET /api/reviews/stadium/${ID}`
const AVAILABILITY = `GET /api/stadiums/${ID}/availability`

function stub(overrides: Record<string, unknown> = {}) {
  return stubApi({
    [DETAIL]: makeDetail(),
    [REVIEWS]: page([makeReview()]),
    [AVAILABILITY]: {
      stadiumId: ID,
      stadiumName: 'Bunyodkor Arena',
      date: '2026-11-01',
      slots: [],
    },
    ...overrides,
  })
}

describe('Maydon — the stadium page', () => {
  it('shows the photos, info, amenities the API reports, the map and the cancellation rule', async () => {
    stub()
    renderApp(`/stadiums/${ID}`)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Maydon' })).toBeInTheDocument()
    // Under the name, and again in the location card.
    expect(screen.getAllByText('Chilonzor tumani')).toHaveLength(2)
    expect(screen.getByText('7×7')).toBeInTheDocument()
    expect(screen.getByText('Sunʼiy gazon')).toBeInTheDocument()
    expect(screen.getByText('1/2')).toBeInTheDocument()

    const amenities = screen.getByRole('list', { name: 'Qulayliklar' })
    expect(
      within(amenities)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Avtoturargoh', 'Kiyinish xonasi', 'Hojatxona', 'Yoritish (kechki oʻyin)'])
    // On the stadium page the map is shown at once, with no preview to tap.
    expect(await screen.findByTestId('map')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Xaritani koʻrsatish' })).toBeNull()
    expect(screen.getByText('Bunyodkor koʻchasi 12')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Oʻyin boshlanishiga 24 soat qolguncha bekor qilsangiz, toʻlangan pul toʻliq qaytariladi.',
      ),
    ).toBeInTheDocument()
  })

  it('shows the mark instead of a photo that fails to load', async () => {
    stub()
    renderApp(`/stadiums/${ID}`)
    await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' })
    const first = document.querySelector('img[loading="eager"]')
    expect(first).not.toBeNull()
    fireEvent.error(first as Element)
    expect(document.querySelector('img[loading="eager"]')).toBeNull()
    expect(screen.getAllByRole('img').length).toBeGreaterThan(0)
  })

  it('states the rule with the hours this stadium sets', async () => {
    stub({ [DETAIL]: makeDetail({ cancellationPolicy: { cancellationHours: 6 } }) })
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByText(/boshlanishiga 6 soat qolguncha/)).toBeInTheDocument()
  })

  describe('Yoʻnalish olish', () => {
    const YANDEX = 'https://yandex.uz/maps/?rtext=~41.28,69.2&rtt=auto'
    const GOOGLE = 'https://www.google.com/maps/dir/?api=1&destination=41.28,69.2'
    const YANDEX_GO =
      'https://3.redirect.appmetrica.yandex.com/route?end-lat=41.28&end-lon=69.2&appmetrica_tracking_id=1178268795219780156&lang=uz'

    it('one button opens the sheet: Yandex Maps, Google Maps, Yandex Go and Bekor qilish', async () => {
      const { webApp } = installFakeTelegram()
      stub()
      renderApp(`/stadiums/${ID}`)
      fireEvent.click(await screen.findByRole('button', { name: 'Yoʻnalish olish' }))
      const sheet = screen.getByRole('dialog', { name: 'Yoʻnalish olish' })
      expect(within(sheet).getByText('Bunyodkor koʻchasi 12')).toBeInTheDocument()
      expect(
        within(sheet)
          .getAllByRole('button')
          .map((b) => b.textContent),
      ).toEqual(['Yandex Maps', 'Google Maps', 'Yandex GoMaydongacha taksi', 'Bekor qilish'])
      // Bekor qilish closes it and opens nothing.
      fireEvent.click(within(sheet).getByRole('button', { name: 'Bekor qilish' }))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(webApp.openLink).not.toHaveBeenCalled()
      // No second row of links under the map any more.
      expect(screen.queryByRole('button', { name: 'Yandex Maps' })).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'Yoʻnalish olish' }))
      fireEvent.click(
        within(screen.getByRole('dialog')).getByRole('button', { name: 'Yandex Maps' }),
      )
      expect(webApp.openLink).toHaveBeenCalledWith(YANDEX)
      // Choosing closes the sheet.
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(screen.queryByRole('button', { name: /Xaritada ochish/ })).toBeNull()
    })

    it('a tap on the map opens the same sheet; the map’s own links do not', async () => {
      const { webApp } = installFakeTelegram()
      stub()
      renderApp(`/stadiums/${ID}`)
      const map = await screen.findByTestId('map')
      fireEvent.click(map)
      const sheet = screen.getByRole('dialog', { name: 'Yoʻnalish olish' })
      fireEvent.click(within(sheet).getByRole('button', { name: /Yandex Go/ }))
      expect(webApp.openLink).toHaveBeenCalledWith(YANDEX_GO)

      // The attribution (OpenStreetMap here, Yandex's logo and buttons with a key) keeps
      // doing its own thing.
      const attribution = document.createElement('a')
      attribution.href = 'https://www.openstreetmap.org/copyright'
      attribution.addEventListener('click', (event) => event.preventDefault()) // jsdom cannot navigate
      map.appendChild(attribution)
      fireEvent.click(attribution)
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('remembers the choice: the button opens it at once, “oʻzgartirish” opens the sheet', async () => {
      const { webApp } = installFakeTelegram()
      stub()
      renderApp(`/stadiums/${ID}`)
      fireEvent.click(await screen.findByRole('button', { name: 'Yoʻnalish olish' }))
      fireEvent.click(
        within(screen.getByRole('dialog')).getByRole('button', { name: 'Google Maps' }),
      )
      expect(webApp.openLink).toHaveBeenLastCalledWith(GOOGLE)
      expect(localStorage.getItem('minipolya-miniapp-directions')).toBe('google')

      expect(screen.queryByRole('button', { name: 'Yoʻnalish olish' })).toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Google Maps orqali' }))
      expect(webApp.openLink).toHaveBeenCalledTimes(2)
      expect(webApp.openLink).toHaveBeenLastCalledWith(GOOGLE)
      expect(screen.queryByRole('dialog')).toBeNull()

      const change = screen.getByRole('button', { name: 'Yoʻnalish ilovasini oʻzgartirish' })
      expect(change).toHaveTextContent('oʻzgartirish')
      fireEvent.click(change)
      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Yandex Go/ }))
      expect(webApp.openLink).toHaveBeenLastCalledWith(YANDEX_GO)
      expect(screen.getByRole('button', { name: 'Yandex Go orqali' })).toBeInTheDocument()
    })

    it('reads the remembered choice on the next visit, and ignores a value it does not know', async () => {
      const { webApp } = installFakeTelegram()
      localStorage.setItem('minipolya-miniapp-directions', 'yandex')
      stub()
      const { unmount } = renderApp(`/stadiums/${ID}`)
      fireEvent.click(await screen.findByRole('button', { name: 'Yandex Maps orqali' }))
      expect(webApp.openLink).toHaveBeenCalledWith(YANDEX)
      unmount()

      localStorage.setItem('minipolya-miniapp-directions', 'waze')
      renderApp(`/stadiums/${ID}`)
      expect(await screen.findByRole('button', { name: 'Yoʻnalish olish' })).toBeInTheDocument()
    })

    it('still works when storage is blocked: the sheet just opens each time', async () => {
      const { webApp } = installFakeTelegram()
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('blocked')
      })
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('blocked')
      })
      try {
        stub()
        renderApp(`/stadiums/${ID}`)
        fireEvent.click(await screen.findByRole('button', { name: 'Yoʻnalish olish' }))
        fireEvent.click(
          within(screen.getByRole('dialog')).getByRole('button', { name: 'Yandex Maps' }),
        )
        expect(webApp.openLink).toHaveBeenCalledWith(YANDEX)
        expect(screen.getByRole('button', { name: 'Yoʻnalish olish' })).toBeInTheDocument()
      } finally {
        vi.restoreAllMocks()
      }
    })
  })

  it('opens the maps in a new tab outside Telegram', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    stub()
    renderApp(`/stadiums/${ID}`)
    fireEvent.click(await screen.findByRole('button', { name: 'Yoʻnalish olish' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Google Maps' }))
    expect(open).toHaveBeenCalledWith(
      'https://www.google.com/maps/dir/?api=1&destination=41.28,69.2',
      '_blank',
      'noopener',
    )
  })

  it('shows the landmark, and searches the address when there is no pin', async () => {
    const { webApp } = installFakeTelegram()
    stub({
      [DETAIL]: makeDetail({
        latitude: undefined,
        longitude: undefined,
        landmark: 'Novza metro bekati yonida',
      }),
    })
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByText('Novza metro bekati yonida')).toBeInTheDocument()
    expect(screen.getByText('Moʻljal:')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Yoʻnalish olish' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Xaritani koʻrsatish' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Xaritada ochish/ }))
    expect(webApp.openLink).toHaveBeenCalledWith(
      expect.stringContaining('https://www.openstreetmap.org/search?query='),
    )
  })

  it('hides the pitch size and the nearest metro until the backend sends them (R46, R47)', async () => {
    stub({
      [DETAIL]: makeDetail({
        lengthMeters: 40,
        widthMeters: 20,
        nearestMetro: { name: 'Novza', distanceMeters: 1400 },
      }),
    })
    renderApp(`/stadiums/${ID}`)
    await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' })
    expect(screen.queryByText('Maydon oʻlchami')).toBeNull()
    expect(screen.queryByText(/Novza/)).toBeNull()
  })

  it('shows the pitch size and the nearest metro once they ship', async () => {
    markAvailable(STADIUM_FIELD_SIZE)
    markAvailable(STADIUM_NEAREST_METRO)
    stub({
      [DETAIL]: makeDetail({
        lengthMeters: 40,
        widthMeters: 20,
        nearestMetro: { name: 'Novza', distanceMeters: 1400 },
      }),
    })
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByText('Maydon oʻlchami')).toBeInTheDocument()
    expect(screen.getByText('40 × 20 m')).toBeInTheDocument()
    expect(screen.getByText('Novza · 1.4 km')).toBeInTheDocument()
  })

  it('"Vaqtni tanlang" in the bar scrolls to the date and time', async () => {
    const scroll = vi.fn()
    // jsdom has no scrollIntoView: lend one for this test only.
    Element.prototype.scrollIntoView = scroll
    try {
      stub()
      renderApp(`/stadiums/${ID}`)
      fireEvent.click(await screen.findByRole('button', { name: 'Vaqtni tanlang' }))
      expect(scroll).toHaveBeenLastCalledWith({ behavior: 'smooth', block: 'start' })
      expect(scroll.mock.contexts.at(-1)).toHaveAttribute('id', 'stadium-date-time')
    } finally {
      delete (Element.prototype as Partial<Element>).scrollIntoView
    }
  })

  it('shows the average rating and the review count from the detail', async () => {
    stub({ [DETAIL]: makeDetail({ averageRating: 4.75, reviewCount: 12 }) })
    renderApp(`/stadiums/${ID}`)
    await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' })
    expect(screen.getByText('4.8')).toBeInTheDocument()
    expect(screen.getByText('(12 ta sharh)')).toBeInTheDocument()
  })

  it('lists surface, format and covered/open under "Maydon haqida"', async () => {
    stub({ [DETAIL]: makeDetail() })
    renderApp(`/stadiums/${ID}`)
    const about = await screen.findByRole('region', { name: 'Maydon haqida' })
    expect(within(about).getByText('Qoplama').nextSibling).toHaveTextContent('Sunʼiy gazon')
    expect(within(about).getByText('Format').nextSibling).toHaveTextContent('7×7')
    expect(within(about).getByText('Yopiq / Ochiq').nextSibling).toHaveTextContent('Ochiq maydon')
  })

  it('hides the average when the stadium has no reviews', async () => {
    stub({
      [DETAIL]: makeDetail({ averageRating: undefined, reviewCount: 0 }),
      [REVIEWS]: page([]),
    })
    renderApp(`/stadiums/${ID}`)
    await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' })
    expect(screen.queryByText('(0)')).not.toBeInTheDocument()
  })

  it('shows the latest reviews with the count', async () => {
    stub({
      [REVIEWS]: page([makeReview(), makeReview({ id: 'r2', userName: 'Dilshod K.', rating: 4 })], {
        totalPages: 2,
      }),
    })
    renderApp(`/stadiums/${ID}`)
    const reviews = await screen.findByRole('region', { name: 'Sharhlar' })
    expect(await within(reviews).findByText('Jasur A.')).toBeInTheDocument()
    expect(within(reviews).getByText('Dilshod K.')).toBeInTheDocument()
    expect(within(reviews).getAllByText('12-oktabr, 2026')).toHaveLength(2)
    expect(within(reviews).getByText('2 ta sharh')).toBeInTheDocument()
    expect(within(reviews).getByRole('link', { name: /Barcha sharhlar/ })).toHaveAttribute(
      'href',
      `/stadiums/${ID}/reviews`,
    )
  })

  it('says when there are no reviews yet', async () => {
    stub({ [REVIEWS]: page([]) })
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByText('Hali sharhlar yoʻq')).toBeInTheDocument()
  })

  it('toggles the favourite with POST /api/favorites/{id}/toggle', async () => {
    const api = stub({ [`POST /api/favorites/${ID}/toggle`]: { favorited: true } })
    renderApp(`/stadiums/${ID}`)
    const heart = await screen.findByRole('button', { name: 'Sevimlilarga qoʻshish' })
    expect(heart).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(heart)
    expect(
      await screen.findByRole('button', { name: 'Sevimlilardan olib tashlash' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(api.calls(`POST /api/favorites/${ID}/toggle`)).toHaveLength(1)
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stub({
      [DETAIL]: () => (fail ? jsonResponse(500, null, 'Internal server error') : makeDetail()),
    })
    renderApp(`/stadiums/${ID}`)
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' }),
    ).toBeInTheDocument()
  })

  it('says the stadium was not found on a 404', async () => {
    stub({ [DETAIL]: jsonResponse(404, null, 'Stadium not found') })
    renderApp(`/stadiums/${ID}`)
    expect(await screen.findByRole('heading', { name: 'Maydon topilmadi' })).toBeInTheDocument()
  })
})

describe('Maydon — the date from Bosh sahifa', () => {
  const today = tashkentToday()

  it('starts on ?date= inside the window', async () => {
    const tomorrow = nextDate(today)
    const api = stub()
    renderApp(`/stadiums/${ID}?date=${tomorrow}`)
    expect(await screen.findByRole('radio', { name: /Ertaga/ })).toBeChecked()
    await vi.waitFor(() => expect(api.queries(AVAILABILITY)).toContainEqual({ date: tomorrow }))
  })

  it.each([
    ['garbage', 'garbage'],
    ['today+40', bookingDatesFrom(today, 40)],
    ['yesterday', bookingDatesFrom(today, -1)],
  ])('falls back to today for ?date=%s', async (_, param) => {
    const api = stub()
    renderApp(`/stadiums/${ID}?date=${param}`)
    expect(await screen.findByRole('radio', { name: /Bugun/ })).toBeChecked()
    await vi.waitFor(() => expect(api.queries(AVAILABILITY)).toContainEqual({ date: today }))
  })
})

/** `iso` moved by `days` calendar days (test-only helper). */
function bookingDatesFrom(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

describe('Sharhlar — all reviews', () => {
  it('lists the reviews and loads more', async () => {
    const api = stubApi({
      [REVIEWS]: () =>
        api.queries(REVIEWS).length === 1
          ? page([makeReview()], { totalPages: 2 })
          : page([makeReview({ id: 'r2', userName: 'Dilshod K.' })], { page: 1, totalPages: 2 }),
    })
    renderApp(`/stadiums/${ID}/reviews`)
    expect(await screen.findByText('Jasur A.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Yana koʻrsatish' }))
    expect(await screen.findByText('Dilshod K.')).toBeInTheDocument()
  })

  it('has an empty state', async () => {
    stubApi({ [REVIEWS]: page([]) })
    renderApp(`/stadiums/${ID}/reviews`)
    expect(await screen.findByRole('heading', { name: 'Hali sharhlar yoʻq' })).toBeInTheDocument()
  })
})
