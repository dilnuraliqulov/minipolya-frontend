import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeUser, stubApi } from '../test/api'
import { renderApp } from '../test/renderApp'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Shaxsiy maʼlumotlar', () => {
  it('starts from the saved first name (from Telegram) and the last name, if any', async () => {
    stubApi({ 'GET /api/users/me': makeUser({ name: 'Aziz Karimov', firstName: 'Aziz' }) })
    renderApp('/profile/personal')
    expect(await screen.findByLabelText('Ism')).toHaveValue('Aziz')
    expect(screen.getByLabelText('Familiya (ixtiyoriy)')).toHaveValue('')
    expect(screen.getByText(/Familiya ixtiyoriy/)).toBeInTheDocument()
  })

  it('needs only the first name; an empty last name is sent as "" so it is cleared', async () => {
    const user = makeUser({ lastName: 'Karimov', phone: '+998901234567' })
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
    fireEvent.change(screen.getByLabelText('Familiya (ixtiyoriy)'), { target: { value: ' ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Saqlandi')).toBeInTheDocument()
    expect(api.calls('PATCH /api/users/me')).toEqual([{ firstName: 'Aziz', lastName: '' }])
  })
})
