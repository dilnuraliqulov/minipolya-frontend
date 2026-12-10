import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { configureApiClient, createMemoryTokenStore } from '../../shared/api'
import '../i18n'
import { ToastProvider } from '../components/ToastProvider'
import { jsonResponse, stubApi } from '../test/api'
import { makeCard } from '../test/bookings'
import { AddCardSheet } from './AddCardSheet'
import { useCards } from './queries'

const NUMBER = '8600123456789012'
const BIND = { bindingId: 'b1', maskedPhone: '+998 •• ••• •• 67' }
const saved = makeCard({ id: 'new', maskedNumber: '8600 •••• 9012', cardType: 'humo' })

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function setup(props: { onSaved?: (card: typeof saved) => void; onClose?: () => void } = {}) {
  configureApiClient({ tokenStore: createMemoryTokenStore() })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const onSaved = props.onSaved ?? vi.fn()
  const onClose = props.onClose ?? vi.fn()
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AddCardSheet open onClose={onClose} onSaved={onSaved} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return { queryClient, onSaved, onClose }
}

function fillForm(number = NUMBER, expiry = '12/27') {
  fireEvent.change(screen.getByLabelText('Karta raqami'), { target: { value: number } })
  fireEvent.change(screen.getByLabelText('Amal qilish muddati (OO/YY)'), {
    target: { value: expiry },
  })
}

async function toCodeStep() {
  fillForm()
  fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
  await screen.findByLabelText('SMS kod')
}

