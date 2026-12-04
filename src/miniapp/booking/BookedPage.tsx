import { CalendarClock, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { formatTime } from '../../shared/format'
import type { Booking } from '../api/bookings'
import { ButtonLink, Card, Header, Screen } from '../components'
import { formatLongDate, formatMoney } from '../format'
import { RefundLine } from '../bookings/RefundLine'
import { bookingWhen, isAhead } from '../bookings/when'

/**
 * "Broningiz tasdiqlandi!" — the booking the checkout just paid, passed in the route state:
 * what was paid, what is left (when the minimum was chosen), when the game is, and the
 * cancellation deadline.
 */
export function BookedPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const booking = (location.state as { booking?: Booking } | null)?.booking
  if (!booking) return <Navigate to="/games" replace />

  const rows: Array<[string, string]> = [
    [t('booked.paidRow'), formatMoney(booking.paidAmount)],
    ...(booking.remainingAmount > 0
      ? [[t('booked.remainingRow'), formatMoney(booking.remainingAmount)] as [string, string]]
      : []),
    [t('booked.timeRow'), bookingWhen(booking)],
  ]

  return (
    <Screen
      header={
        <Header title={t('booked.headerTitle')} onBack={() => navigate('/', { replace: true })} />
      }
    >
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex flex-col items-center gap-3 pt-2 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-success-soft text-success-text">
            <Check size={40} strokeWidth={3} aria-hidden />
          </span>
          <h2 className="text-3xl font-bold text-primary">{t('booked.title')}</h2>
          <p className="text-base text-secondary">
            {t('booked.waiting', { stadium: booking.stadiumName })}
          </p>
        </div>
        <dl className="flex flex-col gap-3 border-t border-border pt-4">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 text-base">
              <dt className="text-secondary">{label}</dt>
              <dd className="text-right font-semibold text-primary tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink to="/games" replace>
          {t('booked.toGames')}
        </ButtonLink>
      </Card>

      {isAhead(booking.cancellationDeadline) ? (
        <p className="flex items-center justify-center gap-2 text-sm text-secondary">
          <CalendarClock size={16} aria-hidden />
          {t('booked.deadline', {
            date: formatLongDate(booking.cancellationDeadline),
            time: formatTime(booking.cancellationDeadline),
          })}
        </p>
      ) : (
        <RefundLine booking={booking} />
      )}

      <ButtonLink to="/" replace variant="ghost">
        {t('booked.home')}
      </ButtonLink>
    </Screen>
  )
}
