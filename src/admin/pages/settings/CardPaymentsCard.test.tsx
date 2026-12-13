import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { AuditEntry } from '../../api/audit'
import { CARD_PAYMENTS_CHANGED } from '../../api/settings'
import {
  markMissing,
  mockBackend,
  page,
  renderAt,
  signIn,
  stats,
  useAdminTestSetup,
} from '../../test-utils'

const settings = {
  id: 's1',
  bookingServiceFee: 500_000,
  teamGamePlatformFee: 2_500_000,
  casualGameServiceFee: 500_000,
  cardFeeBps: 150,
  defaultMinBookingAmount: 5_000_000,
  cardPaymentsEnabled: false,
  updatedAt: '2026-12-13T07:00:00Z',
}

const switched: AuditEntry = {
  id: 'e9',
  time: '2026-12-13T07:00:00Z',
  actor: { id: 'u1', name: 'Aziz Rahimov', type: 'ADMIN' },
  action: 'SETTINGS_CHANGED',
  entity: { type: 'platform_settings', id: 's1' },
  changes: [{ field: 'cardPaymentsEnabled', oldValue: true, newValue: false }],
}

function backend(enabled: boolean) {
  let current = enabled
  return mockBackend({
    '/api/admin/stats': [200, stats],
    '/api/admin/settings': [200, { ...settings, cardPaymentsEnabled: current }],
    'GET /api/admin/settings/card-payments': () => [200, { cardPaymentsEnabled: current }],
    'PUT /api/admin/settings/card-payments': (request) => {
      current = (request.body as { enabled: boolean }).enabled
      return [200, { ...settings, cardPaymentsEnabled: current }]
    },
    '/api/admin/audit-log': [200, page([switched])],
    '/api/admin/payments/provider-check': [200, { status: 'ok', provider: 'fake' }],
  })
}

const card = async () => within(await screen.findByTestId('card-payments-card'))

describe('Sozlamalar — Karta orqali toʻlovlar', () => {
  useAdminTestSetup()

  it('shows the switch off, from the card-payments endpoint', async () => {
    const { requests } = backend(false)
    signIn()
    renderAt('/sozlamalar')
    const section = await card()
    const toggle = await section.findByRole('switch', { name: 'Karta orqali toʻlovlar' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(section.getByText('Oʻchirilgan')).toBeInTheDocument()
    expect(
      section.getByText('Hozir hech bir oʻyinchi kartadan toʻlay olmaydi.'),
    ).toBeInTheDocument()
    expect(requests.some((r) => r.url.pathname === '/api/admin/settings/card-payments')).toBe(true)
  })

  it('asks about fiscal receipts before turning it on, then sends { enabled: true }', async () => {
    const { requests } = backend(false)
    signIn()
    renderAt('/sozlamalar')
    const section = await card()
    fireEvent.click(await section.findByRole('switch'))
    const dialog = screen.getByRole('dialog', { name: 'Karta orqali toʻlovlarni yoqish' })
    expect(dialog).toHaveTextContent(
      'Real kartalardan pul yechiladi. Fiskal cheklar ATMOS bilan tekshirilganmi?',
    )
    // Nothing is sent until the admin confirms.
    expect(requests.some((r) => r.method === 'PUT')).toBe(false)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ha, yoqish' }))

    expect(await screen.findByText('Karta orqali toʻlovlar yoqildi')).toBeInTheDocument()
    expect(requests.find((r) => r.method === 'PUT')?.body).toEqual({ enabled: true })
    await waitFor(() => expect(section.getByRole('switch')).toHaveAttribute('aria-checked', 'true'))
    expect(section.getByText('Yoqilgan')).toBeInTheDocument()
  })

  it('changes nothing when the confirmation is cancelled', async () => {
    const { requests } = backend(false)
    signIn()
    renderAt('/sozlamalar')
    const section = await card()
    fireEvent.click(await section.findByRole('switch'))
    const dialog = screen.getByRole('dialog', { name: 'Karta orqali toʻlovlarni yoqish' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bekor qilish' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(requests.some((r) => r.method === 'PUT')).toBe(false)
    expect(section.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('turns it off after its own confirmation, with { enabled: false }', async () => {
    const { requests } = backend(true)
    signIn()
    renderAt('/sozlamalar')
    const section = await card()
    const toggle = await section.findByRole('switch')
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(toggle)
    const dialog = screen.getByRole('dialog', { name: 'Karta orqali toʻlovlarni oʻchirish' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Oʻchirish' }))
    expect(await screen.findByText('Karta orqali toʻlovlar oʻchirildi')).toBeInTheDocument()
    expect(requests.find((r) => r.method === 'PUT')?.body).toEqual({ enabled: false })
  })

  it('names the switch in the history; its own who and when is "Tez orada" (R52)', async () => {
    markMissing(CARD_PAYMENTS_CHANGED)
    backend(false)
    signIn()
    renderAt('/sozlamalar')
    const section = await card()
    expect(section.getByText(/Kim va qachon oʻzgartirgani: Tez orada/)).toBeInTheDocument()
    const history = await screen.findByRole('table')
    expect(await within(history).findByText('Karta orqali toʻlovlar')).toBeInTheDocument()
    expect(within(history).getByText('Aziz Rahimov')).toBeInTheDocument()
    expect(within(history).getByText('Ha → Yoʻq')).toBeInTheDocument()
  })
})
