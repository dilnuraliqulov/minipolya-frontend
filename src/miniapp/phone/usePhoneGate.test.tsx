import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { configureApiClient, createMemoryTokenStore } from '../../shared/api'
import type { User } from '../api/users'
import { ToastProvider } from '../components/ToastProvider'
import '../i18n'
import { jsonResponse, makeUser, stubApi } from '../test/api'
import { installFakeTelegram, removeFakeTelegram } from '../test/fakeTelegram'
import type { RequestContactResult } from '../telegram'
import { BACKGROUND_TIMEOUT_MS, usePhoneGate, VERIFY_TIMEOUT_MS } from './usePhoneGate'
import { stubRuntimeConfig } from '../../test/runtimeConfig'

const NO_PHONE = makeUser({ phoneVerified: false })
const VERIFIED = makeUser({
  phone: '+998911234543',
  maskedPhone: '+998 91 *** ** 43',
  phoneVerified: true,
})
const BOT_LINK = 'https://t.me/minipolya_bot?start=share_phone'

type ContactCallback = (shared: boolean, result?: RequestContactResult) => void

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  stubRuntimeConfig({ botUsername: 'minipolya_bot' })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  removeFakeTelegram()
})

/** A booking screen with one gated button, like the checkout. */
function Booking({ onBook }: { onBook: () => void }) {
  const phone = usePhoneGate()
  return (
    <>
      <button disabled={phone.busy} onClick={() => void phone.require(onBook)}>
        Band qilish
      </button>
      <button onClick={() => phone.phoneRequired(onBook)}>Server said PHONE_REQUIRED</button>
      {phone.sheet}
    </>
  )
}

function renderBooking(user: User, onBook = vi.fn()) {
  configureApiClient({ tokenStore: createMemoryTokenStore() })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(['me'], user)
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <Booking onBook={onBook} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return { onBook, client }
}

/** Telegram 6.9+ whose requestContact hands its callback to the test. */
function telegramWithContact(version = '8.0') {
  const contact: { callback?: ContactCallback } = {}
  const requestContact = vi.fn((cb: ContactCallback) => {
    contact.callback = cb
  })
  const telegram = installFakeTelegram({ version, requestContact } as never)
  return { ...telegram, requestContact, contact }
}

async function tap(name: string | RegExp) {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }))
  })
}

