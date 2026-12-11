import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Challenge } from '../api/games'
import type { TeamDetail } from '../api/teams'
import { jsonResponse, stubApi } from '../test/api'
import { installFakeTelegram, removeFakeTelegram } from '../test/fakeTelegram'
import { renderApp } from '../test/renderApp'
import { stubRuntimeConfig } from '../../test/runtimeConfig'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  removeFakeTelegram()
})

const ME = '018f3a2c-0000-7000-8000-000000000001'
const OTHER = '018f3a2c-0000-7000-8000-000000000002'
const lions: TeamDetail = {
  id: 't1',
  name: 'Chilonzor Lions',
  leaderId: ME,
  leaderName: 'Test User',
  members: [
    { userId: ME, userName: 'Test User', role: 'leader' },
    { userId: OTHER, userName: 'Bobur', role: 'member' },
  ],
}
const atlas: TeamDetail = {
  id: 't2',
  name: 'Sergeli Atlas',
  leaderId: OTHER,
  leaderName: 'Bobur',
  members: [
    { userId: OTHER, userName: 'Bobur', role: 'leader' },
    { userId: ME, userName: 'Test User', role: 'member' },
  ],
}
const challenge: Challenge = {
  gameId: 'g1',
  waitingTeamId: 't9',
  waitingTeamName: 'Yunusobod United',
  stadiumId: 's1',
  stadiumName: 'Bunyodkor Arena',
  stadiumAddress: 'Bunyodkor koʻchasi 12',
  format: '7x7',
  startsAt: '2026-11-06T15:00:00Z',
  endsAt: '2026-11-06T16:00:00Z',
  durationHours: 1,
  totalPrice: 31_000_000,
  amountToPayNow: 8_800_000,
  remainderAmount: 8_000_000,
  fullAmount: 8_800_000,
}
const page = <T,>(content: T[], totalPages = 1) => ({
  content,
  page: 0,
  size: 20,
  totalElements: content.length,
  totalPages,
})

function stub(overrides: Record<string, unknown> = {}) {
  return stubApi({
    'GET /api/teams/me': [
      { id: 't1', name: 'Chilonzor Lions', leaderName: 'Test User', memberCount: 2 },
      { id: 't2', name: 'Sergeli Atlas', leaderName: 'Bobur', memberCount: 2 },
    ],
    'GET /api/teams/t1': lions,
    'GET /api/teams/t2': atlas,
    'GET /api/games/challenges': page([challenge]),
    ...overrides,
  } as Parameters<typeof stubApi>[0])
}

