import { onlineManager } from '@tanstack/react-query'
import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi } from '../test/api'
import { renderApp } from '../test/renderApp'
import { makeSlot, makeStadium, page } from '../test/stadiums'
import { dayTitle, nextDate } from './dates'
import { tashkentToday } from '../../shared/format'

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const LIST = 'GET /api/stadiums'
const BANNER = 'Tasdiqlangan maydonlar'

describe('Bosh sahifa — free hours for the chosen date (E)', () => {
  it('asks for the date in the strip and shows that day on the card', async () => {
    const api = stubApi({ [LIST]: page([makeStadium({ freeSlotsCount: 5 })]) })
    renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    expect(within(card).getByText('5 ta boʻsh vaqt')).toBeInTheDocument()
    expect(within(card).getByText('Bugun boʻsh vaqtlar')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: /Ertaga/ }))
    await vi.waitFor(() =>
      expect(api.queries(LIST).map((q) => q.date)).toContain(nextDate(tashkentToday())),
    )
    expect(await screen.findByText('Ertaga boʻsh vaqtlar')).toBeInTheDocument()
  })

  it('a free hour on the card opens the stadium with that hour asked for', async () => {
    const today = tashkentToday()
    stubApi({
      [LIST]: page([makeStadium({ freeSlotsCount: 2 })]),
      [`GET /api/stadiums/${makeStadium().id}/availability`]: {
        stadiumId: makeStadium().id,
        stadiumName: 'Bunyodkor Arena',
        date: today,
        slots: [makeSlot('20:00'), makeSlot('21:00')],
      },
    })
    const { router } = renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    fireEvent.click(await within(card).findByRole('button', { name: '21:00 ga band qilish' }))
    expect(router.state.location.pathname).toBe('/stadiums/' + makeStadium().id)
    expect(router.state.location.search).toBe(`?date=${today}&start=21:00`)
  })

  it('says so when the day is full, and the card still opens', async () => {
    stubApi({ [LIST]: page([makeStadium({ freeSlotsCount: 0 })]) })
    const { router } = renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    fireEvent.click(within(card).getByText('Bu kunga boʻsh vaqt yoʻq'))
    expect(router.state.location.pathname).toBe('/stadiums/' + makeStadium().id)
  })

  it('the calendar button picks a date for the strip and the list', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    fireEvent.click(screen.getByRole('button', { name: 'Boshqa sana' }))
    const sheet = await screen.findByRole('dialog', { name: 'Sanani tanlang' })
    const tomorrow = nextDate(tashkentToday())
    fireEvent.click(within(sheet).getByRole('button', { name: dayTitle(tomorrow) }))
    await vi.waitFor(() => expect(api.queries(LIST).map((q) => q.date)).toContain(tomorrow))
    expect(screen.getByRole('radio', { name: /Ertaga/ })).toBeChecked()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Bosh sahifa — the stadium list', () => {
  it('loads the first page and shows each card with ONE price per hour', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')

    expect(screen.getByRole('status', { name: 'Yuklanmoqda' })).toBeInTheDocument()
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    expect(within(card).getByText('4.8')).toBeInTheDocument()
    expect(within(card).getByText('Chilonzor')).toBeInTheDocument()
    expect(within(card).getByText('7×7 · Sunʼiy gazon')).toBeInTheDocument()
    expect(within(card).getByText('155 000')).toBeInTheDocument()
    expect(within(card).getByText('soʻm/soat')).toBeInTheDocument()
    // One price, nothing else that looks like money.
    expect(within(card).getAllByText(/\d{3} \d{3}/)).toHaveLength(1)
    expect(within(card).queryByText(/komissiya|karta toʻlovi|xizmat haqi/i)).not.toBeInTheDocument()
    expect(api.queries(LIST)).toEqual([{ page: '0', size: '20', date: tashkentToday() }])
  })

  it('renders search, date strip, why-us carousel, count header and compact cards', async () => {
    stubApi({ [LIST]: page([makeStadium()], { totalElements: 12 }) })
    renderApp('/')
    await screen.findByRole('article', { name: 'Bunyodkor Arena' })

    expect(screen.getByRole('searchbox', { name: 'Maydon yoki manzil' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Filtrlar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Boshqa sana' })).toBeInTheDocument()
    const strip = screen.getByRole('radiogroup', { name: 'Sana' })
    expect(within(strip).getByRole('radio', { name: /Bugun/ })).toBeChecked()
    expect(within(strip).getByRole('radio', { name: /Ertaga/ })).not.toBeChecked()
    expect(screen.getByText(BANNER)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Maydonlar · 12' })).toBeInTheDocument()
    // The format chips live in the Filters sheet now.
    expect(screen.queryByRole('button', { name: '7×7' })).not.toBeInTheDocument()
  })

  it('shows no count in the header until the server answers', async () => {
    stubApi({ [LIST]: page([makeStadium()], { totalElements: 12 }) })
    renderApp('/')
    const title = screen.getByRole('heading', { level: 2, name: 'Maydonlar' })
    expect(title).not.toHaveTextContent('·')
    await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Maydonlar · 12')
  })

  it('banner dismissal is remembered', async () => {
    stubApi({ [LIST]: page([makeStadium()]) })
    const first = renderApp('/')
    await screen.findByRole('article')
    fireEvent.click(screen.getByRole('button', { name: 'Yopish' }))
    expect(screen.queryByText(BANNER)).not.toBeInTheDocument()
    expect(localStorage.getItem('minipolya-miniapp-why-us-hidden')).toBe('1')
    first.unmount()

    renderApp('/')
    await screen.findByRole('article')
    expect(screen.queryByText(BANNER)).not.toBeInTheDocument()
  })

  it('opening a card carries the chosen date', async () => {
    stubApi({ [LIST]: page([makeStadium()]) })
    const { router } = renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    fireEvent.click(screen.getByRole('radio', { name: /Ertaga/ }))
    fireEvent.click(within(card).getByRole('button', { name: 'Band qilish' }))
    expect(router.state.location.pathname).toBe('/stadiums/018f3a2c-0000-7000-8000-0000000000a1')
    expect(router.state.location.search).toBe(`?date=${nextDate(tashkentToday())}`)
  })

  it('sends no sort or free-only filter', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article')
    fireEvent.click(screen.getByRole('radio', { name: /Ertaga/ }))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(api.queries(LIST).length).toBeGreaterThan(0)
    for (const query of api.queries(LIST)) {
      expect(query).not.toHaveProperty('sort')
      expect(query).not.toHaveProperty('freeOnly')
    }
  })

  it('hides the rating when the stadium has no reviews', async () => {
    stubApi({
      [LIST]: page([makeStadium({ averageRating: undefined, reviewCount: undefined })]),
    })
    renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    expect(within(card).queryByText('4.8')).not.toBeInTheDocument()
  })

  it('searches with q, after the user stops typing', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article')
    fireEvent.change(screen.getByRole('searchbox', { name: 'Maydon yoki manzil' }), {
      target: { value: 'Olmazor' },
    })
    await vi.waitFor(() =>
      expect(api.queries(LIST)).toContainEqual({
        q: 'Olmazor',
        page: '0',
        size: '20',
        date: tashkentToday(),
      }),
    )
  })

  it('labels the count "Topilgan maydonlar" while searching', async () => {
    stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Maydonlar · 1')
    fireEvent.change(screen.getByRole('searchbox', { name: 'Maydon yoki manzil' }), {
      target: { value: 'Olmazor' },
    })
    await vi.waitFor(() =>
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Topilgan maydonlar · 1'),
    )
  })

  it('format filter lives in the sheet', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article')

    fireEvent.click(screen.getByRole('button', { name: 'Filtrlar' }))
    let sheet = screen.getByRole('dialog', { name: 'Filtrlar' })
    expect(within(sheet).getByRole('button', { name: 'Hammasi' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(within(sheet).getByRole('button', { name: '7×7' }))
    fireEvent.click(within(sheet).getByRole('button', { name: 'Qoʻllash' }))
    await vi.waitFor(() =>
      expect(api.queries(LIST).at(-1)).toEqual({
        format: '7x7',
        page: '0',
        size: '20',
        date: tashkentToday(),
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Filtrlar' }))
    sheet = screen.getByRole('dialog', { name: 'Filtrlar' })
    expect(within(sheet).getByRole('button', { name: '7×7' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(within(sheet).getByRole('button', { name: 'Filtrlarni tozalash' }))
    await vi.waitFor(() =>
      expect(api.queries(LIST).at(-1)).toEqual({ page: '0', size: '20', date: tashkentToday() }),
    )
  })

  it('sends the price limit in tiyin and the district from "Tumanni tanlang"', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article')

    fireEvent.click(screen.getByRole('button', { name: 'Filtrlar' }))
    let sheet = screen.getByRole('dialog', { name: 'Filtrlar' })
    fireEvent.change(within(sheet).getByLabelText('Soatiga narx, gacha (soʻm)'), {
      target: { value: '150000' },
    })
    fireEvent.click(within(sheet).getByRole('button', { name: /Tuman.*Barcha tumanlar/ }))

    const districts = screen.getByRole('dialog', { name: 'Tumanni tanlang' })
    expect(within(districts).getAllByRole('radio')).toHaveLength(13)
    expect(within(districts).getByRole('radio', { name: 'Barcha tumanlar' })).toBeChecked()
    fireEvent.click(within(districts).getByRole('radio', { name: 'Mirzo Ulugʻbek' }))

    sheet = screen.getByRole('dialog', { name: 'Filtrlar' })
    // The typed price survives the trip to the district list.
    expect(within(sheet).getByLabelText('Soatiga narx, gacha (soʻm)')).toHaveValue('150000')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Qoʻllash' }))

    await vi.waitFor(() =>
      expect(api.queries(LIST).at(-1)).toEqual({
        maxPrice: '15000000',
        district: 'Mirzo Ulugʻbek',
        page: '0',
        size: '20',
        date: tashkentToday(),
      }),
    )
  })

  it('"Filtrlarni tozalash" drops the price and the district', async () => {
    const api = stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article')
    fireEvent.click(screen.getByRole('button', { name: 'Filtrlar' }))
    fireEvent.click(screen.getByRole('button', { name: /Tuman/ }))
    fireEvent.click(screen.getByRole('radio', { name: 'Yunusobod' }))
    fireEvent.click(screen.getByRole('button', { name: 'Qoʻllash' }))
    await vi.waitFor(() =>
      expect(api.queries(LIST).at(-1)).toMatchObject({ district: 'Yunusobod' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Filtrlar' }))
    expect(screen.getByRole('button', { name: /Tuman.*Yunusobod/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Filtrlarni tozalash' }))
    await vi.waitFor(() =>
      expect(api.queries(LIST).at(-1)).toEqual({ page: '0', size: '20', date: tashkentToday() }),
    )
  })

  it('shows the cover photo, and no photo block when the stadium has none', async () => {
    stubApi({
      [LIST]: page([
        makeStadium(),
        makeStadium({ id: 's2', name: 'Paxtakor Mini Arena', coverPhotoUrl: undefined }),
      ]),
    })
    const { container } = renderApp('/')
    await screen.findByRole('article', { name: 'Paxtakor Mini Arena' })
    const images = [...container.querySelectorAll('article img')]
    expect(images.map((img) => img.getAttribute('src'))).toEqual(['https://img.test/cover.jpg'])
  })

  it('shows the heart from isFavorited and toggles it on the card', async () => {
    const ID = makeStadium().id
    const api = stubApi({
      [LIST]: page([makeStadium({ isFavorited: false })]),
      [`POST /api/favorites/${ID}/toggle`]: { favorited: true },
    })
    renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    fireEvent.click(within(card).getByRole('button', { name: 'Sevimlilarga qoʻshish' }))
    expect(
      await within(card).findByRole('button', { name: 'Sevimlilardan olib tashlash' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(api.calls(`POST /api/favorites/${ID}/toggle`)).toHaveLength(1)
  })

  it('loads the next page with "Yana koʻrsatish"', async () => {
    const api = stubApi({
      [LIST]: () =>
        api.queries(LIST).length === 1
          ? page([makeStadium()], { page: 0, totalPages: 2 })
          : page([makeStadium({ id: 's2', name: 'Paxtakor Mini Arena' })], {
              page: 1,
              totalPages: 2,
            }),
    })
    renderApp('/')
    fireEvent.click(await screen.findByRole('button', { name: 'Yana koʻrsatish' }))
    expect(await screen.findByRole('article', { name: 'Paxtakor Mini Arena' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Bunyodkor Arena' })).toBeInTheDocument()
    expect(api.queries(LIST).at(-1)).toEqual({ page: '1', size: '20', date: tashkentToday() })
    expect(screen.queryByRole('button', { name: 'Yana koʻrsatish' })).not.toBeInTheDocument()
  })

  it('says when there are no stadiums at all', async () => {
    stubApi({ [LIST]: page([]) })
    renderApp('/')
    expect(
      await screen.findByRole('heading', { name: 'Hozircha maydonlar yoʻq' }),
    ).toBeInTheDocument()
  })

  it('says nothing was found for a search, and "Qidiruvni tozalash" resets it', async () => {
    const api = stubApi({
      [LIST]: () => (api.queries(LIST).at(-1)?.q ? page([]) : page([makeStadium()])),
    })
    renderApp('/')
    await screen.findByRole('article')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Olmazor arena' } })

    expect(await screen.findByRole('heading', { name: 'Hech narsa topilmadi' })).toBeInTheDocument()
    expect(screen.getByText(/«Olmazor arena» boʻyicha maydon topilmadi/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Qidiruvni tozalash' }))
    expect(await screen.findByRole('article', { name: 'Bunyodkor Arena' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stubApi({
      [LIST]: () =>
        fail ? jsonResponse(500, null, 'Internal server error') : page([makeStadium()]),
    })
    renderApp('/')
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByRole('article', { name: 'Bunyodkor Arena' })).toBeInTheDocument()
  })

  it('opens the stadium page from the card', async () => {
    stubApi({ [LIST]: page([makeStadium()]) })
    const { router } = renderApp('/')
    const card = await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    fireEvent.click(within(card).getByRole('button', { name: /Band qilish/ }))
    expect(router.state.location.pathname).toBe('/stadiums/018f3a2c-0000-7000-8000-0000000000a1')
    expect(router.state.location.search).toBe(`?date=${tashkentToday()}`)
  })
})

describe('Bosh sahifa — the splash', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
    document.getElementById('splash')?.remove()
  })

  it('lifts the splash when the first load is paused offline', async () => {
    stubApi({ [LIST]: page([]) })
    onlineManager.setOnline(false)
    const splash = document.createElement('div')
    splash.id = 'splash'
    document.body.appendChild(splash)
    renderApp('/')
    await vi.waitFor(() => expect(document.getElementById('splash')).toBeNull())
  })
})

describe('Bosh sahifa — one search row', () => {
  const BELL = /Bildirishnomalar/
  const plusDays = (iso: string, days: number) => {
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
  }

  async function home() {
    stubApi({ [LIST]: page([makeStadium()]) })
    renderApp('/')
    await screen.findByRole('article', { name: 'Bunyodkor Arena' })
    return {
      field: screen.getByRole('searchbox', { name: 'Maydon yoki manzil' }).closest('div')!,
      strip: screen.getByRole('radiogroup', { name: 'Sana' }),
    }
  }

  it('holds the filter button inside the field and the bell at the end of the row', async () => {
    const { field } = await home()
    expect(field).toContainElement(screen.getByRole('button', { name: 'Filtrlar' }))
    const bell = screen.getByRole('button', { name: BELL })
    expect(field).not.toContainElement(bell)
    expect(field.parentElement).toContainElement(bell)
    expect(field.parentElement!.children).toHaveLength(2)
  })

  it('leaves the bell out of the page header, so it has no row of its own', async () => {
    await home()
    expect(within(screen.getByRole('banner')).queryByRole('button', { name: BELL })).toBeNull()
  })

  it('has no calendar button beside the search field', async () => {
    const { field } = await home()
    expect(screen.queryByRole('button', { name: 'Sanani tanlash' })).toBeNull()
    expect(field.parentElement).not.toContainElement(
      screen.getByRole('button', { name: 'Boshqa sana' }),
    )
  })

  it('shows a week of days and ends the strip with "Boshqa sana"', async () => {
    const { strip } = await home()
    expect(within(strip).getAllByRole('radio')).toHaveLength(7)
    expect(strip.lastElementChild).toHaveAccessibleName('Boshqa sana')
  })

  it('shows a date beyond the week as the selected chip before "Boshqa sana"', async () => {
    const { strip } = await home()
    const far = plusDays(tashkentToday(), 10)
    fireEvent.click(within(strip).getByRole('button', { name: 'Boshqa sana' }))
    const sheet = await screen.findByRole('dialog', { name: 'Sanani tanlang' })
    fireEvent.click(within(sheet).getByRole('button', { name: dayTitle(far) }))

    const chips = within(strip).getAllByRole('radio')
    expect(chips).toHaveLength(8)
    expect(chips.at(-1)).toBeChecked()
    expect(chips.at(-1)).toHaveTextContent(String(Number(far.slice(8, 10))))
    expect(strip.lastElementChild).toHaveAccessibleName('Boshqa sana')
  })

  it('scrolls the chosen far date into view', async () => {
    const { strip } = await home()
    const scrollIntoView = vi.fn()
    const original = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = scrollIntoView
    try {
      fireEvent.click(within(strip).getByRole('button', { name: 'Boshqa sana' }))
      const sheet = await screen.findByRole('dialog', { name: 'Sanani tanlang' })
      fireEvent.click(
        within(sheet).getByRole('button', { name: dayTitle(plusDays(tashkentToday(), 12)) }),
      )
      await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalled())
    } finally {
      Element.prototype.scrollIntoView = original
    }
  })
})