async function wait(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('usePhoneGate', () => {
  it('goes straight on for a user whose phone is verified — no sheet, no popup', async () => {
    const { requestContact } = telegramWithContact()
    const { onBook } = renderBooking(VERIFIED)
    await tap('Band qilish')
    expect(onBook).toHaveBeenCalledOnce()
    expect(requestContact).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shares, polls /users/me every second until verified, then resumes the action by itself', async () => {
    const { contact, requestContact } = telegramWithContact()
    let reads = 0
    const api = stubApi({ 'GET /api/users/me': () => (++reads < 3 ? NO_PHONE : VERIFIED) })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    expect(screen.getByRole('dialog', { name: 'Telefon raqamingiz kerak' })).toBeInTheDocument()
    expect(screen.getByText('Raqamingiz boshqa oʻyinchilarga koʻrinmaydi.')).toBeInTheDocument()
    await tap('Raqamni ulashish va davom etish')
    expect(requestContact).toHaveBeenCalledOnce()
    // Telegram's own popup is open: none of ours.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await act(async () => contact.callback?.(true))
    expect(screen.getByRole('dialog', { name: 'Raqam tasdiqlanmoqda…' })).toBeInTheDocument()
    expect(onBook).not.toHaveBeenCalled()

    await wait(3_000)
    expect(onBook).toHaveBeenCalledOnce()
    expect(api.calls('GET /api/users/me')).toHaveLength(3)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('posts the contact Telegram signed straight to the backend and resumes without polling', async () => {
    const { contact } = telegramWithContact()
    const api = stubApi({ 'POST /api/users/me/phone': VERIFIED, 'GET /api/users/me': NO_PHONE })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await act(async () =>
      contact.callback?.(true, { status: 'sent', response: 'contact=%7B%7D&auth_date=1&hash=ab' }),
    )
    await wait(0)

    expect(api.calls('POST /api/users/me/phone')).toEqual([
      { contact: 'contact=%7B%7D&auth_date=1&hash=ab' },
    ])
    // Which Telegram sent it, for the backend's log line (never the number).
    const [, init] = api.mock.calls.find(([url]) => String(url).endsWith('/api/users/me/phone'))!
    expect((init as RequestInit).headers).toMatchObject({ 'X-Telegram-Client': 'ios 8.0' })
    expect(onBook).toHaveBeenCalledOnce()
    expect(api.calls('GET /api/users/me')).toHaveLength(0)
  })

  it('a number another account has (409 PHONE_IN_USE) says so, offers support and never resumes', async () => {
    stubRuntimeConfig({ supportUsername: 'minipolya_support' })
    const { contact } = telegramWithContact()
    stubApi({
      'POST /api/users/me/phone': jsonResponse(409, null, 'Phone is already used', 'PHONE_IN_USE'),
    })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await act(async () => contact.callback?.(true, { response: 'signed' }))
    await wait(0)

    expect(
      screen.getByRole('dialog', { name: 'Bu raqam boshqa hisobga ulangan' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Yordam: @minipolya_support')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Yordamga yozish' })).toBeInTheDocument()
    expect(onBook).not.toHaveBeenCalled()
  })

  it('cancelled: explains, and "Qayta urinish" asks Telegram again; "Keyinroq" just closes', async () => {
    const { contact, requestContact } = telegramWithContact()
    stubApi({ 'GET /api/users/me': NO_PHONE })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await act(async () => contact.callback?.(false))
    expect(
      screen.getByRole('dialog', { name: 'Raqamsiz bron qilib boʻlmaydi' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Botda ulashish' })).toBeInTheDocument()

    await tap('Qayta urinish')
    expect(requestContact).toHaveBeenCalledTimes(2)
    await act(async () => contact.callback?.(false))
    await tap('Keyinroq')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onBook).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Band qilish' })).toBeEnabled()
  })

  it('cancelled → "Botda ulashish" opens the bot deep link and waits for the phone', async () => {
    const { contact, webApp } = telegramWithContact()
    stubApi({ 'GET /api/users/me': NO_PHONE })
    renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await act(async () => contact.callback?.(false))
    await tap('Botda ulashish')

    expect(webApp.openTelegramLink).toHaveBeenCalledWith(BOT_LINK)
    expect(screen.getByRole('dialog', { name: 'Raqam hali kelmadi' })).toBeInTheDocument()
  })

  it('after 15 s without the phone: "Raqam hali kelmadi", still looking for 30 s more, then stops', async () => {
    const { contact } = telegramWithContact()
    let verified = false
    const api = stubApi({ 'GET /api/users/me': () => (verified ? VERIFIED : NO_PHONE) })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await act(async () => contact.callback?.(true))
    await wait(VERIFY_TIMEOUT_MS + 1_000)
    expect(screen.getByRole('dialog', { name: 'Raqam hali kelmadi' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Botga oʻtish' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tekshirish' })).toBeInTheDocument()
    expect(
      screen.getByText('Botni bloklagan boʻlsangiz, avval uni blokdan chiqaring.'),
    ).toBeInTheDocument()

    await wait(BACKGROUND_TIMEOUT_MS + 3_000)
    const reads = api.calls('GET /api/users/me').length
    await wait(10_000)
    expect(api.calls('GET /api/users/me')).toHaveLength(reads)

    // "Tekshirish" looks once more, by hand.
    verified = true
    await tap('Tekshirish')
    await wait(0)
    expect(onBook).toHaveBeenCalledOnce()
  })

  it('a Telegram older than 6.9 goes straight to the bot screen, never to requestContact', async () => {
    const { requestContact, webApp } = telegramWithContact('6.4')
    stubApi({ 'GET /api/users/me': NO_PHONE })
    renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    expect(requestContact).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: 'Raqam hali kelmadi' })).toBeInTheDocument()
    await tap('Botga oʻtish')
    expect(webApp.openTelegramLink).toHaveBeenCalledWith(BOT_LINK)
  })

  it('coming back from the bot (visibilitychange) checks again and resumes', async () => {
    telegramWithContact('6.4')
    let verified = false
    stubApi({ 'GET /api/users/me': () => (verified ? VERIFIED : NO_PHONE) })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await tap('Botga oʻtish')
    verified = true
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await wait(0)
    expect(onBook).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('no internet while checking: "Internet aloqasi yoʻq", polling stops, "Qayta urinish" looks again', async () => {
    const { contact } = telegramWithContact()
    let offline = true
    const api = stubApi({
      'GET /api/users/me': () => {
        if (offline) throw new TypeError('Failed to fetch')
        return VERIFIED
      },
    })
    const { onBook } = renderBooking(NO_PHONE)

    await tap('Band qilish')
    await tap('Raqamni ulashish va davom etish')
    await act(async () => contact.callback?.(true))
    await wait(1_500)
    expect(screen.getByRole('dialog', { name: 'Internet aloqasi yoʻq' })).toBeInTheDocument()
    const reads = api.calls('GET /api/users/me').length
    await wait(5_000)
    expect(api.calls('GET /api/users/me')).toHaveLength(reads)

    offline = false
    await tap('Qayta urinish')
    await wait(0)
    expect(onBook).toHaveBeenCalledOnce()
  })

  it('a double tap opens one popup only: the trigger is disabled while the flow runs', async () => {
    const { requestContact } = telegramWithContact()
    stubApi({ 'GET /api/users/me': NO_PHONE })
    renderBooking(NO_PHONE)

    await tap('Band qilish')
    const share = screen.getByRole('button', { name: 'Raqamni ulashish va davom etish' })
    await act(async () => {
      fireEvent.click(share)
      fireEvent.click(share)
    })
    expect(requestContact).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Band qilish', hidden: true })).toBeDisabled()
  })

  it('PHONE_REQUIRED from the server restarts the flow once, then only says so — never a loop', async () => {
    const { contact, requestContact } = telegramWithContact()
    stubApi({ 'GET /api/users/me': VERIFIED })
    const { onBook } = renderBooking(VERIFIED)

    await tap('Server said PHONE_REQUIRED')
    expect(screen.getByRole('dialog', { name: 'Telefon raqamingiz kerak' })).toBeInTheDocument()
    await tap('Raqamni ulashish va davom etish')
    await act(async () => contact.callback?.(true))
    await wait(1_500)
    expect(onBook).toHaveBeenCalledOnce()

    await tap('Server said PHONE_REQUIRED')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(requestContact).toHaveBeenCalledOnce()
    expect(screen.getByText('Davom etish uchun telefon raqamingizni ulashing.')).toBeInTheDocument()
  })
})
