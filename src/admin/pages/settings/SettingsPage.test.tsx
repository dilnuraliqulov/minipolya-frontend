import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { AuditEntry } from '../../api/audit'
import { mockBackend, page, renderAt, signIn, stats, useAdminTestSetup } from '../../test-utils'
import { stubRuntimeConfig } from '../../../test/runtimeConfig'

const settings = {
  id: 's1',
  bookingServiceFee: 500_000,
  teamGamePlatformFee: 2_500_000,
  casualGameServiceFee: 500_000,
  cardFeeBps: 150,
  defaultMinBookingAmount: 5_000_000,
  updatedAt: '2026-10-22T11:12:00Z',
}

/** The backend's preview of S → 7 000 so'm: one stadium whose minimum (6 000) would be hidden. */
const preview = {
  bookingServiceFee: 700_000,
  teamGamePlatformFee: 2_500_000,
  defaultMinBookingAmount: 5_000_000,
  examplePitchPrice: 20_000_000,
  exampleBookingTotal: 20_700_000,
  exampleTeamShare: 10_000_000,
  exampleTeamTotal: 12_500_000,
  defaultMinimumHiddenForBookings: false,
  defaultMinimumHiddenForTeams: false,
  affectedStadiums: [
    {
      id: 'st1',
      name: 'Chilonzor Arena',
      status: 'approved',
      minBookingAmount: 600_000,
      usesDefault: false,
      bookingMinimumHidden: true,
      teamMinimumHidden: false,
    },
  ],
}

const history: AuditEntry[] = [
  {
    id: 'e1',
    time: '2026-10-22T11:12:00Z',
    actor: { id: 'u1', name: 'Aziz Rahimov', type: 'ADMIN' },
    action: 'SETTINGS_CHANGED',
    entity: { type: 'platform_settings', id: 's1', label: 'Platform settings' },
    changes: [
      { field: 'bookingCommissionPercent', oldValue: 5, newValue: 10 },
      { field: 'teamGamePlatformFee', oldValue: 2_000_000, newValue: 2_500_000 },
      { field: 'cardFeeBps', oldValue: 200, newValue: 150 },
      { field: 'bookingServiceFee', oldValue: 500_000, newValue: 700_000 },
    ],
    ip: '10.0.0.1',
  },
  {
    id: 'e0',
    time: '2026-09-02T05:00:00Z',
    actor: { id: 'u2', name: 'Dilnoza Karimova' },
    action: 'PLATFORM_SETTINGS_UPDATED',
    entity: { type: 'platform_settings', id: 's1' },
    changes: [],
    details: '{"x":1}',
  },
]

const base = {
  '/api/admin/stats': [200, stats],
  '/api/admin/settings': [200, settings],
  '/api/admin/audit-log': [200, page(history)],
  '/api/admin/payments/provider-check': [200, { status: 'ok', provider: 'fake' }],
} as const

/** The payment-provider line, whichever of its three shapes it has. */
function providerLine() {
  return screen.queryByText(/^Toʻlov tizimi:/)
}

function field(name: string) {
  return screen.getByLabelText(name) as HTMLInputElement
}

