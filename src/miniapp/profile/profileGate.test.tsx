import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureApiClient, createMemoryTokenStore } from '../../shared/api'
import type { User } from '../api/users'
import { ToastProvider } from '../components/ToastProvider'
import '../i18n'
import { makeUser, stubApi } from '../test/api'
import { isProfileComplete } from './profile'
import { useProfileGate } from './useProfileGate'

afterEach(() => {
  vi.unstubAllGlobals()
})

function Booking({ onProceed }: { onProceed: () => void }) {
  const gate = useProfileGate()
  return (
    <>
      <button onClick={() => void gate.require(onProceed)}>Band qilish</button>
      {gate.sheet}
    </>
  )
}

function renderBooking(user: User, onProceed: () => void) {
  configureApiClient({ tokenStore: createMemoryTokenStore() })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(['me'], user)
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <Booking onProceed={onProceed} />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

describe('isProfileComplete', () => {
  it('needs only a first name; the last name is optional and the phone a gate of its own', () => {
    expect(isProfileComplete(makeUser({ firstName: 'A' }))).toBe(true)
    expect(isProfileComplete(makeUser({ firstName: 'A', lastName: 'B' }))).toBe(true)
    expect(isProfileComplete(makeUser({ firstName: '  ' }))).toBe(false)
    expect(isProfileComplete(makeUser({ name: 'From Telegram', phone: '+998901234567' }))).toBe(
      false,
    )
  })
})

describe('useProfileGate — "Profilingizni toʻldiring" before the first booking', () => {
  it('skips the step entirely when Telegram gave a first name (no last name needed)', async () => {
    const onProceed = vi.fn()
    renderBooking(makeUser({ firstName: 'Aziz' }), onProceed)
    fireEvent.click(screen.getByRole('button', { name: 'Band qilish' }))
    await vi.waitFor(() => expect(onProceed).toHaveBeenCalledOnce())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('without a first name asks for it alone ("Ismingiz") and goes on after saving', async () => {
    const onProceed = vi.fn()
    const user = makeUser({ name: 'Telegram Name' })
    const api = stubApi({ 'PATCH /api/users/me': (body) => ({ ...user, ...(body as object) }) })
    renderBooking(user, onProceed)

    fireEvent.click(screen.getByRole('button', { name: 'Band qilish' }))
    expect(
      await screen.findByRole('dialog', { name: 'Profilingizni toʻldiring' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Ismingiz')).toHaveValue('')
    expect(screen.queryByLabelText(/Familiya/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Telefon raqam')).not.toBeInTheDocument()
    expect(onProceed).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    expect(await screen.findByText('Ismni kiriting')).toBeInTheDocument()
    expect(api.calls('PATCH /api/users/me')).toEqual([])

    fireEvent.change(screen.getByLabelText('Ismingiz'), { target: { value: ' Aziz ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))

    await vi.waitFor(() => expect(onProceed).toHaveBeenCalledOnce())
    expect(api.calls('PATCH /api/users/me')).toEqual([{ firstName: 'Aziz' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
