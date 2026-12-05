import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { TeamDetail } from '../api/teams'
import { jsonResponse, stubApi } from '../test/api'
import { renderApp } from '../test/renderApp'

afterEach(() => {
  vi.unstubAllGlobals()
})

const team = {
  id: 't1',
  name: 'Lochinlar',
  leaderName: 'Aziz Karimov',
  memberCount: 6,
  level: 'orta' as const,
}
const preview = { team, isMember: false, isLeader: false, leaderFirstName: 'Aziz' }
const detail: TeamDetail = { id: 't1', name: 'Lochinlar', leaderId: 'u9', members: [] }
const JOIN = 'POST /api/teams/invite/abc/join'
const invalid = () => jsonResponse(404, null, 'Invite not found', 'INVITE_INVALID')

describe('Jamoaga qoʻshilish', () => {
  it('previews public team info, joins with no phone asked, then opens the team', async () => {
    const api = stubApi({
      'GET /api/teams/invite/abc': preview,
      [JOIN]: detail,
      'GET /api/teams/me': [team],
      'GET /api/teams/t1': detail,
    })
    const { router } = renderApp('/join/abc')
    expect(await screen.findByText('Sizni jamoaga taklif qilishdi')).toBeInTheDocument()
    expect(screen.getByText('Lochinlar')).toBeInTheDocument()
    expect(screen.getByText('Oʻrta')).toBeInTheDocument()
    // The leader's first name only.
    expect(screen.getByText('Sardor: Aziz · 6 aʼzo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bekor qilish' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Jamoaga qoʻshilish' }))
    expect(await screen.findByText('Siz «Lochinlar» jamoasidasiz')).toBeInTheDocument()
    expect(api.calls(JOIN)).toHaveLength(1)
    expect(api.calls('GET /api/users/me')).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Jamoani ochish' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/team'))
    expect(router.state.location.search).toBe('?team=t1')
  })

  it('"Bekor qilish" goes home without joining', async () => {
    const api = stubApi({ 'GET /api/teams/invite/abc': preview })
    const { router } = renderApp('/join/abc')
    fireEvent.click(await screen.findByRole('button', { name: 'Bekor qilish' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(api.calls(JOIN)).toHaveLength(0)
  })

  it('the leader opening their own link lands on the team page', async () => {
    stubApi({
      'GET /api/teams/invite/abc': { ...preview, isMember: true, isLeader: true },
      'GET /api/teams/me': [team],
      'GET /api/teams/t1': detail,
    })
    const { router } = renderApp('/join/abc')
    await waitFor(() => expect(router.state.location.pathname).toBe('/team'))
    expect(router.state.location.search).toBe('?team=t1')
  })

  it('already a member (from the preview): says so, with "Jamoani ochish"', async () => {
    const api = stubApi({ 'GET /api/teams/invite/abc': { ...preview, isMember: true } })
    renderApp('/join/abc')
    expect(await screen.findByText('Siz allaqachon bu jamoadasiz')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Jamoani ochish' })).toBeInTheDocument()
    expect(api.calls(JOIN)).toHaveLength(0)
  })

  it('ALREADY_MEMBER on join reads the same', async () => {
    stubApi({
      'GET /api/teams/invite/abc': preview,
      [JOIN]: jsonResponse(409, null, 'User is already a member of this team', 'ALREADY_MEMBER'),
    })
    renderApp('/join/abc')
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoaga qoʻshilish' }))
    expect(await screen.findByText('Siz allaqachon bu jamoadasiz')).toBeInTheDocument()
  })

  it('INVITE_INVALID: "Bu havola endi ishlamaydi" with a way home', async () => {
    stubApi({ 'GET /api/teams/invite/old': invalid() })
    const { router } = renderApp('/join/old')
    expect(await screen.findByText('Bu havola endi ishlamaydi')).toBeInTheDocument()
    expect(screen.getByText('Jamoa sardoridan yangisini soʻrang.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Bosh sahifa' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('a link renewed between the preview and the join reads the same', async () => {
    stubApi({ 'GET /api/teams/invite/abc': preview, [JOIN]: invalid() })
    renderApp('/join/abc')
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoaga qoʻshilish' }))
    expect(await screen.findByText('Bu havola endi ishlamaydi')).toBeInTheDocument()
  })

  it('TOO_MANY_ATTEMPTS: asks to wait a minute, with "Qayta urinish"', async () => {
    let limited = true
    stubApi({
      'GET /api/teams/invite/abc': () =>
        limited
          ? jsonResponse(
              429,
              { minutesRemaining: 1 },
              'Too many invite attempts',
              'TOO_MANY_ATTEMPTS',
            )
          : preview,
    })
    renderApp('/join/abc')
    expect(await screen.findByText('Juda koʻp urinish')).toBeInTheDocument()
    limited = false
    fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Lochinlar')).toBeInTheDocument()
  })

  it('no internet: "Internet aloqasi yoʻq" with "Qayta urinish"', async () => {
    let offline = true
    stubApi({
      'GET /api/teams/invite/abc': () => {
        if (offline) throw new TypeError('Failed to fetch')
        return preview
      },
    })
    renderApp('/join/abc')
    expect(
      await screen.findByText('Internet aloqasi yoʻq', {}, { timeout: 8000 }),
    ).toBeInTheDocument()
    offline = false
    fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Lochinlar')).toBeInTheDocument()
  })

  it('no internet while joining: a note, and the join button tries again', async () => {
    let offline = true
    const api = stubApi({
      'GET /api/teams/invite/abc': preview,
      [JOIN]: () => {
        if (offline) throw new TypeError('Failed to fetch')
        return detail
      },
      'GET /api/teams/me': [team],
    })
    renderApp('/join/abc')
    fireEvent.click(await screen.findByRole('button', { name: 'Jamoaga qoʻshilish' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Internet aloqasi yoʻq')
    offline = false
    fireEvent.click(screen.getByRole('button', { name: 'Jamoaga qoʻshilish' }))
    expect(await screen.findByText('Siz «Lochinlar» jamoasidasiz')).toBeInTheDocument()
    expect(api.calls(JOIN)).toHaveLength(2)
  })

  it('any other failure shows the error state and retries', async () => {
    let fail = true
    stubApi({
      'GET /api/teams/invite/abc': () => (fail ? jsonResponse(500, null, 'Boom') : preview),
    })
    renderApp('/join/abc')
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' }, { timeout: 8000 })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByText('Lochinlar')).toBeInTheDocument()
  })
})
