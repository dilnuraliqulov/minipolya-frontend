import { describe, expect, it } from 'vitest'
import { ApiError } from '../../shared/api'
import i18n from '../i18n'
import {
  declineMessageKey,
  errorMessage,
  errorMessageKey,
  errorTone,
  isCardPaymentsRefusal,
  isDeclineKey,
  isUnclearPaymentError,
} from './errors'

describe('errorMessageKey — the one mapping from backend errors to our text', () => {
  it.each([
    [new ApiError('Network request failed', 0), 'errors.network'],
    [new ApiError('Internal server error', 500), 'errors.server'],
    // A proxy's 502 has no outcome to tell; only the backend's own message means "provider down".
    [new ApiError('Bad Gateway', 502), 'errors.server'],
    [
      new ApiError(
        "To'lov tizimi vaqtincha ishlamayapti. Birozdan so'ng qayta urinib ko'ring",
        502,
      ),
      'errors.providerUnavailable',
    ],
    [new ApiError('x', 202, 'PAYMENT_PENDING'), 'errors.paymentPending'],
    [new ApiError('This game already has an opponent', 400), 'errors.hasOpponent'],
    [
      new ApiError(
        "Only the joining team's leader can join a team game, with their team and a card",
        403,
      ),
      'errors.onlyLeaderJoins',
    ],
    // The owner's remainder marks (design E5–E7).
    [new ApiError('You do not own this stadium', 403), 'errors.notYourStadium'],
    [new ApiError('Already paid', 409), 'errors.alreadyPaid'],
    [new ApiError('This booking has no part payment to complete', 409), 'errors.nothingToMark'],
    [new ApiError('This booking has no part payment to complete', 400), 'errors.nothingToMark'],
    [
      new ApiError('A payment for this booking is being processed', 409),
      'errors.cardPaymentInFlight',
    ],
    [new ApiError('Only an admin can change this mark', 409), 'errors.markAdminOnly'],
    [new ApiError('This booking has no remainder mark', 409), 'errors.noMark'],
    [new ApiError('x', 400, 'CARD_NOT_SUPPORTED'), 'errors.cardNotSupported'],
    [new ApiError('x', 400, 'CARD_EXPIRY_INVALID'), 'errors.cardExpiryInvalid'],
    [new ApiError('x', 400, 'CARD_EXPIRED'), 'errors.cardExpired'],
    [new ApiError('x', 400, 'SMS_CODE_WRONG'), 'errors.smsCodeWrong'],
    [new ApiError('x', 400, 'SMS_CODE_EXPIRED'), 'errors.smsCodeExpired'],
    [new ApiError('x', 400, 'SMS_RESEND_TOO_EARLY'), 'errors.smsResendTooEarly'],
    [new ApiError('x', 400, 'SMS_RESEND_UNAVAILABLE'), 'errors.smsResendUnavailable'],
    [new ApiError('x', 400, 'BINDING_NOT_FOUND'), 'errors.bindingNotFound'],
    [new ApiError('x', 400, 'CARD_BINDING_FAILED'), 'errors.cardBindingFailed'],
    // R44 (requested): a decline that says why.
    [new ApiError('x', 400, 'CARD_DECLINED'), 'errors.cardDeclined'],
    [new ApiError('x', 400, 'INSUFFICIENT_FUNDS'), 'errors.insufficientFunds'],
    [new ApiError('x', 400, 'WRONG_OTP'), 'errors.wrongOtp'],
    // A card the player already has (POST /api/cards, 409).
    [
      new ApiError('Bu karta allaqachon qoʻshilgan', 409, 'CARD_ALREADY_ADDED'),
      'errors.cardAlreadyAdded',
    ],
    // The stadium's owner cannot be paid yet: a 502 with its own message, never a decline.
    [
      new ApiError('Maydon egasi toʻlov qabul qilishga hali ulanmagan', 502),
      'errors.ownerNotConnected',
    ],
    [new ApiError('Authentication required', 401), 'errors.session'],
    [new ApiError('Session ended', 401, 'TOKEN_REVOKED'), 'errors.session'],
    [new ApiError('Account is blocked', 403), 'errors.blocked'],
    [new ApiError('x', 403, 'ACCOUNT_BLOCKED'), 'errors.blocked'],
    [new ApiError('Access denied', 403), 'errors.forbidden'],
    [new ApiError('Bu sizning maydoningiz', 403, 'OWN_STADIUM'), 'errors.ownStadium'],
    [new ApiError('User not found', 404), 'errors.notFound'],
    [new ApiError('name: must be between 1 and 120 characters', 400), 'errors.invalid'],
    [new ApiError('Data conflict', 409), 'errors.conflict'],
    [new ApiError('You have already reviewed this stadium', 400), 'errors.alreadyReviewed'],
    [
      new ApiError('You can only review a stadium you have played at', 400),
      'errors.reviewNotPlayed',
    ],
    [
      new ApiError('Card payment was declined; the game is still looking for an opponent', 400),
      'errors.cardDeclined',
    ],
    [
      new ApiError('Card payment was declined; the game was not created', 400),
      'errors.cardDeclined',
    ],
    [
      new ApiError('Card payment was declined; the remainder is still owed', 400),
      'errors.cardDeclined',
    ],
    [
      new ApiError("O'yin boshlanishiga 3 soatdan kam qoldi, qo'shilib bo'lmaydi", 400),
      'errors.tooLate',
    ],
    [
      new ApiError(
        'The card payment is still being confirmed; the remainder will be marked paid once it is',
        400,
      ),
      'errors.paymentConfirming',
    ],
    [new ApiError('Juda koʻp', 429, 'TOO_MANY_ATTEMPTS'), 'errors.tooMany'],
  ] as const)('%s → %s', (error, key) => {
    expect(errorMessageKey(error)).toBe(key)
  })

  it('shows the backend own words for a 403 it has no text for, not a generic "no permission"', () => {
    expect(errorMessage(new ApiError('This card does not belong to you', 403))).toBe(
      'This card does not belong to you',
    )
    // A 403 with its own text keeps it: the owner's own pitch, a blocked account.
    expect(errorMessage(new ApiError('Bu sizning maydoningiz', 403, 'OWN_STADIUM'))).toBe(
      'Bu sizning maydoningiz. Uni band qilish uchun ega rejimida qoʻlda bron qoʻshing.',
    )
    expect(errorMessage(new ApiError('Account is blocked', 403))).toBe(i18n.t('errors.blocked'))
    // A 403 with no message at all still says something.
    expect(errorMessage(new ApiError('', 403))).toBe('Bu amalga ruxsatingiz yoʻq.')
  })

  it('shows "the payment system is down" as a warning, never like a declined card', () => {
    const down = new ApiError(
      "To'lov tizimi vaqtincha ishlamayapti. Birozdan so'ng qayta urinib ko'ring",
      502,
    )
    expect(errorTone(errorMessageKey(down))).toBe('warning')
    expect(isUnclearPaymentError(down)).toBe(false)
    expect(errorMessage(down)).toBe(
      'Toʻlov tizimi vaqtincha ishlamayapti. Birozdan soʻng urinib koʻring.',
    )
    expect(errorTone('errors.cardDeclined')).toBe('danger')
  })

  it('shows "the owner cannot be paid yet" as a warning: nothing was taken, not a decline', () => {
    const owner = new ApiError('Maydon egasi toʻlov qabul qilishga hali ulanmagan', 502)
    expect(errorTone(errorMessageKey(owner))).toBe('warning')
    expect(isUnclearPaymentError(owner)).toBe(false)
    expect(isDeclineKey(errorMessageKey(owner))).toBe(false)
  })

  it.each([
    [
      'CARD_PAYMENTS_DISABLED',
      'errors.cardPaymentsDisabled',
      {
        uz: 'Karta orqali toʻlov hozircha oʻchirilgan. Pul yechilmadi — keyinroq urinib koʻring.',
        ru: 'Оплата картой временно отключена. Деньги не списаны — попробуйте позже.',
        en: 'Card payments are switched off for now. Nothing was charged — please try again later.',
      },
    ],
    [
      'OWNER_NOT_READY',
      'errors.ownerNotReady',
      {
        uz: 'Bu maydon hozircha karta orqali toʻlov qabul qila olmaydi. Pul yechilmadi — keyinroq urinib koʻring.',
        ru: 'Эта площадка пока не может принимать оплату картой. Деньги не списаны — попробуйте позже.',
        en: 'This pitch cannot take card payments yet. Nothing was charged — please try again later.',
      },
    ],
  ] as const)(
    '409 %s: its own text in uz/ru/en, a warning, never "slot taken" or unclear',
    async (code, key, texts) => {
      const error = new ApiError('Backend prose', 409, code)
      expect(errorMessageKey(error)).toBe(key)
      expect(errorTone(key)).toBe('warning')
      expect(isCardPaymentsRefusal(error)).toBe(true)
      expect(isUnclearPaymentError(error)).toBe(false)
      expect(isDeclineKey(key)).toBe(false)
      for (const [language, text] of Object.entries(texts)) {
        await i18n.changeLanguage(language)
        expect(errorMessage(error)).toBe(text)
      }
      await i18n.changeLanguage('uz')
    },
  )

  it('a plain 409 is not a card-payments refusal', () => {
    expect(isCardPaymentsRefusal(new ApiError('Slot taken', 409))).toBe(false)
    expect(isCardPaymentsRefusal(new ApiError('x', 409, 'PHONE_REQUIRED'))).toBe(false)
  })

  it('a wrong confirmation code is a decline the player may retry', () => {
    expect(declineMessageKey('WRONG_OTP')).toBe('errors.wrongOtp')
    expect(isDeclineKey('errors.wrongOtp')).toBe(true)
  })

  it('never offers to pay again after 202 PAYMENT_PENDING', () => {
    expect(isUnclearPaymentError(new ApiError('x', 202, 'PAYMENT_PENDING'))).toBe(true)
  })

  it('maps every add-stadium rule and photo message (backend StadiumRules) to its text', () => {
    const cases: Array<[string, number, string]> = [
      ['name must be between 3 and 150 characters', 400, 'errors.nameLength'],
      ['address must be between 5 and 300 characters', 400, 'errors.addressLength'],
      ['district is required', 400, 'errors.districtRequired'],
      ['Invalid district', 400, 'errors.districtRequired'],
      ['phone must be in the format +998XXXXXXXXX', 400, 'errors.phoneFormat'],
      ['description must be at most 500 characters', 400, 'errors.descriptionLength'],
      ['landmark must be at most 150 characters', 400, 'errors.landmarkLength'],
      ['latitude and longitude are required', 400, 'errors.locationRequired'],
      ['Send both latitude and longitude', 400, 'errors.locationRequired'],
      ['Location must be inside Uzbekistan', 400, 'errors.outsideUzbekistan'],
      ["pricePerHour must be between 10 000 and 5 000 000 so'm", 400, 'errors.priceRange'],
      ['openTime and closeTime must be on the hour', 400, 'errors.onTheHour'],
      [
        'closeTime must be after openTime; closing after midnight is not supported',
        400,
        'errors.hoursOrder',
      ],
      ['Image is too large', 400, 'errors.imageTooLarge'],
      ['Unsupported image type', 400, 'errors.imageType'],
      ['File too large', 413, 'errors.fileTooLarge'],
    ]
    for (const [message, status, key] of cases) {
      expect(errorMessageKey(new ApiError(message, status))).toBe(key)
    }
    expect(i18n.t('errors.fileTooLarge')).toContain('5 MB')
  })

  it('treats anything that is not an ApiError as unknown', () => {
    expect(errorMessageKey(new Error('boom'))).toBe('errors.unknown')
    expect(errorMessageKey(undefined)).toBe('errors.unknown')
  })

  it('never shows the backend prose', () => {
    const text = errorMessage(new ApiError('Slot is already booked', 409))
    expect(text).not.toContain('Slot is already booked')
    expect(text).toBe(i18n.t('errors.conflict'))
  })
})
