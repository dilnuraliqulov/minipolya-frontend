import { CalendarCheck, Shield, Swords, type LucideIcon } from 'lucide-react'
import type { ParseKeys } from 'i18next'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageFlag } from '../../shared/flags'
import { errorMessage } from '../api/errors'
import { BottomBar, Button, cx, LogoMark, Screen, useToast } from '../components'
import { LANGUAGES, type Language } from '../i18n'
import { useSessionState } from '../auth/sessionContext'
import { LANGUAGE_LABEL_KEYS } from '../profile/labels'
import { useUpdateLanguage } from '../profile/queries'
import { useSplashDone } from '../splash'
import { getStartParam } from '../telegram'
import { startRoute } from '../telegram/startRoute'
import { markWelcomeSeen, welcomeSeen } from './seen'

const POINTS: Array<{ icon: LucideIcon; title: ParseKeys; text: ParseKeys }> = [
  { icon: CalendarCheck, title: 'welcome.bookTitle', text: 'welcome.bookText' },
  { icon: Swords, title: 'welcome.teamTitle', text: 'welcome.teamText' },
  { icon: Shield, title: 'welcome.payTitle', text: 'welcome.payText' },
]

/**
 * An account this young is a newcomer's. The backend fills the first name from Telegram at
 * the very first sign-in, so a missing name cannot tell a newcomer; the account's own
 * `createdAt` can. A day lets someone who opened the bot and came back later still be greeted,
 * and keeps everyone who used the app before this screen from meeting it out of the blue.
 */
const NEWCOMER_MS = 24 * 60 * 60_000

function isNewcomer(createdAt: string | undefined, now = Date.now()): boolean {
  const created = createdAt ? Date.parse(createdAt) : NaN
  return Number.isFinite(created) && now - created < NEWCOMER_MS
}

/**
 * "Xush kelibsiz", once per device, before the first Bosh sahifa: what MiniPolya does and the
 * language to use it in. Only for a newcomer (an account under a day old) on a plain launch;
 * a launch from an invite link goes straight to its screen.
 */
export function WelcomeGate({ children }: { children: ReactNode }) {
  const state = useSessionState()
  const [show, setShow] = useState(
    () =>
      !welcomeSeen() &&
      state.status === 'ready' &&
      isNewcomer(state.user.createdAt) &&
      startRoute(getStartParam()) === null,
  )
  if (!show) return <>{children}</>
  return (
    <WelcomeScreen
      onStart={() => {
        markWelcomeSeen()
        setShow(false)
      }}
    />
  )
}

export function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const { t, i18n } = useTranslation()
  const toast = useToast()
  const update = useUpdateLanguage()
  useSplashDone()
  const current = (LANGUAGES as readonly string[]).includes(i18n.language)
    ? (i18n.language as Language)
    : 'uz'

  const choose = (language: Language) => {
    if (language === current) return
    update.mutate(language, { onError: (error) => toast.show(errorMessage(error), 'danger') })
  }

  return (
    <Screen
      className="justify-center"
      header={<div className="tg-fullscreen:h-(--tg-content-top)" />}
      footer={
        <BottomBar>
          <Button haptic onClick={onStart}>
            {t('welcome.start')}
          </Button>
        </BottomBar>
      }
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-18 items-center justify-center rounded-3xl bg-accent-soft">
          <LogoMark size={44} />
        </span>
        <h1 className="text-4xl font-bold text-primary">{t('welcome.title')}</h1>
        <p className="text-md text-secondary">{t('welcome.text')}</p>
      </div>

      <ul className="flex flex-col gap-4 py-2">
        {POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-link">
              <Icon size={20} aria-hidden />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-md font-semibold text-primary">{t(title)}</span>
              <span className="text-sm text-secondary">{t(text)}</span>
            </span>
          </li>
        ))}
      </ul>

      <div role="radiogroup" aria-labelledby="welcome-language" className="flex flex-col gap-2">
        <p id="welcome-language" className="text-sm font-medium text-secondary">
          {t('welcome.language')}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGES.map((language) => {
            const checked = language === current
            return (
              <button
                key={language}
                type="button"
                role="radio"
                aria-checked={checked}
                disabled={update.isPending}
                onClick={() => choose(language)}
                className={cx(
                  'flex min-h-11 items-center justify-center gap-2 rounded-xl border text-base transition-colors',
                  checked
                    ? 'border-accent bg-accent-soft font-semibold text-link-text'
                    : 'border-border bg-surface text-primary',
                )}
              >
                <LanguageFlag language={language} />
                {t(LANGUAGE_LABEL_KEYS[language])}
              </button>
            )
          })}
        </div>
      </div>
    </Screen>
  )
}
