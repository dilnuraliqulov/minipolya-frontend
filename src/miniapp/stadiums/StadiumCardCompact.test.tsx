import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '../i18n'
import { stubApi } from '../test/api'
import { makeSlot, makeStadium } from '../test/stadiums'
import { StadiumCardCompact } from './StadiumCardCompact'

function withQuery(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{ui}</QueryClientProvider>
}

function renderCard(props: Partial<Parameters<typeof StadiumCardCompact>[0]> = {}) {
  const onOpen = vi.fn()
  render(withQuery(<StadiumCardCompact stadium={makeStadium()} onOpen={onOpen} {...props} />))
  return { onOpen }
}

afterEach(() => vi.unstubAllGlobals())

describe('StadiumCardCompact', () => {
  it('shows the free-hour count for the chosen day on the photo', () => {
    renderCard({ stadium: makeStadium({ freeSlotsCount: 5 }), day: 'Bugun' })
    expect(screen.getByText('5 ta boʻsh vaqt')).toBeInTheDocument()
    expect(screen.getByText('Bugun boʻsh vaqtlar')).toBeInTheDocument()
  })

  it('is muted when the day is full', () => {
    renderCard({ stadium: makeStadium({ freeSlotsCount: 0 }), day: 'Bugun' })
    expect(screen.getByText('Boʻsh vaqt yoʻq')).toBeInTheDocument()
    expect(screen.getByText('Bu kunga boʻsh vaqt yoʻq').className).toContain('text-secondary')
  })

  it('says nothing about free hours without a day (Sevimlilar)', () => {
    renderCard({ stadium: makeStadium({ freeSlotsCount: 5 }) })
    expect(screen.queryByText(/boʻsh vaqt/)).toBeNull()
  })

  it('lists the first three free hours of the day, then "+N ta"', async () => {
    stubApi({
      'GET /api/stadiums/s1/availability': {
        stadiumId: 's1',
        stadiumName: 'Bunyodkor Arena',
        date: '2026-12-04',
        slots: [
          makeSlot('18:00', { available: false, status: 'booked' }),
          makeSlot('19:00'),
          makeSlot('20:00'),
          makeSlot('21:00'),
          makeSlot('22:00'),
        ],
      },
    })
    const onOpenAt = vi.fn()
    renderCard({
      stadium: makeStadium({ id: 's1', freeSlotsCount: 4 }),
      day: 'Bugun',
      date: '2026-12-04',
      onOpenAt,
    })
    fireEvent.click(await screen.findByRole('button', { name: '20:00 ga band qilish' }))
    expect(onOpenAt).toHaveBeenCalledWith('20:00')
    expect(screen.getByRole('button', { name: '19:00 ga band qilish' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '18:00 ga band qilish' })).toBeNull()
    expect(screen.queryByRole('button', { name: '22:00 ga band qilish' })).toBeNull()
    expect(screen.getByRole('button', { name: '+1 ta' })).toBeInTheDocument()
  })

  it('shows one price from pricePerHour', () => {
    renderCard()
    expect(screen.getAllByText(/\d{3} \d{3}/)).toHaveLength(1)
    expect(screen.getByText('155 000')).toBeInTheDocument()
    expect(screen.getByText('soʻm/soat')).toBeInTheDocument()
    expect(screen.getByText('Chilonzor')).toBeInTheDocument()
    expect(screen.getByText('7×7 · Sunʼiy gazon')).toBeInTheDocument()
  })

  it('image is lazy and fades in', () => {
    const { container } = render(<StadiumCardCompact stadium={makeStadium()} onOpen={() => {}} />)
    const img = container.querySelector('img')!
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveClass('opacity-0')
    fireEvent.load(img)
    expect(img).toHaveClass('opacity-100')
  })

  it('rating chip only with averageRating', () => {
    const { unmount } = render(<StadiumCardCompact stadium={makeStadium()} onOpen={() => {}} />)
    expect(screen.getByText('4.8')).toBeInTheDocument()
    unmount()
    renderCard({ stadium: makeStadium({ averageRating: undefined }) })
    expect(screen.queryByText('4.8')).not.toBeInTheDocument()
  })

  it('heart toggles and reports pressed state', () => {
    const onToggle = vi.fn()
    renderCard({ favorite: { favorited: true, onToggle } })
    const heart = screen.getByRole('button', { name: 'Sevimlilardan olib tashlash' })
    expect(heart).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(heart)
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('heart taps never open the stadium, even while pending', () => {
    const onToggle = vi.fn()
    const { onOpen } = renderCard({ favorite: { favorited: false, onToggle } })
    fireEvent.click(screen.getByRole('button', { name: 'Sevimlilarga qoʻshish' }))
    expect(onOpen).not.toHaveBeenCalled()
    cleanup()
    const pending = renderCard({ favorite: { favorited: false, onToggle, pending: true } })
    const heart = screen.getByRole('button', { name: 'Sevimlilarga qoʻshish' })
    fireEvent.click(heart.querySelector('span')!)
    fireEvent.click(heart.querySelector('svg')!)
    expect(pending.onOpen).not.toHaveBeenCalled()
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('heart sits 10px from the photo corner in a 44px hit area', () => {
    renderCard({ favorite: { favorited: false, onToggle: () => {} } })
    const heart = screen.getByRole('button', { name: 'Sevimlilarga qoʻshish' })
    expect(heart).toHaveClass('top-1.5', 'right-1.5', 'size-11')
  })

  it('a broken photo falls back to the mark placeholder', () => {
    const { container } = render(<StadiumCardCompact stadium={makeStadium()} onOpen={() => {}} />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg.opacity-40')).not.toBeNull()
  })

  it('no photo shows the mark placeholder', () => {
    const { container } = render(
      <StadiumCardCompact stadium={makeStadium({ coverPhotoUrl: undefined })} onOpen={() => {}} />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg.opacity-40')).not.toBeNull()
  })

  it('opens from the button and the name', () => {
    const { onOpen } = renderCard()
    fireEvent.click(screen.getByRole('button', { name: 'Band qilish' }))
    fireEvent.click(screen.getByText('Bunyodkor Arena'))
    expect(onOpen).toHaveBeenCalledTimes(2)
  })
})
