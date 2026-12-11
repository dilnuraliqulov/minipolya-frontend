import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import i18n from '../i18n'
import { jsonResponse, makeUser, stubApi } from '../test/api'
import { renderApp } from '../test/renderApp'
import { THEME_STORAGE_KEY } from '../theme'
import { stubRuntimeConfig } from '../../test/runtimeConfig'

afterEach(async () => {
  vi.unstubAllGlobals()
  localStorage.clear()
  await i18n.changeLanguage('uz')
})

const player = makeUser({
  name: 'Aziz Karimov',
  phone: '+998901234567',
  maskedPhone: '+998 90 *** ** 67',
  phoneVerified: true,
})

describe('Profil', () => {
  it('shows a skeleton, then the header, HISOB, ILOVA and the version', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [] })
    const { session } = renderApp('/profile')

    expect(screen.getByRole('status', { name: 'Yuklanmoqda' })).toBeInTheDocument()
    expect(await screen.findByText('Aziz Karimov')).toBeInTheDocument()
    expect(screen.getByText('AK')).toBeInTheDocument()
    const account = screen.getByRole('region', { name: 'Hisob' })
    for (const row of ['Shaxsiy maʼlumotlar', 'Telefon raqam', 'Kartalarim', 'Sevimlilar']) {
      expect(within(account).getByRole('button', { name: new RegExp(row) })).toBeInTheDocument()
    }
    expect(
      within(account).getByRole('button', { name: /Telefon raqam.*\+998 90 \*\*\* \*\* 67/ }),
    ).toBeInTheDocument()
    const app = screen.getByRole('region', { name: 'Ilova' })
    for (const row of ['Til', 'Mavzu', 'Bildirishnomalar', 'Yordam', 'Ilova haqida']) {
      expect(within(app).getByRole('button', { name: new RegExp(row) })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: /Til.*Oʻzbekcha/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Mavzu.*Tizim/ })).toBeInTheDocument()
    expect(screen.getByText(/^MiniPolya v\d+\.\d+\.\d+ · Telegram ilovasi$/)).toBeInTheDocument()
    expect(session.checkRoles).toHaveBeenCalledWith(player)
  })

  it('names the builds under the version: this app, the server, the environment', async () => {
    stubRuntimeConfig({ appEnv: 'staging', commit: '9a1b2c3d4e5f60718293a4b5c6d7e8f901234567' })
    stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [],
      'GET /api/version': {
        commit: '4d55e25e0123456789abcdef0123456789abcdef',
        built: '2026-12-08T10:15:30Z',
        env: 'staging',
      },
    })
    renderApp('/profile')
    expect(await screen.findByText('Ilova 9a1b2c3 · Server 4d55e25 · staging')).toBeInTheDocument()
  })

  it('shows — for builds it cannot name', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [] })
    renderApp('/profile')
    expect(await screen.findByText('Ilova — · Server — · —')).toBeInTheDocument()
  })

  it('opens Shaxsiy maʼlumotlar from the pencil in the profile card, not from the header', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [] })
    const { router } = renderApp('/profile')
    const card = await screen.findByRole('region', { name: 'Profil' })
    expect(within(screen.getByRole('banner')).queryByRole('button')).toBeNull()
    fireEvent.click(within(card).getByRole('button', { name: 'Shaxsiy maʼlumotlar' }))
    expect(router.state.location.pathname).toBe('/profile/personal')
  })

  it('shows the Telegram profile photo, and the initials when it fails to load', async () => {
    const photoUrl = 'https://t.me/i/userpic/320/abc.jpg'
    stubApi({ 'GET /api/users/me': { ...player, photoUrl }, 'GET /api/owner/stadiums': [] })
    const { container } = renderApp('/profile')
    await screen.findByText('Aziz Karimov')
    const photo = container.querySelector(`img[src="${photoUrl}"]`)
    expect(photo).not.toBeNull()
    expect(screen.queryByText('AK')).toBeNull()
    fireEvent.error(photo as HTMLImageElement)
    expect(await screen.findByText('AK')).toBeInTheDocument()
  })

  it('shows the picked picture before the Telegram photo, and ignores an id it does not know', async () => {
    const photoUrl = 'https://t.me/i/userpic/320/abc.jpg'
    stubApi({
      'GET /api/users/me': { ...player, photoUrl, avatar: 'trophy' },
      'GET /api/owner/stadiums': [],
    })
    const { container, unmount } = renderApp('/profile')
    await screen.findByText('Aziz Karimov')
    expect(container.querySelector('img[src*="trophy"]')).not.toBeNull()
    expect(container.querySelector(`img[src="${photoUrl}"]`)).toBeNull()
    unmount()

    stubApi({
      'GET /api/users/me': { ...player, photoUrl, avatar: 'dragon' },
      'GET /api/owner/stadiums': [],
    })
    const again = renderApp('/profile')
    await screen.findByText('Aziz Karimov')
    expect(again.container.querySelector(`img[src="${photoUrl}"]`)).not.toBeNull()
  })

  it('picks a picture from the sheet and saves it with PATCH /users/me', async () => {
    const photoUrl = 'https://t.me/i/userpic/320/abc.jpg'
    const api = stubApi({
      'GET /api/users/me': { ...player, photoUrl },
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': (body) => ({ ...player, photoUrl, ...(body as object) }),
    })
    const { container } = renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: 'Profil rasmini oʻzgartirish' }))
    const sheet = screen.getByRole('dialog', { name: 'Profil rasmi' })
    expect(within(sheet).getAllByRole('button', { pressed: false })).toHaveLength(12)
    // Nothing picked yet: no way "back" to offer.
    expect(within(sheet).queryByRole('button', { name: 'Telegram rasmini qaytarish' })).toBeNull()
    fireEvent.click(within(sheet).getByRole('button', { name: '3-rasm' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await vi.waitFor(() => expect(api.calls('PATCH /api/users/me')).toEqual([{ avatar: 'gloves' }]))
    await vi.waitFor(() => expect(container.querySelector('img[src*="gloves"]')).not.toBeNull())
    expect(await screen.findByText('Profil rasmi saqlandi')).toBeInTheDocument()
    expect(container.querySelector(`img[src="${photoUrl}"]`)).toBeNull()
  })

  it('goes back to the Telegram photo, or to the initials when Telegram sent none', async () => {
    const photoUrl = 'https://t.me/i/userpic/320/abc.jpg'
    const api = stubApi({
      'GET /api/users/me': { ...player, photoUrl, avatar: 'medal' },
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': { ...player, photoUrl },
    })
    const { container, unmount } = renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: 'Profil rasmini oʻzgartirish' }))
    const sheet = screen.getByRole('dialog', { name: 'Profil rasmi' })
    expect(within(sheet).getByRole('button', { name: '9-rasm', pressed: true })).toBeInTheDocument()
    fireEvent.click(within(sheet).getByRole('button', { name: 'Telegram rasmini qaytarish' }))
    await vi.waitFor(() => expect(api.calls('PATCH /api/users/me')).toEqual([{ avatar: '' }]))
    await vi.waitFor(() => expect(container.querySelector(`img[src="${photoUrl}"]`)).not.toBeNull())
    expect(await screen.findByText('Telegram rasmi qaytarildi')).toBeInTheDocument()
    unmount()

    stubApi({
      'GET /api/users/me': { ...player, avatar: 'medal' },
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': player,
    })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: 'Profil rasmini oʻzgartirish' }))
    fireEvent.click(screen.getByRole('button', { name: 'Rasmni olib tashlash' }))
    expect(await screen.findByText('AK')).toBeInTheDocument()
    expect(await screen.findByText('Rasm olib tashlandi')).toBeInTheDocument()
  })

  it('puts the picture back and says so when the save fails', async () => {
    stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': jsonResponse(500, null, 'Internal server error'),
    })
    const { container } = renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: 'Profil rasmini oʻzgartirish' }))
    fireEvent.click(screen.getByRole('button', { name: '1-rasm' }))
    expect(
      await screen.findByText('Serverda xatolik. Birozdan soʻng qayta urinib koʻring.'),
    ).toBeInTheDocument()
    expect(screen.getByText('AK')).toBeInTheDocument()
    expect(container.querySelector('img[src*="ball"]')).toBeNull()
  })

  it('never shows a photo link that is not on t.me', async () => {
    const photoUrl = 'https://evil.example/a.jpg'
    stubApi({ 'GET /api/users/me': { ...player, photoUrl }, 'GET /api/owner/stadiums': [] })
    const { container } = renderApp('/profile')
    expect(await screen.findByText('AK')).toBeInTheDocument()
    expect(container.querySelector(`img[src="${photoUrl}"]`)).toBeNull()
  })

  it('says so when no phone has been set yet', async () => {
    stubApi({ 'GET /api/users/me': makeUser({ name: 'Aziz' }), 'GET /api/owner/stadiums': [] })
    renderApp('/profile')
    expect(await screen.findByText('Telefon raqam kiritilmagan')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Telefon raqam.*Kiritilmagan/ })).toBeInTheDocument()
  })

  it('shows the error state, and "Qayta urinish" loads again', async () => {
    let fail = true
    stubApi({
      'GET /api/users/me': () => (fail ? jsonResponse(500, null, 'Internal server error') : player),
      'GET /api/owner/stadiums': [],
    })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: 'Qayta urinish' }))
    fail = false
    // The first click retried while still failing; the second succeeds.
    fireEvent.click(await screen.findByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Aziz Karimov')).toBeInTheDocument()
  })

  it('Ega rejimi, no stadium: "Maydoningiz bormi?" opens the add-stadium wizard', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [] })
    renderApp('/profile')
    expect(await screen.findByText('Maydoningiz bormi?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Maydon qoʻshish' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Maydon qoʻshish' }),
    ).toBeInTheDocument()
  })

  it('Ega rejimi, only a rejected stadium: offers to add one again', async () => {
    stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [{ id: 's1', name: 'Old', status: 'rejected' }],
    })
    renderApp('/profile')
    expect(await screen.findByText('Maydoningiz bormi?')).toBeInTheDocument()
  })

  it('Ega rejimi, stadium under review: says so, no button', async () => {
    stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [{ id: 's1', name: 'Bunyodkor Arena', status: 'pending' }],
    })
    renderApp('/profile')
    expect(
      await screen.findByText('Koʻrib chiqilmoqda. Tez orada siz bilan bogʻlanamiz.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Boshqaruvga oʻtish' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Maydon qoʻshish' })).not.toBeInTheDocument()
  })

  it('Ega rejimi, blocked: names the pitch and says it is blocked', async () => {
    stubApi({
      'GET /api/users/me': { ...player, isOwner: true },
      'GET /api/owner/stadiums': [{ id: 's1', name: 'Bunyodkor Arena', status: 'blocked' }],
    })
    renderApp('/profile')
    expect(await screen.findByText('Bloklangan')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Bunyodkor Arena' })).toBeInTheDocument()
  })

  it('Ega rejimi, several pitches: counts them and the blocked ones', async () => {
    stubApi({
      'GET /api/users/me': { ...player, isOwner: true },
      'GET /api/owner/stadiums': [
        { id: 's1', name: 'A', status: 'approved' },
        { id: 's2', name: 'B', status: 'blocked' },
        { id: 's3', name: 'C', status: 'pending' },
      ],
    })
    renderApp('/profile')
    expect(
      await screen.findByRole('heading', { level: 2, name: '2 ta maydon' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1 tasi bloklangan')).toBeInTheDocument()
  })

  it('Ega rejimi, approved: the pitch by name, "Faol", and "Boshqaruvga oʻtish" opens owner mode', async () => {
    stubApi({
      'GET /api/users/me': { ...player, isOwner: true },
      'GET /api/owner/stadiums': [{ id: 's1', name: 'Bunyodkor Arena', status: 'approved' }],
    })
    renderApp('/profile')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Bunyodkor Arena' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Faol')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Boshqaruvga oʻtish' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Jadval' })).toBeInTheDocument()
  })

  it('Ega rejimi: the stadium list failing shows its own retry', async () => {
    let fail = true
    stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': () =>
        fail ? jsonResponse(500, null, 'Internal server error') : [],
    })
    renderApp('/profile')
    await screen.findByText('Aziz Karimov')
    fail = false
    fireEvent.click(await screen.findByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Maydoningiz bormi?')).toBeInTheDocument()
  })

  it('changes the language through PATCH /users/me and switches the app', async () => {
    const api = stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': (body) => ({ ...player, ...(body as object) }),
    })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Til/ }))
    const sheet = screen.getByRole('dialog', { name: 'Tilni tanlang' })
    fireEvent.click(within(sheet).getByRole('radio', { name: 'Русский' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Профиль' })).toBeInTheDocument()
    expect(api.calls('PATCH /api/users/me')).toEqual([{ language: 'ru' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows a flag beside each language in the sheet', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [] })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Til/ }))
    const sheet = screen.getByRole('dialog', { name: 'Tilni tanlang' })
    for (const name of ['Oʻzbekcha', 'Русский', 'English']) {
      const row = within(sheet).getByRole('radio', { name })
      expect(row.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
      // A flag is decorative: the row's name is still only the language.
      expect(row).toHaveAccessibleName(name)
    }
  })

  it('switches immediately, before the save answers', async () => {
    let answer: (response: Response) => void = () => {}
    const api = stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': () => new Promise<Response>((resolve) => (answer = resolve)),
    })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Til/ }))
    fireEvent.click(screen.getByRole('radio', { name: 'English' }))

    // Still waiting for the backend, already in English, sheet closed.
    expect(await screen.findByRole('heading', { level: 1, name: 'Profile' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(api.calls('PATCH /api/users/me')).toEqual([{ language: 'en' }])

    answer(jsonResponse(200, { ...player, language: 'en' }))
    await vi.waitFor(() => expect(i18n.language).toBe('en'))
  })

  it('goes back to the saved language and says so when the save fails', async () => {
    stubApi({
      'GET /api/users/me': player,
      'GET /api/owner/stadiums': [],
      'PATCH /api/users/me': jsonResponse(500, null, 'Internal server error'),
    })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Til/ }))
    fireEvent.click(screen.getByRole('radio', { name: 'English' }))
    expect(
      await screen.findByText('Serverda xatolik. Birozdan soʻng qayta urinib koʻring.'),
    ).toBeInTheDocument()
    expect(i18n.language).toBe('uz')
    expect(screen.getByRole('button', { name: /Til.*Oʻzbekcha/ })).toBeInTheDocument()
  })

  it('follows the language saved on the backend profile (user.language)', async () => {
    stubApi({ 'GET /api/users/me': { ...player, language: 'ru' }, 'GET /api/owner/stadiums': [] })
    renderApp('/profile')
    expect(await screen.findByRole('heading', { level: 1, name: 'Профиль' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Поля' })).toBeInTheDocument()
  })

  it('switches the theme from the Mavzu sheet', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [] })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Mavzu/ }))
    const sheet = screen.getByRole('dialog', { name: 'Mavzuni tanlang' })
    expect(within(sheet).getByRole('radio', { name: 'Tizim' })).toBeChecked()
    fireEvent.click(within(sheet).getByRole('radio', { name: 'Qorongʻi' }))

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: /Mavzu.*Qorongʻi/ })).toBeInTheDocument()
  })

  it('opens Kartalarim', async () => {
    stubApi({ 'GET /api/users/me': player, 'GET /api/owner/stadiums': [], 'GET /api/cards': [] })
    renderApp('/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Kartalarim/ }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Kartalarim' })).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Saqlangan kartalar yoʻq' }),
    ).toBeInTheDocument()
  })
})