describe('Jamoam', () => {
  it('shows the team, its squad and who captains it', async () => {
    stub()
    renderApp('/team')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' }),
    ).toBeInTheDocument()
    expect(screen.getByText('2 aʼzo · Siz — sardor')).toBeInTheDocument()
    const members = await screen.findByRole('list', { name: 'Aʼzolar' })
    expect(within(members).getByText('Bobur')).toBeInTheDocument()
    expect(within(members).getAllByText('Sardor')).toHaveLength(1)
    // The board lives on its own page now, behind "Eʼlonlar".
    expect(screen.queryByText('Yunusobod United')).not.toBeInTheDocument()
  })

  it('switches teams; a member sees no remove, delete or way to an opponent', async () => {
    stub()
    renderApp('/team')
    fireEvent.click(await screen.findByRole('tab', { name: 'Sergeli Atlas' }))
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Sergeli Atlas' }),
    ).toBeInTheDocument()
    expect(screen.getByText('2 aʼzo · Sardor: Bobur')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /amallar/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Jamoani oʻchirish' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Raqib topish' })).not.toBeInTheDocument()
  })

  it('shows a big squad as its first five, the full list one tap away', async () => {
    const members = ['Ali', 'Bek', 'Doston', 'Eldor', 'Farrux'].map((name, index) => ({
      userId: `018f3a2c-0000-7000-8000-00000000001${index}`,
      userName: name,
      role: 'member',
    }))
    stub({ 'GET /api/teams/t1': { ...lions, members: [...lions.members, ...members] } })
    renderApp('/team')
    fireEvent.click(await screen.findByRole('button', { name: 'Hammasi' }))
    const sheet = screen.getByRole('dialog', { name: 'Tarkib' })
    expect(within(sheet).getAllByRole('listitem')).toHaveLength(7)
    expect(within(sheet).getByText('Farrux')).toBeInTheDocument()
    // Seven players: five rows on the page, invite steps back to a secondary button.
    expect(screen.getByText('7 oʻyinchi')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Oʻyinchi qoʻshish/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Doʻstlarni taklif qilish' })).toBeInTheDocument()
  })

  it('the leader invites: share sheet with the text, copy, QR, and a confirmed renew', async () => {
    stubRuntimeConfig({ botUsername: 'minipolya_bot' })
    stubRuntimeConfig({ miniAppShortName: 'app' })
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    const telegram = installFakeTelegram()
    const api = stub({
      'GET /api/teams/t1/invite': { code: 'abc123' },
      'POST /api/teams/t1/invite/regenerate': { code: 'new456' },
    })
    renderApp('/team')
    fireEvent.click(await screen.findByRole('button', { name: /Oʻyinchi qoʻshish/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Doʻstlarni taklif qilish' })
    const link = 'https://t.me/minipolya_bot/app?startapp=team_abc123'
    expect(await within(sheet).findByText(link)).toBeInTheDocument()

    // Telegram's share sheet, with the link and the invitation text.
    fireEvent.click(within(sheet).getByRole('button', { name: 'Telegramda ulashish' }))
    const shared = new URL(vi.mocked(telegram.webApp.openTelegramLink).mock.calls[0]?.[0] ?? '')
    expect(shared.origin + shared.pathname).toBe('https://t.me/share/url')
    expect(shared.searchParams.get('url')).toBe(link)
    expect(shared.searchParams.get('text')).toBe(
      '⚽ «Chilonzor Lions» jamoasiga qoʻshiling! MiniPolyaʼda birga oʻynaymiz.',
    )

    fireEvent.click(within(sheet).getByRole('button', { name: 'Havolani nusxalash' }))
    expect(await screen.findByText('Nusxalandi')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(link)

    fireEvent.click(within(sheet).getByRole('button', { name: 'QR kodni koʻrsatish' }))
    expect(
      within(sheet).getByRole('img', { name: '«Chilonzor Lions» jamoasiga taklif QR kodi' }),
    ).toBeInTheDocument()

    // Renewing asks first: the old link stops working.
    fireEvent.click(within(sheet).getByRole('button', { name: 'Havolani yangilash' }))
    const confirm = await screen.findByRole('dialog', { name: 'Havolani yangilaysizmi?' })
    expect(within(confirm).getByText(/Eski havola ishlamay qoladi/)).toBeInTheDocument()
    expect(api.calls('POST /api/teams/t1/invite/regenerate')).toHaveLength(0)
    fireEvent.click(within(confirm).getByRole('button', { name: 'Ha, yangilash' }))
    expect(
      await screen.findByText('Yangi havola tayyor. Eskisi endi ishlamaydi.'),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('https://t.me/minipolya_bot/app?startapp=team_new456'),
    ).toBeInTheDocument()
    expect(api.calls('POST /api/teams/t1/invite/regenerate')).toHaveLength(1)
  })

  it('the leader lets members share the link', async () => {
    stubRuntimeConfig({ botUsername: 'minipolya_bot' })
    stubRuntimeConfig({ miniAppShortName: 'app' })
    const api = stub({
      'GET /api/teams/t1/invite': { code: 'abc123' },
      'PATCH /api/teams/t1': (body: unknown) => ({ ...lions, ...(body as object) }),
    })
    renderApp('/team')
    fireEvent.click(await screen.findByRole('button', { name: /Oʻyinchi qoʻshish/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Doʻstlarni taklif qilish' })
    const toggle = await within(sheet).findByRole('switch', {
      name: 'Aʼzolar ham taklif qila oladi',
    })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(toggle)
    await vi.waitFor(() =>
      expect(api.calls('PATCH /api/teams/t1')).toEqual([{ membersCanInvite: true }]),
    )
  })

  it('a member has no invite button unless the team lets members share', async () => {
    stub({ 'GET /api/teams/me': [{ id: 't2', name: 'Sergeli Atlas' }], 'GET /api/teams/t2': atlas })
    renderApp('/team')
    await screen.findByRole('heading', { level: 2, name: 'Sergeli Atlas' })
    expect(screen.queryByRole('button', { name: /Oʻyinchi qoʻshish/ })).not.toBeInTheDocument()
  })

  it('a member of a team that allows it shares the link, but cannot renew it', async () => {
    stubRuntimeConfig({ botUsername: 'minipolya_bot' })
    stubRuntimeConfig({ miniAppShortName: 'app' })
    stub({
      'GET /api/teams/me': [{ id: 't2', name: 'Sergeli Atlas' }],
      'GET /api/teams/t2': { ...atlas, membersCanInvite: true },
      'GET /api/teams/t2/invite': { code: 'xyz789' },
    })
    renderApp('/team')
    fireEvent.click(await screen.findByRole('button', { name: /Oʻyinchi qoʻshish/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Doʻstlarni taklif qilish' })
    expect(
      await within(sheet).findByText('https://t.me/minipolya_bot/app?startapp=team_xyz789'),
    ).toBeInTheDocument()
    expect(
      within(sheet).queryByRole('button', { name: 'Havolani yangilash' }),
    ).not.toBeInTheDocument()
    expect(within(sheet).queryByRole('switch')).not.toBeInTheDocument()
  })

  it('removes a member after confirming', async () => {
    const api = stub({ [`DELETE /api/teams/t1/members/${OTHER}`]: null })
    renderApp('/team')
    fireEvent.click(await screen.findByRole('button', { name: 'Bobur — amallar' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoadan chiqarish' }))
    const confirm = await screen.findByRole('dialog', { name: 'Boburni jamoadan chiqarasizmi?' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Chiqarish' }))
    expect(await screen.findByText('Aʼzo chiqarildi')).toBeInTheDocument()
    expect(api.calls(`DELETE /api/teams/t1/members/${OTHER}`)).toHaveLength(1)
  })

  it('deletes the team after confirming', async () => {
    const api = stub({ 'DELETE /api/teams/t1': null })
    renderApp('/team')
    // Behind ⋯, not at the bottom of the page.
    expect(screen.queryByRole('button', { name: 'Jamoani oʻchirish' })).not.toBeInTheDocument()
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoa sozlamalari' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoani oʻchirish' }))
    const confirm = await screen.findByRole('dialog', { name: 'Jamoani oʻchirasizmi?' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Oʻchirish' }))
    expect(await screen.findByText('Jamoa oʻchirildi')).toBeInTheDocument()
    expect(api.calls('DELETE /api/teams/t1')).toHaveLength(1)
  })

  it('has an empty state that leads to creating a team', async () => {
    stub({ 'GET /api/teams/me': [] })
    const { router } = renderApp('/team')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Jamoangizni tuzing' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Jamoa tuzish' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/team/new'))
  })

  // ---- The level, the next game and the stats ----

  it('shows the level next to the team and names the captain', async () => {
    stub({ 'GET /api/teams/t1': { ...lions, level: 'orta' } })
    renderApp('/team')

    await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' })
    // The badge, not the board's filter chip of the same name.
    expect(screen.getByText('Oʻrta', { selector: 'span' })).toBeInTheDocument()
    expect(screen.getByText('2 aʼzo · Siz — sardor')).toBeInTheDocument()
  })

  it('asks the captain of a team with no level to set one', async () => {
    stub()
    renderApp('/team')

    // Two members already: inviting is ticked, the level is the step to do now.
    const steps = await screen.findByRole('region', { name: 'Tayyorgarlik' })
    expect(
      within(steps).getByRole('img', { name: '3 qadamdan 2 tasi bajarildi' }),
    ).toBeInTheDocument()
    expect(within(steps).getByText('Darajani belgilang')).toBeInTheDocument()
    expect(within(steps).getByRole('button', { name: 'Tanlash' })).toBeInTheDocument()
    expect(within(steps).queryByRole('button', { name: 'Taklif' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'Raqib topish' })).not.toBeInTheDocument()
  })

  it('does not ask a member to set the level', async () => {
    stub({ 'GET /api/teams/me': [{ id: 't2', name: 'Sergeli Atlas' }] })
    renderApp('/team')

    await screen.findByRole('heading', { level: 2, name: 'Sergeli Atlas' })
    expect(screen.queryByText('Darajani belgilang')).not.toBeInTheDocument()
  })

  it('saves a new level from the steps', async () => {
    const api = stub({ 'PATCH /api/teams/t1': { ...lions, level: 'professional' } })
    renderApp('/team')

    fireEvent.click(await screen.findByRole('button', { name: 'Tanlash' }))
    const sheet = await screen.findByRole('dialog', { name: 'Jamoa darajasi' })
    fireEvent.click(within(sheet).getByRole('radio', { name: /Professional/ }))
    fireEvent.click(within(sheet).getByRole('button', { name: 'Saqlash' }))

    expect(await screen.findByText('Daraja saqlandi')).toBeInTheDocument()
    expect(api.calls('PATCH /api/teams/t1')).toEqual([{ level: 'professional' }])
  })

  it('shows the next game and links to it', async () => {
    stub({
      'GET /api/teams/t1': {
        ...lions,
        upcomingGame: {
          gameId: 'g7',
          startsAt: '2026-11-21T15:00:00Z',
          status: 'confirmed',
          stadiumName: 'Bunyodkor Arena',
          opponentName: 'Delta FC',
        },
      },
    })
    renderApp('/team')

    // Named by what it shows, so a screen reader hears the match, not just "open".
    const card = await screen.findByRole('link', { name: /^Keyingi oʻyin.*Delta FC/ })
    expect(card).toHaveAttribute('href', '/games/g7')
    expect(within(card).getByText('Delta FC')).toBeInTheDocument()
    expect(within(card).getByText('Bunyodkor Arena')).toBeInTheDocument()
    expect(within(card).getByText('Tasdiqlangan')).toBeInTheDocument()
  })

  it('says the opponent is still awaited rather than inventing one', async () => {
    stub({
      'GET /api/teams/t1': {
        ...lions,
        upcomingGame: { gameId: 'g7', startsAt: '2026-11-21T15:00:00Z', status: 'open' },
      },
    })
    renderApp('/team')

    expect(await screen.findByText('Raqib kutilmoqda')).toBeInTheDocument()
  })

  it('shows no next-game card when the API sends none', async () => {
    stub()
    renderApp('/team')

    await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' })
    expect(screen.queryByRole('link', { name: /^Keyingi oʻyin/ })).not.toBeInTheDocument()
  })

  it('shows only the figures the API sent', async () => {
    stub({ 'GET /api/teams/t1': { ...lions, gamesPlayed: 4 } })
    renderApp('/team')

    const list = await screen.findByLabelText('Jamoa koʻrsatkichlari')
    expect(within(list).getByText('oʻyin').nextSibling).toHaveTextContent('4')
    expect(within(list).getByText('aʼzo').nextSibling).toHaveTextContent('2')
    // The squad size moved into the figures; the line keeps only the captain.
    expect(screen.getByText('Siz — sardor')).toBeInTheDocument()
  })

  it('shows no figures before the first game, or when the API counted nothing', async () => {
    for (const gamesPlayed of [0, undefined]) {
      stub({ 'GET /api/teams/t1': { ...lions, gamesPlayed } })
      const { unmount } = renderApp('/team')
      await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' })
      expect(screen.getByText('2 aʼzo · Siz — sardor')).toBeInTheDocument()
      expect(screen.queryByLabelText('Jamoa koʻrsatkichlari')).toBeNull()
      unmount()
    }
  })

  // ---- The captain's actions, and a member's ----

  it('gives the captain two ways to an opponent and a member the reason they have none', async () => {
    stub({ 'GET /api/teams/t1': { ...lions, level: 'orta' } })
    const { router } = renderApp('/team')

    const find = await screen.findByRole('region', { name: 'Raqib topish' })
    expect(screen.queryByRole('region', { name: 'Tayyorgarlik' })).toBeNull()
    fireEvent.click(await within(find).findByRole('button', { name: /Eʼlonlar.*1 ta eʼlon/ }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/challenges'))
    expect(router.state.location.search).toBe('?team=t1')
    // The board accepts for the team it was opened from.
    expect(await screen.findByRole('link', { name: /Qabul qilish/ })).toHaveAttribute(
      'href',
      '/challenges/g1?team=t1',
    )
    await router.navigate('/team')
    fireEvent.click(
      await within(await screen.findByRole('region', { name: 'Raqib topish' })).findByRole(
        'button',
        { name: /Oʻyin eʼlon qilish/ },
      ),
    )
    // Announcing starts at the pitches: the stadium page then offers the opponent search.
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(await screen.findByText(/«Raqib jamoa topaman»ni bosing/)).toBeInTheDocument()
  })

  it('tells a member only the captain creates games', async () => {
    stub()
    renderApp('/team')
    fireEvent.click(await screen.findByRole('tab', { name: 'Sergeli Atlas' }))
    expect(
      await screen.findByText('Hozircha oʻyin yoʻq. Uni sardor Bobur eʼlon qiladi.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Raqib topish' })).not.toBeInTheDocument()
  })

  it('lets a member leave the team after confirming', async () => {
    const api = stub({
      'GET /api/teams/me': [{ id: 't2', name: 'Sergeli Atlas' }],
      [`DELETE /api/teams/t2/members/${ME}`]: null,
    })
    renderApp('/team')

    fireEvent.click(await screen.findByRole('button', { name: 'Jamoa sozlamalari' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoadan chiqish' }))
    const confirm = await screen.findByRole('dialog', { name: 'Jamoadan chiqasizmi?' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Chiqish' }))

    expect(await screen.findByText('Jamoadan chiqdingiz')).toBeInTheDocument()
    expect(api.calls(`DELETE /api/teams/t2/members/${ME}`)).toHaveLength(1)
  })

  it('never offers the captain a way to walk out of their own team', async () => {
    stub()
    renderApp('/team')

    await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' })
    expect(screen.queryByRole('button', { name: 'Jamoadan chiqish' })).not.toBeInTheDocument()
  })

  it('explains what teams are for when the player has none', async () => {
    stub({ 'GET /api/teams/me': [] })
    renderApp('/team')

    expect(
      await screen.findByText('Doʻstlarni yigʻing, raqib toping, narxni teng boʻling.'),
    ).toBeInTheDocument()
    const how = screen.getByRole('region', { name: 'Qanday ishlaydi' })
    expect(within(how).getAllByRole('listitem')).toHaveLength(3)
    expect(within(how).getByText('Narxni boʻlishing')).toBeInTheDocument()
    expect(screen.getByText('Taklif havolasi bormi? Uni oching — qoʻshilasiz.')).toBeInTheDocument()
  })

  it('shows a skeleton while loading', () => {
    stub({ 'GET /api/teams/me': new Promise(() => {}) })
    renderApp('/team')
    expect(screen.getByRole('status', { name: 'Yuklanmoqda' })).toBeInTheDocument()
  })

  it('shows the error state and retries', async () => {
    let fail = true
    stub({
      'GET /api/teams/me': () =>
        fail
          ? jsonResponse(500, null, 'Internal server error')
          : [{ id: 't1', name: 'Chilonzor Lions', memberCount: 2 }],
    })
    renderApp('/team')
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    fail = false
    fireEvent.click(retry)
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' }),
    ).toBeInTheDocument()
  })
})

describe('Jamoa yaratish', () => {
  it('a second team: while the list still lacks it, the other team’s invite stays shut', async () => {
    // The list has not caught up with the new team t7 yet, so Chilonzor Lions (led by me)
    // is shown first: ?invite=1 is t7's, not theirs.
    const api = stub({ 'GET /api/teams/t1/invite': { code: 'abc123' } })
    renderApp('/team?team=t7&invite=1')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Chilonzor Lions' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Doʻstlarni taklif qilish' })).toBeNull()
    expect(api.calls('GET /api/teams/t1/invite')).toHaveLength(0)
  })

  it('creates a team and opens it', async () => {
    const created = { ...lions, id: 't7', name: 'Yangi Arslonlar', members: [lions.members[0]] }
    const api = stubApi({
      'POST /api/teams': created,
      'GET /api/teams/me': [{ id: 't7', name: 'Yangi Arslonlar', memberCount: 1 }],
      'GET /api/teams/t7': created,
      'GET /api/teams/t7/invite': { code: 'abc123' },
      'GET /api/games/challenges': page([]),
    } as Parameters<typeof stubApi>[0])
    const { router } = renderApp('/team/new')
    const name = await screen.findByLabelText('Jamoa nomi')
    const submit = screen.getByRole('button', { name: 'Jamoa yaratish' })
    fireEvent.change(name, { target: { value: 'Ya' } })
    expect(submit).toBeDisabled()
    fireEvent.change(name, { target: { value: '  Yangi Arslonlar ' } })
    expect(submit).toBeDisabled() // the level is still unchosen
    fireEvent.click(screen.getByRole('radio', { name: /Oʻrta/ }))
    fireEvent.click(submit)
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/team'))
    expect(router.state.location.search).toBe('?team=t7&invite=1')
    // A new team's next step: its invite opens by itself.
    expect(
      await screen.findByRole('dialog', { name: 'Doʻstlarni taklif qilish' }),
    ).toBeInTheDocument()
    expect(api.calls('POST /api/teams')).toEqual([{ name: 'Yangi Arslonlar', level: 'orta' }])
    expect(await screen.findByText('Jamoa yaratildi')).toBeInTheDocument()
  })
})
