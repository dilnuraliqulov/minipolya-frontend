import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AppNotification } from '../api/notifications'
import { jsonResponse, makeUser, stubApi } from '../test/api'
import { installFakeTelegram, removeFakeTelegram } from '../test/fakeTelegram'
import { renderApp } from '../test/renderApp'
import { page } from '../test/stadiums'
import { stubRuntimeConfig } from '../../test/runtimeConfig'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.useRealTimers()
  removeFakeTelegram()
})

const player = makeUser({ name: 'Aziz Karimov', phone: '+998901234567' })

function notification(overrides: Partial<AppNotification> = {}): AppNotification {
  return {
    id: 'n1',
    userId: player.id,
    type: 'booking_confirmed',
    title: 'Бронь подтверждена',
    message: 'raw backend prose',
    referenceType: 'booking',
    referenceId: 'b1',
    isRead: false,
    sentViaTelegram: true,
    createdAt: '2026-11-04T10:00:00Z',
    ...overrides,
  }
}

describe('Bildirishnomalar', () => {
  it('lists notifications with translated titles, never the backend text', async () => {
    stubApi({
      'GET /api/notifications': page([
        notification(),
        notification({ id: 'n2', type: 'review_reply', isRead: true, referenceType: 'review' }),
        notification({ id: 'n3', type: 'something_new', isRead: true }),
      ]),
    })
    renderApp('/profile/notifications')
    expect(await screen.findByText('Bron tasdiqlandi')).toBeInTheDocument()
    expect(screen.getByText('Sharhingizga javob berildi')).toBeInTheDocument()
    expect(screen.getByText('Yangi xabar')).toBeInTheDocument()
    expect(screen.queryByText('raw backend prose')).not.toBeInTheDocument()
    expect(screen.queryByText('Бронь подтверждена')).not.toBeInTheDocument()
  })

  it('opening one marks it read and goes to its booking', async () => {
    const api = stubApi({
      'GET /api/notifications': page([notification()]),
      'PUT /api/notifications/n1/read': null,
    })
    const { router } = renderApp('/profile/notifications')
    fireEvent.click(await screen.findByRole('button', { name: /Bron tasdiqlandi/ }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/bookings/b1'))
    expect(api.calls('PUT /api/notifications/n1/read')).toHaveLength(1)
  })

  it('"a new member joined" opens that team', async () => {
    stubApi({
      'GET /api/notifications': page([
        notification({ type: 'team_member_joined', referenceType: 'team', referenceId: 't1' }),
      ]),
      'PUT /api/notifications/n1/read': null,
    })
    const { router } = renderApp('/profile/notifications')
    fireEvent.click(await screen.findByRole('button', { name: /Jamoangizga yangi aʼzo qoʻshildi/ }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/team'))
    expect(router.state.location.search).toBe('?team=t1')
  })

  it('marks all read from the header', async () => {
    const api = stubApi({
      'GET /api/notifications': page([notification()]),
      'PUT /api/notifications/read-all': null,
    })
    renderApp('/profile/notifications')
    fireEvent.click(await screen.findByRole('button', { name: 'Hammasini oʻqilgan deb belgilash' }))
    await waitFor(() => expect(api.calls('PUT /api/notifications/read-all')).toHaveLength(1))
  })

  it('has no "mark all" button when everything is read', async () => {
    stubApi({ 'GET /api/notifications': page([notification({ isRead: true })]) })
    renderApp('/profile/notifications')
    await screen.findByText('Bron tasdiqlandi')
    expect(
      screen.queryByRole('button', { name: 'Hammasini oʻqilgan deb belgilash' }),
    ).not.toBeInTheDocument()
  })

  it('shows the empty state', async () => {
    stubApi({ 'GET /api/notifications': page([]) })
    renderApp('/profile/notifications')
    expect(await screen.findByText('Bildirishnomalar yoʻq')).toBeInTheDocument()
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stubApi({
      'GET /api/notifications': () =>
        fail ? jsonResponse(404, null, 'Not found') : page([notification()]),
    })
    renderApp('/profile/notifications')
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByText('Bron tasdiqlandi')).toBeInTheDocument()
  })

  it('the home bell shows the unread count and opens the list', async () => {
    stubApi({
      'GET /api/users/me': player,
      'GET /api/stadiums': page([]),
      'GET /api/notifications/unread-count': { count: 3 },
      'GET /api/notifications': page([notification()]),
    })
    const { router } = renderApp('/')
    const bell = await screen.findByRole('button', { name: 'Bildirishnomalar · 3 ta yangi' })
    expect(within(bell).getByText('3')).toBeInTheDocument()
    fireEvent.click(bell)
    await waitFor(() => expect(router.state.location.pathname).toBe('/profile/notifications'))
  })

  it('the bell has no badge with nothing unread', async () => {
    stubApi({
      'GET /api/users/me': player,
      'GET /api/stadiums': page([]),
      'GET /api/notifications/unread-count': { count: 0 },
    })
    renderApp('/')
    expect(await screen.findByRole('button', { name: 'Bildirishnomalar' })).toBeInTheDocument()
  })
})

describe('Telefon raqam', () => {
  it('shows the masked number, that Telegram verified it, and never a field to type in', async () => {
    stubApi({
      'GET /api/users/me': makeUser({
        phone: '+998911234543',
        maskedPhone: '+998 91 *** ** 43',
        phoneVerified: true,
      }),
    })
    renderApp('/profile/phone')
    expect(await screen.findByText('+998 91 *** ** 43')).toBeInTheDocument()
    expect(screen.getByText('Telegram orqali tasdiqlangan')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Raqamni yangilash' })).toBeInTheDocument()
  })

  it('without a phone offers to share one', async () => {
    stubApi({ 'GET /api/users/me': makeUser({ phoneVerified: false }) })
    renderApp('/profile/phone')
    expect(await screen.findByText('Raqam ulanmagan')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Raqamni ulashish' })).toBeInTheDocument()
  })

  it('"Raqamni yangilash" asks Telegram and replaces the number once the new one arrives', async () => {
    let shareCallback: ((shared: boolean) => void) | undefined
    installFakeTelegram({ requestContact: vi.fn((cb) => (shareCallback = cb)) })
    const old = { phone: '+998911234543', maskedPhone: '+998 91 *** ** 43', phoneVerified: true }
    const fresh = { phone: '+998935554433', maskedPhone: '+998 93 *** ** 33', phoneVerified: true }
    let reads = 0
    stubApi({ 'GET /api/users/me': () => makeUser(++reads < 3 ? old : fresh) })
    renderApp('/profile/phone')
    fireEvent.click(await screen.findByRole('button', { name: 'Raqamni yangilash' }))
    shareCallback?.(true)
    expect(await screen.findByText('Raqam tasdiqlanmoqda…')).toBeInTheDocument()
    expect(await screen.findByText('Raqam yangilandi', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByText('+998 93 *** ** 33')).toBeInTheDocument()
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stubApi({
      'GET /api/users/me': () =>
        fail ? jsonResponse(404, null, 'User not found') : makeUser({ phoneVerified: false }),
    })
    renderApp('/profile/phone')
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByText('Raqam ulanmagan')).toBeInTheDocument()
  })
})

describe('Yordam', () => {
  it('links to support and opens one answer at a time', async () => {
    stubRuntimeConfig({ supportUsername: 'minipolya_support' })
    const telegram = installFakeTelegram()
    stubApi({})
    renderApp('/profile/help')
    fireEvent.click(await screen.findByRole('button', { name: /@minipolya_support/ }))
    expect(telegram.webApp.openTelegramLink).toHaveBeenCalledWith('https://t.me/minipolya_support')

    for (const q of [
      'Qanday bron qilaman?',
      'Bekor qilish va pulni qaytarish',
      'Qolganini naqd toʻlash',
      'Jamoa jamoaga qarshi oʻyin',
      'Maydonimni qanday qoʻshaman?',
    ]) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Qanday bron qilaman?' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Qolganini naqd toʻlash' }))
    expect(screen.getByRole('button', { name: 'Qanday bron qilaman?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.getByText(/naqd berishingiz/)).toBeInTheDocument()
  })

  it('says support is coming when no username is configured', async () => {
    stubRuntimeConfig({ supportUsername: '' })
    stubApi({})
    renderApp('/profile/help')
    expect(
      await screen.findByText('Qoʻllab-quvvatlash chati tez orada qoʻshiladi.'),
    ).toBeInTheDocument()
  })
})

describe('Ilova haqida', () => {
  it('shows the version and opens both text pages', async () => {
    stubApi({})
    const { router } = renderApp('/profile/about')
    expect(await screen.findByText(/^Versiya \d+\.\d+\.\d+$/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Foydalanish shartlari' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Foydalanish shartlari' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1. Umumiy qoidalar' })).toBeInTheDocument()
    await router.navigate('/profile/about/privacy')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Maxfiylik siyosati' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '5. Bogʻlanish' })).toBeInTheDocument()
  })
})
