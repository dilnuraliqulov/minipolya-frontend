import { LifeBuoy, Phone, RefreshCw, Send, ShieldCheck, WifiOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BottomSheet, Button, LogoSpinner } from '../components'
import { openSupport, supportUsername } from '../telegram'
import type { PhoneStep } from './usePhoneGate'

interface PhoneSheetProps {
  step: PhoneStep
  /** "Tekshirish" / "Qayta urinish" is looking right now. */
  checking: boolean
  /** BOT_USERNAME is set (runtime config), so the bot can be opened. */
  botLink: boolean
  onShare: () => void
  onOpenBot: () => void
  onCheck: () => void
  onClose: () => void
}

/**
 * The phone flow's bottom sheets, one primary button each. Nothing is shown while
 * Telegram's own popup is open (`requesting`) or when the flow is closed.
 */
export function PhoneSheet({
  step,
  checking,
  botLink,
  onShare,
  onOpenBot,
  onCheck,
  onClose,
}: PhoneSheetProps) {
  const { t } = useTranslation()
  if (step === 'closed' || step === 'requesting') return null

  if (step === 'intro') {
    return (
      <BottomSheet open title={t('phone.introTitle')} onClose={onClose}>
        <Lead icon={Phone}>{t('phone.introText')}</Lead>
        <Private />
        <Actions>
          <Button haptic icon={Send} onClick={onShare}>
            {t('phone.shareAndContinue')}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            {t('phone.later')}
          </Button>
        </Actions>
      </BottomSheet>
    )
  }

  if (step === 'verifying') {
    return (
      <BottomSheet open title={t('phone.verifyingTitle')} onClose={onClose}>
        <div className="flex flex-col items-center gap-3 py-4">
          <LogoSpinner size={44} label={t('phone.verifyingTitle')} />
          <p className="text-center text-base text-secondary">{t('phone.verifyingText')}</p>
        </div>
      </BottomSheet>
    )
  }

  if (step === 'cancelled') {
    return (
      <BottomSheet open title={t('phone.cancelledTitle')} onClose={onClose}>
        <Lead icon={Phone}>{t('phone.cancelledText')}</Lead>
        <Actions>
          <Button haptic onClick={onShare}>
            {t('phone.retry')}
          </Button>
          {botLink && (
            <Button variant="secondary" icon={Send} onClick={onOpenBot}>
              {t('phone.shareInBot')}
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            {t('phone.later')}
          </Button>
        </Actions>
      </BottomSheet>
    )
  }

  if (step === 'waitingBot') {
    return (
      <BottomSheet open title={t('phone.waitingTitle')} onClose={onClose}>
        <ol className="flex flex-col gap-2">
          {(['phone.stepBot', 'phone.stepShare', 'phone.stepReturn'] as const).map((key, index) => (
            <li key={key} className="flex items-center gap-3 text-base text-primary">
              <span
                aria-hidden
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-link-text"
              >
                {index + 1}
              </span>
              {t(key)}
            </li>
          ))}
        </ol>
        <p className="text-sm text-secondary">{t('phone.blockedHint')}</p>
        <Actions>
          {botLink && (
            <Button haptic icon={Send} onClick={onOpenBot} disabled={checking}>
              {t('phone.toBot')}
            </Button>
          )}
          <Button
            variant={botLink ? 'secondary' : 'primary'}
            icon={RefreshCw}
            loading={checking}
            onClick={onCheck}
          >
            {t('phone.check')}
          </Button>
        </Actions>
      </BottomSheet>
    )
  }

  if (step === 'offline') {
    return (
      <BottomSheet open title={t('phone.offlineTitle')} onClose={onClose}>
        <Lead icon={WifiOff}>{t('phone.offlineText')}</Lead>
        <Actions>
          <Button haptic icon={RefreshCw} loading={checking} onClick={onCheck}>
            {t('phone.retry')}
          </Button>
        </Actions>
      </BottomSheet>
    )
  }

  // inUse
  const support = supportUsername()
  return (
    <BottomSheet open title={t('phone.inUseTitle')} onClose={onClose}>
      <Lead icon={Phone}>{t('phone.inUseText')}</Lead>
      {support && (
        <p className="text-sm text-secondary">
          {t('phone.inUseSupport', { support: `@${support}` })}
        </p>
      )}
      <Actions>
        {support && (
          <Button icon={LifeBuoy} onClick={openSupport}>
            {t('phone.writeSupport')}
          </Button>
        )}
        <Button variant={support ? 'ghost' : 'primary'} onClick={onClose}>
          {t('phone.close')}
        </Button>
      </Actions>
    </BottomSheet>
  )
}

function Lead({ icon: Icon, children }: { icon: typeof Phone; children: string }) {
  return (
    <div className="flex gap-3">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-link"
      >
        <Icon size={20} />
      </span>
      <p className="text-base text-primary">{children}</p>
    </div>
  )
}

function Private() {
  const { t } = useTranslation()
  return (
    <p className="flex items-center gap-2 text-sm text-secondary">
      <ShieldCheck size={16} className="shrink-0 text-success-text" aria-hidden />
      {t('phone.private')}
    </p>
  )
}

function Actions({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-2 pt-1">{children}</div>
}
