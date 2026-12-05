import { CircleCheck, CircleX, Clock, CreditCard, type LucideIcon } from 'lucide-react'
import type { ParseKeys } from 'i18next'
import { useTranslation } from 'react-i18next'
import { formatTime } from '../../shared/format'
import type { Booking } from '../api/bookings'
import { Badge, type BadgeTone, ButtonLink, Card } from '../components'
import { formatLongDate, formatMoney } from '../format'
import { openSupport, supportUsername } from '../telegram'

const HEADLINES: Record<string, { icon: LucideIcon; tone: string; key: ParseKeys }> = {
  cancelled_by_user: {
    icon: CircleCheck,
    tone: 'text-success-text',
    key: 'booking.ended.byUser',
  },
  cancelled_by_owner: {
    icon: CircleX,
    tone: 'text-danger-text',
    key: 'booking.ended.byOwner',
  },
  cancelled_opponent_left: {
    icon: CircleX,
    tone: 'text-danger-text',
    key: 'booking.ended.opponentLeft',
  },
  expired: { icon: Clock, tone: 'text-secondary', key: 'booking.ended.expired' },
}

const REFUND: Record<string, { tone: BadgeTone; badge: ParseKeys; text: ParseKeys }> = {
  refunded: {
    tone: 'success',
    badge: 'booking.refund.refunded',
    text: 'booking.refund.refundedText',
  },
  in_progress: {
    tone: 'warning',
    badge: 'booking.refund.inProgress',
    text: 'booking.refund.inProgressText',
  },
  failed: { tone: 'danger', badge: 'booking.refund.failed', text: 'booking.refund.failedText' },
}

/**
 * The top of a cancelled or expired booking: what happened and when, where the money given
 * back stands (`refundState` / `refundTotal`, straight from the API), and the way on — book
 * another hour at this pitch, or find another one when the owner cancelled.
 */
export function EndedSection({ booking }: { booking: Booking }) {
  const { t } = useTranslation()
  const headline = HEADLINES[booking.status] ?? HEADLINES.cancelled_by_user!
  const Icon = headline.icon
  const refund = booking.refundState ? REFUND[booking.refundState] : undefined
  const cardPaid = booking.paidAmount - (booking.paidInCash ?? 0)
  const support = supportUsername()

  return (
    <>
      <Card className="flex flex-col gap-1 p-4">
        <p className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Icon size={20} className={`shrink-0 ${headline.tone}`} aria-hidden />
          {t(headline.key)}
        </p>
        {booking.cancelledAt && (
          <p className="pl-7 text-sm text-secondary">
            {t('booking.ended.at', {
              date: formatLongDate(booking.cancelledAt),
              time: formatTime(booking.cancelledAt),
            })}
          </p>
        )}
        {booking.cancellationReason && (
          <p className="pl-7 text-sm text-secondary">
            {t('booking.cancelReason', { reason: booking.cancellationReason })}
          </p>
        )}
      </Card>

      {refund && booking.refundTotal !== undefined ? (
        <Card className="flex flex-col gap-3 p-4" role="region" aria-labelledby="booking-refund">
          <div className="flex items-center justify-between gap-3">
            <h3 id="booking-refund" className="text-lg font-semibold text-primary">
              {t('booking.refund.title')}
            </h3>
            <Badge tone={refund.tone}>{t(refund.badge)}</Badge>
          </div>
          <p className="text-4xl font-bold text-success-text tabular-nums">
            {formatMoney(booking.refundTotal)}
          </p>
          <p className="text-sm text-secondary">{t(refund.text)}</p>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-base">
            <span className="text-secondary">{t('booking.refund.method')}</span>
            <span className="flex items-center gap-2 font-semibold text-primary">
              <CreditCard size={16} className="text-link" aria-hidden />
              {t('booking.refund.card')}
            </span>
          </div>
        </Card>
      ) : (
        booking.status !== 'expired' &&
        booking.paidAmount > 0 && (
          <p className="rounded-xl bg-surface p-3 text-sm text-secondary">
            {cardPaid > 0 ? t('booking.refund.none') : t('booking.cashNoRefund')}
          </p>
        )
      )}

      {booking.status === 'cancelled_by_owner' ? (
        <ButtonLink to="/">{t('booking.ended.otherPitch')}</ButtonLink>
      ) : (
        <ButtonLink to={`/stadiums/${booking.stadiumId}`}>
          {t('booking.ended.bookAgain')}
        </ButtonLink>
      )}

      {support && (
        <button
          type="button"
          className="flex min-h-11 items-center justify-center text-sm text-secondary"
          onClick={openSupport}
        >
          {t('booking.ended.support')}
        </button>
      )}
    </>
  )
}
