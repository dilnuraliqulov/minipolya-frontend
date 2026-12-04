import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeUser, stubApi } from '../test/api'
import { renderApp } from '../test/renderApp'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Shaxsiy maʼlumotlar', () => {
  it('never fills the name from Telegram: only what the user entered (firstName / lastName)', async () => {
    stubApi({ 'GET /api/users/me': makeUser({ name: 'Telegram Name' }) })
    renderApp('/profile/personal')
    expect(await screen.findByLabelText('Ism')).toHaveValue('')
    expect(screen.getByLabelText('Familiya')).toHaveValue('')
  })

  it('validates, then saves firstName and lastName — never a phone', async () => {
    const user = makeUser({ phone: '+998901234567', maskedPhone: '+998 90 *** ** 67' })
    const api = stubApi({
      'GET /api/users/me': user,
      'PATCH /api/users/me': (body) => ({ ...user, ...(body as object) }),
    })
    renderApp('/profile/personal')

    await screen.findByLabelText('Ism')
    expect(screen.queryByLabelText('Telefon raqam')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Ismni kiriting')).toBeInTheDocument()
    expect(api.calls('PATCH /api/users/me')).toEqual([])

    fireEvent.change(screen.getByLabelText('Ism'), { target: { value: ' Aziz ' } })
    fireEvent.change(screen.getByLabelText('Familiya'), { target: { value: 'Karimov' } })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Saqlandi')).toBeInTheDocument()
    expect(api.calls('PATCH /api/users/me')).toEqual([{ firstName: 'Aziz', lastName: 'Karimov' }])
  })
})
