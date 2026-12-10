import { Banknote, CircleCheck, CreditCard, ReceiptText } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { remainderState } from '../../shared/payments/remainder'
import type { Booking } from '../api/bookings'
import { Badge, Card } from '../components'
import { formatMoney } from '../format'

/**
 * The design's "Toʻlov" card, straight from the booking: Maydon ijarasi · Xizmat haqi
 * (on bookings made under the service-fee model) · Jami · Toʻlandi · Qolgan — and how it was
 * settled (E10): "Toʻliq toʻlangan", or "Maydonda naqd toʻlangan" when cash arrived at the
 * pitch. The fiscal receipt ("Chek") is linked when ATMOS issued one.
 *
 * While a card payment of it is still being checked (`paymentState === 'processing'`) the
 * outstanding amount is badged "Toʻlov tekshirilmoqda" rather than "Toʻlanmagan": nothing is
 * known to be unpaid yet, and the money has usually already left the card — ATMOS answers
 * the confirmation with a connection error for payments it has in fact taken. Before the game
 * the rest reads "Oʻyin kuni toʻlanadi" — it is due then, nothing is late. The page polls
 * while that lasts (`useBooking`), so the badge resolves by itself.
 */
export function PaymentSummary({ booking, children }: { booking: Booking; children?: ReactNode }) {
  const { t } = useTranslation()
  const state = remainderState(booking)
  const settled = state === 'paidInFull' || state === 'cashReceived'
  // A cancelled or expired booking owes nothing, whatever remainingAmount says.
  const ended = booking.status === 'expired' || booking.status.startsWith('cancelled')
  const owes = booking.remainingAmount > 0 && !ended
  // Only where nothing else on the page says it: remainderState is null for a booking still
  // waiting for its first payment, which is the case with no remainder card above it.
  const checking = booking.paymentState === 'processing' && !ended && state === null
  const cash = booking.paidInCash ?? 0
  // A deposit with the game still ahead: the rest is simply due on the day, not overdue.
  // "Toʻlanmagan" is kept for a game already played, or the owner's own "not paid" mark.
  const dueOnDay = state === 'remainder' && booking.status === 'confirmed'
  return (
    <Card className="flex flex-col gap-3 p-4" role="region" aria-labelledby="booking-payment">
      <h3
        id="booking-payment"
        className="flex items-center gap-2 text-lg font-semibold text-primary"
      >
        <CreditCard size={18} className="text-link" aria-hidden />
        {t('booking.payment')}
      </h3>
      <dl className="flex flex-col gap-2 text-base">
        {booking.pitchPrice !== undefined && booking.serviceFee !== undefined && (
          <>
            <div className="flex justify-between gap-3">
              <dt className="text-secondary">{t('booking.pitchRental')}</dt>
              <dd className="text-primary tabular-nums">{formatMoney(booking.pitchPrice)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-secondary">{t('checkout.serviceFee')}</dt>
              <dd className="text-primary tabular-nums">{formatMoney(booking.serviceFee)}</dd>
            </div>
          </>
        )}
        <div className="flex justify-between gap-3">
          <dt
            className={
              booking.serviceFee !== undefined ? 'font-semibold text-primary' : 'text-secondary'
            }
          >
            {booking.serviceFee !== undefined ? t('checkout.total') : t('booking.price')}
          </dt>
          <dd
            className={
              booking.serviceFee !== undefined
                ? 'font-semibold text-primary tabular-nums'
                : 'text-primary tabular-nums'
            }
          >
            {formatMoney(booking.price)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-secondary">{t('booking.paid')}</dt>
          <dd className="flex items-center gap-1 text-primary">
            {formatMoney(booking.paidAmount)}
            {settled && <CircleCheck size={16} className="text-success-text" aria-hidden />}
          </dd>
        </div>
        {owes ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-secondary">{t('booking.remaining')}</dt>
            <dd className="flex items-center gap-2 font-semibold text-primary">
              {formatMoney(booking.remainingAmount)}
              <Badge tone={checking || dueOnDay ? 'neutral' : 'warning'}>
                {checking
                  ? t('checkout.checkingTitle')
                  : dueOnDay
                    ? t('booking.dueOnGameDay')
                    : t('booking.unpaid')}
              </Badge>
            </dd>
          </div>
        ) : (
          state === 'paidInFull' && (
            <div className="flex justify-end">
              <Badge tone="success">{t('booking.paidInFull')}</Badge>
            </div>
          )
        )}
      </dl>
      {state === 'cashReceived' && (
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 rounded-xl bg-success-soft p-3 text-sm font-semibold text-success-text">
            <Banknote size={16} className="shrink-0" aria-hidden />
            {t('booking.paidCash')}
          </p>
          {cash > 0 && cash < booking.paidAmount && (
            <p className="text-sm text-secondary">
              {t('booking.cashSplit', {
                app: formatMoney(booking.paidAmount - cash),
                cash: formatMoney(cash),
              })}
            </p>
          )}
          <p className="text-sm text-secondary">{t('booking.cashNoRefund')}</p>
        </div>
      )}
      {booking.ofdUrl && (
        <a
          href={booking.ofdUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center gap-2 text-md font-semibold text-link"
        >
          <ReceiptText size={18} aria-hidden />
          {t('booking.receipt')}
        </a>
      )}
      {children}
    </Card>
  )
}
