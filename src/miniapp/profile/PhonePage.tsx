import { CircleAlert, Phone, RefreshCw, Send, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { User } from '../api/users'
import { BottomBar, Button, Card, ErrorState, Header, Screen, SkeletonList } from '../components'
import { useGoBack } from '../lib/useGoBack'
import { usePhoneGate } from '../phone/usePhoneGate'
import { useMe } from './queries'

/**
 * Profil → Telefon raqam: the masked number and whether Telegram verified it, and
 * "Raqamni yangilash" — the same Telegram flow as before a booking; the new contact
 * replaces the old one. The number is never typed.
 */
export function PhonePage() {
  const { t } = useTranslation()
  const goBack = useGoBack('/profile')
  const me = useMe()
  const header = <Header title={t('profile.phone')} onBack={goBack} />
  if (me.isPending) {
    return (
      <Screen header={header}>
        <SkeletonList count={2} />
      </Screen>
    )
  }
  if (me.isError) {
    return (
      <Screen header={header}>
        <ErrorState onRetry={() => void me.refetch()} />
      </Screen>
    )
  }
  return <PhoneDetails user={me.data} header={header} />
}

function PhoneDetails({ user, header }: { user: User; header: React.ReactNode }) {
  const { t } = useTranslation()
  const phone = usePhoneGate()
  const has = Boolean(user.maskedPhone)
  const verified = user.phoneVerified === true
  return (
    <Screen
      header={header}
      footer={
        <BottomBar>
          <Button haptic icon={has ? RefreshCw : Send} disabled={phone.busy} onClick={phone.update}>
            {has ? t('phone.updateButton') : t('phone.shareButton')}
          </Button>
        </BottomBar>
      }
    >
      <Card className="flex items-center gap-3 p-4">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-link-text"
        >
          <Phone size={22} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xl font-semibold text-primary tabular-nums">
            {has ? user.maskedPhone : t('phone.none')}
          </p>
          {has &&
            (verified ? (
              <p className="flex items-center gap-1.5 text-sm text-success-text">
                <ShieldCheck size={16} aria-hidden />
                {t('phone.verified')}
              </p>
            ) : (
              <p className="flex items-center gap-1.5 text-sm text-warning-text">
                <CircleAlert size={16} aria-hidden />
                {t('phone.notVerified')}
              </p>
            ))}
        </div>
      </Card>
      <p className="px-1 text-sm text-secondary">{t('phone.pageText')}</p>
      {phone.sheet}
    </Screen>
  )
}
