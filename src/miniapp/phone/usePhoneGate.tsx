import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { API_CODES, isApiError } from '../../shared/api'
import { getMe, sharePhone, type User } from '../api/users'
import { useToast } from '../components'
import { ME_KEY } from '../profile/queries'
import {
  getTelegramWebApp,
  haptic,
  openTelegramLink,
  sharePhoneBotLink,
  type RequestContactResult,
} from '../telegram'
import { PhoneSheet } from './PhoneSheet'

/** After the user shares: look for the verified phone this often, for this long. */
export const VERIFY_POLL_MS = 1_000
export const VERIFY_TIMEOUT_MS = 15_000
/** On "Raqam hali kelmadi": keep looking in the background this often, for this long. */
export const BACKGROUND_POLL_MS = 2_000
export const BACKGROUND_TIMEOUT_MS = 30_000
/** The first Telegram version with `WebApp.requestContact`. */
export const REQUEST_CONTACT_VERSION = '6.9'

/**
 * Where the phone flow stands.
 * - `closed` — nothing shown.
 * - `intro` — "Raqamingiz kerak" (screen 1, for screens without their own note).
 * - `requesting` — Telegram's own popup is open; the sheet is hidden.
 * - `verifying` — "Raqam tasdiqlanmoqda…": the contact was shared, waiting for the backend.
 * - `cancelled` — the user said no in Telegram's popup.
 * - `waitingBot` — "Raqam hali kelmadi": timed out, or a Telegram older than 6.9; go to the bot.
 * - `offline` — no internet while checking; polling stopped.
 * - `inUse` — the number belongs to another account (409 PHONE_IN_USE).
 */
export type PhoneStep =
  'closed' | 'intro' | 'requesting' | 'verifying' | 'cancelled' | 'waitingBot' | 'offline' | 'inUse'

type Check = 'done' | 'missing' | 'offline'

export interface PhoneGate {
  /**
   * Runs `proceed` straight away when the user has a verified phone; otherwise shows
   * "Raqamingiz kerak" and runs it once the phone is verified — the same call, with
   * the same slot and options, nothing typed again.
   */
  require: (proceed: () => void) => Promise<void>
  /** Skips the intro: the screen already says why (the checkout's note). */
  share: (proceed: () => void) => void
  /** Profil → "Raqamni yangilash": the same flow, done when the phone changes. */
  update: () => void
  /**
   * The API answered 409 PHONE_REQUIRED: the flow starts again once, then `retry` runs.
   * A second PHONE_REQUIRED after that only says so — it never loops.
   */
  phoneRequired: (retry: () => void) => void
  /** True while the flow is open: disable the button that started it (one popup only). */
  busy: boolean
  step: PhoneStep
  /** Render this once on the screen. */
  sheet: ReactNode
}

/**
 * The one place the Mini App asks for the phone — only when an action needs it (a
 * booking, a team game, owner registration) or from Profil. Never typed: Telegram's
 * `requestContact` shares the user's own contact with the bot, which saves it as
 * verified; the signed answer Telegram hands back is also posted straight to the
 * backend when there is one. Then `GET /api/users/me` is polled until `phoneVerified`
 * and the original action runs again by itself.
 */