describe('Sozlamalar', () => {
  useAdminTestSetup()

  it('names the fake provider, with no claim that anything answered', async () => {
    mockBackend({ ...base })
    signIn()
    renderAt('/sozlamalar')
    await waitFor(() => expect(providerLine()).toHaveTextContent(/^Toʻlov tizimi: Fake$/))
    // Nothing was reached, so neither "connected" nor an error.
    expect(providerLine()).not.toHaveTextContent('ulangan')
  })

  it('shows the ATMOS sandbox as connected, and its host in the title', async () => {
    mockBackend({
      ...base,
      '/api/admin/payments/provider-check': [
        200,
        { status: 'ok', provider: 'atmos', host: 'apigw.atmos.uz', environment: 'sandbox' },
      ],
    })
    signIn()
    renderAt('/sozlamalar')
    await waitFor(() =>
      expect(providerLine()).toHaveTextContent(/^Toʻlov tizimi: ATMOS \(sandbox\) · ulangan$/),
    )
    expect(providerLine()).toHaveAttribute('title', 'apigw.atmos.uz')
  })

  /** The same host as the sandbox above: only `environment` tells the two apart. */
  it('says production when the backend is on production', async () => {
    mockBackend({
      ...base,
      '/api/admin/payments/provider-check': [
        200,
        { status: 'ok', provider: 'atmos', host: 'apigw.atmos.uz', environment: 'production' },
      ],
    })
    signIn()
    renderAt('/sozlamalar')
    await waitFor(() =>
      expect(providerLine()).toHaveTextContent(/^Toʻlov tizimi: ATMOS \(production\) · ulangan$/),
    )
  })

  it('shows the provider’s error code when the check fails', async () => {
    mockBackend({
      ...base,
      '/api/admin/payments/provider-check': [
        200,
        {
          status: 'failed',
          provider: 'atmos',
          host: 'apigw.atmos.uz',
          environment: 'sandbox',
          errorCode: 'HTTP_401',
        },
      ],
    })
    signIn()
    renderAt('/sozlamalar')
    await waitFor(() =>
      expect(providerLine()).toHaveTextContent(
        /^Toʻlov tizimi: ATMOS \(sandbox\) · xato: HTTP_401$/,
      ),
    )
  })

  it('leaves the line out when the check itself cannot be made', async () => {
    mockBackend({ ...base, '/api/admin/payments/provider-check': [403, 'Access denied'] })
    signIn()
    renderAt('/sozlamalar')
    // The page is itself, the line simply says nothing.
    expect(await screen.findByLabelText('Jamoa xizmat haqi')).toBeInTheDocument()
    await waitFor(() => expect(providerLine()).toBeNull())
  })

  it('shows the settings in soʻm and percent, with no rounding step', async () => {
    mockBackend({ ...base })
    signIn()
    renderAt('/sozlamalar')
    expect(await screen.findByLabelText('Bron xizmat haqi')).toHaveValue('5 000')
    expect(field('Jamoa xizmat haqi')).toHaveValue('25 000')
    expect(field('Xizmat haqi')).toHaveValue('5 000')
    expect(field('Minimal toʻlov')).toHaveValue('50 000')
    expect(field('Komissiya (karta)')).toHaveValue('1,5')
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Karta orqali toʻlovlar',
      'Xizmat haqi (oddiy bron)',
      'Jamoaviy oʻyin xizmat haqi (har bir jamoa)',
      'Standart minimal toʻlov',
      'Doʻstlar bilan oʻyinlar',
      'Karta komissiyasi',
    ])
    expect(screen.getByText("Har bir bronga: 5 000 so'm")).toBeInTheDocument()
    expect(screen.getByText("Har bir jamoadan: 25 000 so'm")).toBeInTheDocument()
    expect(screen.getByText('Har bir karta toʻlovidan: 1,5%')).toBeInTheDocument()
    // "Narxni yaxlitlash" is gone: prices are shown as set.
    expect(screen.queryByText('Narxni yaxlitlash')).toBeNull()
    expect(screen.queryByLabelText('Yaxlitlash qadami')).toBeNull()
    expect(screen.queryByText('Saqlanmagan oʻzgarishlar bor')).not.toBeInTheDocument()
  })

  it('reads the change history from the audit log, settings actions only', async () => {
    const { requests } = mockBackend({ ...base })
    signIn()
    renderAt('/sozlamalar')
    const table = await screen.findByRole('table')
    // An old entry for the commission that no longer exists still reads.
    expect(await within(table).findByText('5% → 10%')).toBeInTheDocument()
    expect(within(table).getByText('Oddiy bronlar komissiyasi')).toBeInTheDocument()
    expect(within(table).getByText("20 000 so'm → 25 000 so'm")).toBeInTheDocument()
    expect(
      within(table).getByText('Jamoaviy oʻyin xizmat haqi (har bir jamoa)'),
    ).toBeInTheDocument()
    expect(within(table).getByText('Xizmat haqi (oddiy bron)')).toBeInTheDocument()
    expect(within(table).getByText("5 000 so'm → 7 000 so'm")).toBeInTheDocument()
    expect(within(table).getAllByText('Aziz Rahimov')).toHaveLength(4)
    expect(within(table).getByText('Tafsilotlar yoʻq')).toBeInTheDocument()
    const audit = requests.find((r) => r.url.pathname === '/api/admin/audit-log')
    expect(audit?.url.searchParams.get('action')).toBe('SETTINGS_CHANGED,PLATFORM_SETTINGS_UPDATED')
  })

  it('previews the change, lists the stadiums whose minimum would be hidden, then saves only the changed field', async () => {
    let saved = settings
    const { requests } = mockBackend({
      ...base,
      '/api/admin/settings': () => [200, saved],
      'POST /api/admin/settings/preview': [200, preview],
      'PUT /api/admin/settings': (request) => {
        saved = { ...settings, ...(request.body as object), updatedAt: '2026-10-28T10:00:00Z' }
        return [200, saved]
      },
    })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Bron xizmat haqi'), {
      target: { value: '7 000' },
    })
    expect(screen.getByText("Har bir bronga: 7 000 so'm")).toBeInTheDocument()
    const bar = screen.getByRole('region', { name: 'Saqlanmagan oʻzgarishlar' })
    fireEvent.click(within(bar).getByRole('button', { name: 'Saqlash' }))

    // The backend's preview, before anything is saved.
    const dialog = await screen.findByRole('dialog', { name: 'Oʻzgarishlarni saqlash' })
    expect(requests.find((r) => r.url.pathname === '/api/admin/settings/preview')?.body).toEqual({
      bookingServiceFee: 700_000,
    })
    expect(requests.some((r) => r.method === 'PUT')).toBe(false)
    expect(dialog).toHaveTextContent("Misol (bron): 200 000 so'm + 7 000 so'm = 207 000 so'm")
    expect(within(dialog).getByRole('link', { name: 'Chilonzor Arena' })).toHaveAttribute(
      'href',
      '/maydonlar/st1',
    )
    expect(dialog).toHaveTextContent("6 000 so'm · bron")
    expect(dialog).toHaveTextContent('Avvalgi bronlar, oʻyinlar va qoldiqlar oʻzgarmaydi.')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tasdiqlash va saqlash' }))

    expect(await screen.findByText('Sozlamalar saqlandi')).toBeInTheDocument()
    expect(requests.find((r) => r.method === 'PUT')?.body).toEqual({ bookingServiceFee: 700_000 })
    await waitFor(() =>
      expect(screen.queryByText('Saqlanmagan oʻzgarishlar bor')).not.toBeInTheDocument(),
    )
    expect(field('Bron xizmat haqi')).toHaveValue('7 000')
  })

  it('closing the preview saves nothing', async () => {
    const { requests } = mockBackend({
      ...base,
      'POST /api/admin/settings/preview': [200, { ...preview, affectedStadiums: [] }],
    })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Jamoa xizmat haqi'), {
      target: { value: '30 000' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Hech bir maydonning minimal toʻlovi yashirilmaydi.')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bekor qilish' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(requests.some((r) => r.method === 'PUT')).toBe(false)
    expect(screen.getByText('Saqlanmagan oʻzgarishlar bor')).toBeInTheDocument()
  })

  it('saves the card fee in basis points', async () => {
    const { requests } = mockBackend({
      ...base,
      'POST /api/admin/settings/preview': [200, { ...preview, affectedStadiums: [] }],
      'PUT /api/admin/settings': (request) => [200, { ...settings, ...(request.body as object) }],
    })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Komissiya (karta)'), {
      target: { value: '2,25' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', {
        name: 'Tasdiqlash va saqlash',
      }),
    )
    expect(await screen.findByText('Sozlamalar saqlandi')).toBeInTheDocument()
    expect(requests.find((r) => r.method === 'PUT')?.body).toEqual({ cardFeeBps: 225 })
  })

  it('shows the backend range error on its field, from the preview, before any dialog', async () => {
    mockBackend({
      ...base,
      'POST /api/admin/settings/preview': [
        400,
        "bookingServiceFee must be between 0 and 100 000 so'm",
      ],
    })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Bron xizmat haqi'), {
      target: { value: '150 000' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(
      await screen.findByText('0 dan 100 000 soʻmgacha, butun soʻmda boʻlishi kerak'),
    ).toBeInTheDocument()
    expect(field('Bron xizmat haqi')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('"Bekor qilish" puts the saved values back', async () => {
    mockBackend({ ...base })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Jamoa xizmat haqi'), {
      target: { value: '15 000' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Bekor qilish' }))
    expect(field('Jamoa xizmat haqi')).toHaveValue('25 000')
    expect(screen.queryByText('Saqlanmagan oʻzgarishlar bor')).not.toBeInTheDocument()
  })

  it('shows the backend validation error of the save on its field', async () => {
    mockBackend({
      ...base,
      'POST /api/admin/settings/preview': [200, { ...preview, affectedStadiums: [] }],
      'PUT /api/admin/settings': [400, 'casualGameServiceFee must not be negative'],
    })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Xizmat haqi'), { target: { value: '6 000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', {
        name: 'Tasdiqlash va saqlash',
      }),
    )
    expect(await screen.findByText('Haq manfiy boʻlishi mumkin emas')).toBeInTheDocument()
    expect(field('Xizmat haqi')).toHaveAttribute('aria-invalid', 'true')
    // The draft is kept so the admin can correct it.
    expect(screen.getByText('Saqlanmagan oʻzgarishlar bor')).toBeInTheDocument()
  })

  it('asks for a value before saving an emptied field', async () => {
    const { requests } = mockBackend({ ...base })
    signIn()
    renderAt('/sozlamalar')
    fireEvent.change(await screen.findByLabelText('Bron xizmat haqi'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(screen.getByText('Qiymatni kiriting')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(requests.some((r) => r.method !== 'GET')).toBe(false)
  })

  it('shows an error state with retry, and an empty history', async () => {
    let fail = true
    mockBackend({
      ...base,
      '/api/admin/settings': () => (fail ? [500, 'boom'] : [200, settings]),
      '/api/admin/audit-log': [200, page([])],
    })
    signIn()
    renderAt('/sozlamalar')
    expect(await screen.findByText('Hali oʻzgarish yoʻq')).toBeInTheDocument()
    const alert = await screen.findByRole('alert', {}, { timeout: 4000 })
    fail = false
    fireEvent.click(within(alert).getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByLabelText('Jamoa xizmat haqi')).toHaveValue('25 000')
  })
})

describe('Sozlamalar — versiya', () => {
  useAdminTestSetup()

  it('names both builds and the environment in the footer', async () => {
    stubRuntimeConfig({
      appEnv: 'staging',
      commit: '9a1b2c3d4e5f60718293a4b5c6d7e8f901234567',
      built: '2026-12-08T09:00:00Z',
    })
    mockBackend({
      ...base,
      '/api/version': [
        200,
        {
          commit: '4d55e25e0123456789abcdef0123456789abcdef',
          built: '2026-12-08T10:15:30Z',
          env: 'staging',
        },
      ],
    })
    signIn()
    renderAt('/sozlamalar')
    expect(await screen.findByText('Backend 4d55e25 · Frontend 9a1b2c3 · staging')).toHaveAttribute(
      'title',
      'Backend: 2026-12-08T10:15:30Z\nFrontend: 2026-12-08T09:00:00Z',
    )
  })

  it('shows — for a backend without /api/version and a local build', async () => {
    mockBackend({ ...base, '/api/version': [404, 'Not found'] })
    signIn()
    renderAt('/sozlamalar')
    expect(await screen.findByText('Backend — · Frontend — · —')).toBeInTheDocument()
  })
})