describe('AddCardSheet', () => {
  it('says the card is not kept before the number is typed, once', () => {
    stubApi({})
    setup()
    const privacy = screen.getAllByText('Karta maʼlumotlari MiniPolyaʼda saqlanmaydi.')
    expect(privacy).toHaveLength(1)
    const number = screen.getByLabelText('Karta raqami')
    // Above the number field, so the keyboard never covers it.
    expect(
      privacy[0]!.compareDocumentPosition(number) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('moves on to the expiry once 16 valid digits are typed', () => {
    stubApi({})
    setup()
    const number = screen.getByLabelText('Karta raqami')
    const expiry = screen.getByLabelText('Amal qilish muddati (OO/YY)')
    expect(number).toHaveFocus()
    fireEvent.change(number, { target: { value: '8600 1234 5678 901' } })
    expect(number).toHaveFocus()
    fireEvent.change(number, { target: { value: NUMBER } })
    expect(expiry).toHaveFocus()
    // Backspace on the empty expiry goes back to the number.
    fireEvent.keyDown(expiry, { key: 'Backspace' })
    expect(number).toHaveFocus()
  })

  it('stays on the number when 16 digits are not a card it takes', () => {
    stubApi({})
    setup()
    const number = screen.getByLabelText('Karta raqami')
    fireEvent.change(number, { target: { value: '4111111111111111' } })
    expect(number).toHaveFocus()
  })

  it('takes a 5614 Uzcard (the ATMOS sandbox card) and sends it as typed', async () => {
    const api = stubApi({ 'POST /api/cards': BIND })
    setup()
    fillForm('5614 6887 1537 8807', '03/29')
    expect(screen.getByText('UZCARD')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    await screen.findByLabelText('SMS kod')
    expect(api.calls('POST /api/cards')).toEqual([
      { cardNumber: '5614688715378807', expiry: '03/29' },
    ])
  })

  it('enables Davom etish only at 16 digits and a valid expiry', () => {
    stubApi({})
    setup()
    const next = screen.getByRole('button', { name: 'Davom etish' })
    expect(next).toBeDisabled()
    fillForm('8600 1234 5678 901', '12/27')
    expect(next).toBeDisabled()
    fillForm(NUMBER, '13/27')
    expect(next).toBeDisabled()
    fillForm(NUMBER, '12/27')
    expect(next).toBeEnabled()
  })

  it('shows Uzcard or Humo from the first four digits', () => {
    stubApi({})
    setup()
    const number = screen.getByLabelText('Karta raqami')
    fireEvent.change(number, { target: { value: '8600' } })
    expect(screen.getByText('UZCARD')).toBeInTheDocument()
    fireEvent.change(number, { target: { value: '9860 12' } })
    expect(screen.getByText('HUMO')).toBeInTheDocument()
    expect(screen.queryByText('UZCARD')).not.toBeInTheDocument()
  })

  it('refuses another card system and a past month before sending', () => {
    const api = stubApi({})
    setup()
    fillForm('4111 1111 1111 1111', '10/20')
    expect(screen.getByText('Bu turdagi karta qoʻllab-quvvatlanmaydi')).toBeInTheDocument()
    expect(screen.getByText('Kartaning amal qilish muddati tugagan')).toBeInTheDocument()
    expect(screen.getByLabelText('Karta raqami')).toHaveAttribute('aria-invalid', 'true')
    const next = screen.getByRole('button', { name: 'Davom etish' })
    expect(next).toBeDisabled()
    fireEvent.click(next)
    expect(api).not.toHaveBeenCalled()
  })

  it('says a short number or an unfinished expiry once the field is left', () => {
    stubApi({})
    setup()
    const number = screen.getByLabelText('Karta raqami')
    const expiry = screen.getByLabelText('Amal qilish muddati (OO/YY)')
    fireEvent.change(number, { target: { value: '8600 1234' } })
    expect(screen.queryByText('Karta raqami 16 ta raqamdan iborat boʻlishi kerak')).toBeNull()
    fireEvent.blur(number)
    expect(
      screen.getByText('Karta raqami 16 ta raqamdan iborat boʻlishi kerak'),
    ).toBeInTheDocument()
    fireEvent.change(expiry, { target: { value: '1' } })
    fireEvent.blur(expiry)
    expect(
      screen.getByText('Muddatni OO/YY koʻrinishida kiriting, masalan 08/28'),
    ).toBeInTheDocument()
  })

  it('accepts a pasted spaced number', async () => {
    stubApi({})
    setup()
    // A paste reaches a controlled input as one change event carrying the whole text.
    fireEvent.change(screen.getByLabelText('Karta raqami'), {
      target: { value: '8600 1234 5678 9012' },
    })
    expect(screen.getByLabelText('Karta raqami')).toHaveValue('8600 1234 5678 9012')
    fireEvent.change(screen.getByLabelText('Amal qilish muddati (OO/YY)'), {
      target: { value: '1227' },
    })
    expect(screen.getByLabelText('Amal qilish muddati (OO/YY)')).toHaveValue('12/27')
    expect(screen.getByRole('button', { name: 'Davom etish' })).toBeEnabled()
  })

  it('posts the digits and shows the masked phone', async () => {
    const api = stubApi({ 'POST /api/cards': BIND })
    setup()
    await toCodeStep()
    expect(api.calls('POST /api/cards')).toEqual([{ cardNumber: NUMBER, expiry: '12/27' }])
    expect(screen.getByText('Kod +998 •• ••• •• 67 raqamiga yuborildi')).toBeInTheDocument()
  })

  it('maps a 400 on the card to the wrong-number text', async () => {
    stubApi({ 'POST /api/cards': jsonResponse(400, null, 'Invalid card') })
    setup()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    expect(
      await screen.findByText(
        'Karta raqami yoki amal qilish muddati notoʻgʻri. Tekshirib, qayta kiriting.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('SMS kod')).not.toBeInTheDocument()
  })

  it.each([
    ['CARD_NOT_SUPPORTED', 'Karta raqami', 'Bu turdagi karta qoʻllab-quvvatlanmaydi.'],
    [
      'CARD_EXPIRY_INVALID',
      'Karta raqami',
      'Karta raqami yoki amal qilish muddati notoʻgʻri. Tekshirib, qayta kiriting.',
    ],
    [
      'CARD_EXPIRED',
      'Amal qilish muddati (OO/YY)',
      'Kartaning amal qilish muddati tugagan. Boshqa kartadan foydalaning.',
    ],
  ])('shows %s under its field', async (code, field, text) => {
    stubApi({ 'POST /api/cards': jsonResponse(400, null, 'refused', code) })
    setup()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.getByLabelText(field)).toHaveAttribute('aria-invalid', 'true')
  })

  it('says CARD_BINDING_FAILED above the form', async () => {
    stubApi({ 'POST /api/cards': jsonResponse(400, null, 'refused', 'CARD_BINDING_FAILED') })
    setup()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Kartani qoʻshib boʻlmadi. Boshqa karta bilan urinib koʻring.',
    )
  })

  it('shows a 502 as "the payment system is down", not as a refused card', async () => {
    stubApi({
      'POST /api/cards': jsonResponse(
        502,
        null,
        "To'lov tizimi vaqtincha ishlamayapti. Birozdan so'ng qayta urinib ko'ring",
      ),
    })
    setup()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    const notice = await screen.findByRole('alert')
    expect(notice).toHaveTextContent(
      'Toʻlov tizimi vaqtincha ishlamayapti. Birozdan soʻng urinib koʻring.',
    )
    expect(notice).toHaveAttribute('data-tone', 'warning')
    expect(screen.getByLabelText('Karta raqami')).not.toHaveAttribute('aria-invalid')
    expect(screen.getByRole('button', { name: 'Davom etish' })).toBeEnabled()
  })

  it('goes back to the card form when the binding is gone', async () => {
    stubApi({
      'POST /api/cards': BIND,
      'POST /api/cards/confirm': jsonResponse(400, null, 'gone', 'BINDING_NOT_FOUND'),
    })
    setup()
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    expect(
      await screen.findByText('Karta qoʻshish jarayoni tugagan. Qaytadan boshlang.'),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('SMS kod')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Karta raqami')).toBeInTheDocument()
  })

  it('shows the no-internet text on a network failure and retries', async () => {
    let down = true
    stubApi({
      'POST /api/cards': () => {
        if (down) throw new TypeError('Failed to fetch')
        return BIND
      },
    })
    setup()
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    expect(await screen.findByText('Internet aloqasi yoʻq')).toBeInTheDocument()
    down = false
    fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByLabelText('SMS kod')).toBeInTheDocument()
  })

  it('accepts a pasted code and saves the card', async () => {
    const onSaved = vi.fn()
    const api = stubApi({ 'POST /api/cards': BIND, 'POST /api/cards/confirm': saved })
    const { queryClient } = setup({ onSaved })
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '111111' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved))
    expect(api.calls('POST /api/cards/confirm')).toEqual([{ bindingId: 'b1', smsCode: '111111' }])
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['cards'] })
  })

  it('keeps Tasdiqlash disabled until six digits', async () => {
    stubApi({ 'POST /api/cards': BIND })
    setup()
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '12a34' } })
    expect(screen.getByLabelText('SMS kod')).toHaveValue('1234')
    expect(screen.getByRole('button', { name: 'Tasdiqlash' })).toBeDisabled()
  })

  it('maps a 400 on confirm to the wrong-code text and clears the code', async () => {
    stubApi({
      'POST /api/cards': BIND,
      'POST /api/cards/confirm': jsonResponse(400, null, 'Invalid code'),
    })
    setup()
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '111111' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    expect(await screen.findByText('SMS kod notoʻgʻri. Qaytadan kiriting.')).toBeInTheDocument()
    expect(screen.getByLabelText('SMS kod')).toHaveValue('')
  })

  it('pastes a full code with spaces or text around it, on a numeric keyboard', async () => {
    stubApi({ 'POST /api/cards': BIND })
    setup()
    await toCodeStep()
    const input = screen.getByLabelText('SMS kod')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    expect(input).toHaveAttribute('autocomplete', 'one-time-code')
    expect(input).not.toHaveAttribute('maxlength')
    fireEvent.change(input, { target: { value: 'Kod: 123 456' } })
    expect(input).toHaveValue('123456')
    expect(screen.getByRole('button', { name: 'Tasdiqlash' })).toBeEnabled()
  })

  it('unlocks Kodni qayta yuborish after 60 s and resends for the same binding', async () => {
    const api = stubApi({
      'POST /api/cards': BIND,
      'POST /api/cards/resend': { bindingId: 'b1', maskedPhone: '+998 ** *** ** 58' },
      'POST /api/cards/confirm': saved,
    })
    setup()
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '12' } })
    expect(screen.getByRole('button', { name: 'Kodni qayta yuborish (1:00)' })).toBeDisabled()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000)
    })
    expect(screen.getByRole('button', { name: 'Kodni qayta yuborish (0:30)' })).toBeDisabled()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000)
    })
    // The code is not called expired by the timer: only the backend says that.
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Kodni qayta yuborish' }))
    await vi.waitFor(() =>
      expect(api.calls('POST /api/cards/resend')).toEqual([{ bindingId: 'b1' }]),
    )
    // Not a new binding: the card was not sent again.
    expect(api.calls('POST /api/cards')).toHaveLength(1)
    expect(await screen.findByText('Kod +998 ** *** ** 58 raqamiga yuborildi')).toBeInTheDocument()
    expect(screen.getByLabelText('SMS kod')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Kodni qayta yuborish (1:00)' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '222222' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    await vi.waitFor(() =>
      expect(api.calls('POST /api/cards/confirm')).toEqual([
        { bindingId: 'b1', smsCode: '222222' },
      ]),
    )
  })

  it('goes back to the card form with a message on SMS_RESEND_UNAVAILABLE', async () => {
    const api = stubApi({
      'POST /api/cards': BIND,
      'POST /api/cards/resend': jsonResponse(400, null, 'x', 'SMS_RESEND_UNAVAILABLE'),
    })
    setup()
    await toCodeStep()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Kodni qayta yuborish' }))
    expect(
      await screen.findByText(
        'Kodni qayta yuborib boʻlmadi. Karta maʼlumotlarini qaytadan kiriting.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('SMS kod')).not.toBeInTheDocument()
    // The form keeps what was typed; Davom etish starts a new binding.
    expect(screen.getByLabelText('Karta raqami')).toHaveValue('8600 1234 5678 9012')
    fireEvent.click(screen.getByRole('button', { name: 'Davom etish' }))
    await vi.waitFor(() => expect(api.calls('POST /api/cards')).toHaveLength(2))
  })

  it('says SMS_RESEND_TOO_EARLY and stays on the code step', async () => {
    stubApi({
      'POST /api/cards': BIND,
      'POST /api/cards/resend': jsonResponse(400, null, 'x', 'SMS_RESEND_TOO_EARLY'),
    })
    setup()
    await toCodeStep()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Kodni qayta yuborish' }))
    expect(await screen.findByText('Yangi kodni biroz kutib soʻrang.')).toBeInTheDocument()
    expect(screen.getByLabelText('SMS kod')).toBeInTheDocument()
  })

  it('says an expired code, clears it and offers a new one once the cooldown is over', async () => {
    stubApi({
      'POST /api/cards': BIND,
      'POST /api/cards/confirm': jsonResponse(400, null, 'x', 'SMS_CODE_EXPIRED'),
    })
    setup()
    await toCodeStep()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '999999' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    expect(
      await screen.findByText('SMS kodning muddati tugadi. Kodni qayta yuboring.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('SMS kod')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Kodni qayta yuborish' })).toBeEnabled()
  })

  it('accepts pasted text with extra spaces in the number and the expiry', () => {
    stubApi({})
    setup()
    fireEvent.change(screen.getByLabelText('Karta raqami'), {
      target: { value: '8600  1234  5678  9012' },
    })
    expect(screen.getByLabelText('Karta raqami')).toHaveValue('8600 1234 5678 9012')
    fireEvent.change(screen.getByLabelText('Amal qilish muddati (OO/YY)'), {
      target: { value: '12 / 27' },
    })
    expect(screen.getByLabelText('Amal qilish muddati (OO/YY)')).toHaveValue('12/27')
    expect(screen.getByRole('button', { name: 'Davom etish' })).toBeEnabled()
  })

  it('has no maxLength that would cut a pasted number or expiry', () => {
    stubApi({})
    setup()
    expect(screen.getByLabelText('Karta raqami')).not.toHaveAttribute('maxlength')
    expect(screen.getByLabelText('Amal qilish muddati (OO/YY)')).not.toHaveAttribute('maxlength')
  })

  it('refreshes the cards list even if the sheet was closed before confirm answered', async () => {
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => (release = resolve))
    const api = stubApi({
      'GET /api/cards': [],
      'POST /api/cards': BIND,
      'POST /api/cards/confirm': async () => {
        await gate
        return saved
      },
    })
    configureApiClient({ tokenStore: createMemoryTokenStore() })
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    function Probe() {
      useCards()
      return null
    }
    const tree = (open: boolean) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <Probe />
          <AddCardSheet open={open} onClose={() => {}} onSaved={() => {}} />
        </ToastProvider>
      </QueryClientProvider>
    )
    const view = render(tree(true))
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '111111' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    await vi.waitFor(() => expect(api.calls('POST /api/cards/confirm')).toHaveLength(1))
    const before = api.calls('GET /api/cards').length
    view.rerender(tree(false))
    release()
    await vi.waitFor(() => expect(api.calls('GET /api/cards').length).toBeGreaterThan(before))
  })

  it('never leaks the number, expiry or code', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => {}),
    )
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    stubApi({ 'POST /api/cards': BIND, 'POST /api/cards/confirm': saved })
    const onSaved = vi.fn()
    const { queryClient } = setup({ onSaved })
    await toCodeStep()
    fireEvent.change(screen.getByLabelText('SMS kod'), { target: { value: '111111' } })
    fireEvent.click(screen.getByRole('button', { name: 'Tasdiqlash' }))
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled())

    const secrets = [NUMBER, '1234 5678', '111111']
    const seen = JSON.stringify([
      spies.map((s) => s.mock.calls),
      setItem.mock.calls,
      queryClient
        .getQueryCache()
        .getAll()
        .map((q) => [q.queryKey, q.state.data]),
      queryClient
        .getMutationCache()
        .getAll()
        .map((m) => [m.options.mutationKey, m.state.variables]),
    ])
    for (const secret of secrets) expect(seen).not.toContain(secret)
  })
})