export function usePhoneGate(): PhoneGate {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [step, setStep] = useState<PhoneStep>('closed')
  const [checking, setChecking] = useState(false)

  const pending = useRef<(() => void) | null>(null)
  /** Bumped by every new flow and by closing: callbacks of an older one do nothing. */
  const generation = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  const mode = useRef<'gate' | 'update'>('gate')
  const phoneBefore = useRef<string | undefined>(undefined)
  const restarted = useRef(false)
  const stepRef = useRef<PhoneStep>('closed')
  /** Every step change goes through here, so callbacks read the current step. */
  const go = useCallback((next: PhoneStep) => {
    stepRef.current = next
    setStep(next)
  }, [])

  const stopPolling = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = undefined
  }, [])

  useEffect(
    () => () => {
      generation.current += 1
      window.clearTimeout(timer.current)
    },
    [],
  )

  const isDone = useCallback((user: User) => {
    if (!user.phoneVerified) return false
    return mode.current === 'gate' || user.phone !== phoneBefore.current
  }, [])

  const finish = useCallback(
    (user: User) => {
      generation.current += 1
      stopPolling()
      queryClient.setQueryData(ME_KEY, user)
      setChecking(false)
      go('closed')
      haptic.success()
      if (mode.current === 'update') toast.show(t('phone.updated'))
      const proceed = pending.current
      pending.current = null
      proceed?.()
    },
    [go, queryClient, stopPolling, t, toast],
  )

  /** One look at GET /api/users/me; finishes the flow when the phone is there. */
  const check = useCallback(
    async (gen: number): Promise<Check | 'stale'> => {
      let user: User
      try {
        user = await getMe()
      } catch (error) {
        if (gen !== generation.current) return 'stale'
        return isApiError(error) && error.isNetworkError ? 'offline' : 'missing'
      }
      if (gen !== generation.current) return 'stale'
      if (isDone(user)) {
        finish(user)
        return 'done'
      }
      return 'missing'
    },
    [finish, isDone],
  )

  /** Looks every `everyMs` until `forMs` has passed; then `onTimeout`. Offline stops it. */
  const poll = useCallback(
    (gen: number, everyMs: number, forMs: number, onTimeout: () => void) => {
      stopPolling()
      const deadline = Date.now() + forMs
      const tick = async () => {
        const result = await check(gen)
        if (result === 'done' || result === 'stale') return
        if (result === 'offline') {
          stopPolling()
          go('offline')
          return
        }
        if (Date.now() >= deadline) {
          timer.current = undefined
          onTimeout()
          return
        }
        timer.current = window.setTimeout(() => void tick(), everyMs)
      }
      timer.current = window.setTimeout(() => void tick(), everyMs)
    },
    [go, check, stopPolling],
  )

  /** "Raqam hali kelmadi": the bot is the way now; keep looking quietly for a while. */
  const waitForBot = useCallback(
    (gen: number) => {
      go('waitingBot')
      poll(gen, BACKGROUND_POLL_MS, BACKGROUND_TIMEOUT_MS, () => undefined)
    },
    [go, poll],
  )

  /** The signed contact Telegram handed back, saved directly; null = poll instead. */
  const postSigned = useCallback(
    async (gen: number, signed: string): Promise<'done' | 'poll' | 'stop'> => {
      try {
        const user = await sharePhone(signed)
        if (gen !== generation.current) return 'stop'
        if (isDone(user)) {
          finish(user)
          return 'done'
        }
        return 'poll'
      } catch (error) {
        if (gen !== generation.current) return 'stop'
        if (isApiError(error) && error.code === API_CODES.phoneInUse) {
          haptic.error()
          go('inUse')
          return 'stop'
        }
        if (isApiError(error) && error.isNetworkError) {
          go('offline')
          return 'stop'
        }
        // Not verifiable here (an unexpected answer): the bot has the same contact.
        return 'poll'
      }
    },
    [go, finish, isDone],
  )

  const verify = useCallback(
    async (gen: number, result: RequestContactResult | undefined) => {
      go('verifying')
      const signed = typeof result?.response === 'string' ? result.response : ''
      if (signed) {
        const outcome = await postSigned(gen, signed)
        if (outcome !== 'poll') return
      }
      poll(gen, VERIFY_POLL_MS, VERIFY_TIMEOUT_MS, () => waitForBot(gen))
    },
    [go, poll, postSigned, waitForBot],
  )

  /** Telegram's popup (6.9+), or straight to the bot on an older client. */
  const ask = useCallback(() => {
    if (stepRef.current === 'requesting' || stepRef.current === 'verifying') return
    generation.current += 1
    const gen = generation.current
    stopPolling()
    const webApp = getTelegramWebApp()
    if (!webApp?.requestContact || !webApp.isVersionAtLeast(REQUEST_CONTACT_VERSION)) {
      waitForBot(gen)
      return
    }
    go('requesting')
    webApp.requestContact((shared, result) => {
      if (gen !== generation.current) return
      if (!shared) {
        go('cancelled')
        return
      }
      void verify(gen, result)
    })
  }, [go, stopPolling, verify, waitForBot])

  const openBot = useCallback(() => {
    const link = sharePhoneBotLink()
    if (!link) return
    generation.current += 1
    openTelegramLink(link)
    waitForBot(generation.current)
  }, [waitForBot])

  /** "Tekshirish", or "Qayta urinish" after going offline: one look, then wait for the bot. */
  const recheck = useCallback(async () => {
    generation.current += 1
    const gen = generation.current
    stopPolling()
    setChecking(true)
    const result = await check(gen)
    if (gen !== generation.current) return
    setChecking(false)
    if (result === 'offline') go('offline')
    else if (result === 'missing') waitForBot(gen)
  }, [go, check, stopPolling, waitForBot])

  const close = useCallback(() => {
    generation.current += 1
    stopPolling()
    pending.current = null
    setChecking(false)
    go('closed')
  }, [go, stopPolling])

  // Back from the bot chat (or any other app): look again at once.
  useEffect(() => {
    if (step !== 'waitingBot') return
    const onReturn = () => {
      if (document.visibilityState === 'hidden') return
      const gen = generation.current
      void check(gen).then((result) => {
        if (result === 'offline' && gen === generation.current) {
          stopPolling()
          go('offline')
        }
      })
    }
    document.addEventListener('visibilitychange', onReturn)
    window.addEventListener('focus', onReturn)
    return () => {
      document.removeEventListener('visibilitychange', onReturn)
      window.removeEventListener('focus', onReturn)
    }
  }, [go, step, check, stopPolling])

  const start = useCallback(
    (proceed: (() => void) | null, intro: boolean, flowMode: 'gate' | 'update') => {
      if (stepRef.current !== 'closed') return
      mode.current = flowMode
      phoneBefore.current = queryClient.getQueryData<User>(ME_KEY)?.phone
      pending.current = proceed
      if (intro) {
        go('intro')
      } else {
        ask()
      }
    },
    [go, ask, queryClient],
  )

  const require = useCallback(
    async (proceed: () => void) => {
      if (stepRef.current !== 'closed') return
      restarted.current = false
      let user: User | undefined
      try {
        user = await queryClient.ensureQueryData({ queryKey: ME_KEY, queryFn: getMe })
      } catch {
        user = undefined
      }
      // Unknown (the profile did not load): let the backend decide; PHONE_REQUIRED comes back.
      if (!user || user.phoneVerified !== false) return proceed()
      start(proceed, true, 'gate')
    },
    [queryClient, start],
  )

  const share = useCallback(
    (proceed: () => void) => {
      restarted.current = false
      start(proceed, false, 'gate')
    },
    [start],
  )

  const update = useCallback(() => start(null, false, 'update'), [start])

  const phoneRequired = useCallback(
    (retry: () => void) => {
      void queryClient.invalidateQueries({ queryKey: ME_KEY })
      if (restarted.current) {
        toast.show(t('errors.phoneRequired'), 'danger')
        return
      }
      restarted.current = true
      start(retry, true, 'gate')
    },
    [queryClient, start, t, toast],
  )

  const sheet = (
    <PhoneSheet
      step={step}
      checking={checking}
      botLink={sharePhoneBotLink() !== null}
      onShare={ask}
      onOpenBot={openBot}
      onCheck={() => void recheck()}
      onClose={close}
    />
  )

  return { require, share, update, phoneRequired, busy: step !== 'closed', step, sheet }
}
