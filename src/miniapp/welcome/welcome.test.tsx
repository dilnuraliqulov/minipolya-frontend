import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { User } from '../api/users'
import { SessionProvider } from '../auth/SessionProvider'
import { ToastProvider } from '../components/ToastProvider'
import i18n from '../i18n'
import { configureApiClient, createMemoryTokenStore } from '../../shared/api'
import { makeUser, stubApi } from '../test/api'
import { readySession } from '../test/renderApp'
import { WelcomeGate } from './Welcome'

afterEach(async () => {
  vi.unstubAllGlobals()
  localStorage.clear()
  await i18n.changeLanguage('uz')
})

function renderGate(user: User) {
  configureApiClient({ tokenStore: createMemoryTokenStore() })
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <SessionProvider session={readySession(user)}>
        <ToastProvider>
          <WelcomeGate>
            <p>Bosh sahifa</p>
          </WelcomeGate>
        </ToastProvider>
      </SessionProvider>
    </QueryClientProvider>,
  )
}

/** A newcomer as the backend really sends one: Telegram's first name, an account just made. */
function newcomer(overrides: Partial<User> = {}): User {
  return makeUser({
    firstName: 'Aziz',
    createdAt: new Date(Date.now() - 60_000).toISOString(),
    ...overrides,
  })
}

describe('Xush kelibsiz', () => {
  it('greets a newcomer once, then opens the app', () => {
    const { unmount } = renderGate(newcomer())
    expect(screen.getByRole('heading', { name: 'Xush kelibsiz!' })).toBeInTheDocument()
    expect(screen.getByText('Jamoa bilan oʻynang')).toBeInTheDocument()
    expect(screen.queryByText('Bosh sahifa')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Boshlash' }))
    expect(screen.getByText('Bosh sahifa')).toBeInTheDocument()

    unmount()
    renderGate(newcomer())
    expect(screen.getByText('Bosh sahifa')).toBeInTheDocument()
  })

  it('greets a newcomer even though Telegram already gave the first name', () => {
    renderGate(newcomer({ firstName: 'Aziz' }))
    expect(screen.getByRole('heading', { name: 'Xush kelibsiz!' })).toBeInTheDocument()
  })

  it('is not shown to someone whose account is older than a day', () => {
    renderGate(newcomer({ createdAt: new Date(Date.now() - 25 * 60 * 60_000).toISOString() }))
    expect(screen.getByText('Bosh sahifa')).toBeInTheDocument()
  })

  it('switches and saves the language at once', async () => {
    const user = newcomer()
    const api = stubApi({ 'PATCH /api/users/me': (body) => ({ ...user, ...(body as object) }) })
    renderGate(user)
    expect(screen.getByRole('radio', { name: 'Oʻzbekcha' })).toHaveAttribute('aria-checked', 'true')

    fireEvent.click(screen.getByRole('radio', { name: 'Русский' }))
    expect(await screen.findByRole('heading', { name: 'Добро пожаловать!' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Начать' })).toBeInTheDocument()
    await waitFor(() => expect(api.calls('PATCH /api/users/me')).toEqual([{ language: 'ru' }]))
  })
})
