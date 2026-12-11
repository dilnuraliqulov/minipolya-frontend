import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Clock, MapPin, SearchX } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { isApiError, mediaUrl } from '../../shared/api'
import { formatTime } from '../../shared/format'
import { BOOKINGS_KEY, bookingKey, type Booking } from '../api/bookings'
import { getMyPayments } from '../api/payments'
import type { StadiumDetail } from '../api/stadiums'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  LogoMark,
  RemainderCard,
  Screen,
  SkeletonList,
} from '../components'
import { formatLongDate, formatMoney } from '../format'
import { useGoBack } from '../lib/useGoBack'
import { useCountdown } from '../payment/useCountdown'
import { formatLabel } from '../stadiums/labels'
import { useStadium } from '../stadiums/queries'
import { BookingMoreList, BookingTiles, PaymentProgress, RestMethod } from './BookingActions'
import { BookingStatusBadge } from './BookingStatusBadge'
import { CancelSheet } from './CancelSheet'
import { EndedSection } from './EndedSection'
import { PaymentSummary } from './PaymentSummary'
import { PayRemainderSheet } from './PayRemainderSheet'
import { RefundLine } from './RefundLine'
import { ReviewSection } from './ReviewSection'
import { useBooking } from './queries'
import { bookingDay, bookingSoon, bookingTimeRange, bookingWhen, isAhead, isEnded } from './when'

const CANCELLABLE = new Set(['pending', 'confirmed'])
const LIVE = new Set(['confirmed', 'completed'])
/**
 * A booking still to be played: worth sharing and finding the way to. Not a `pending` one —
 * an unpaid hold that may lapse in minutes is paid first, not shared.
 */
const LIVE_AHEAD = new Set(['confirmed'])

/** Bron: one booking — time and place, payment, pay the rest, cancel. */
export function BookingPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const goBack = useGoBack('/games')
  const booking = useBooking(id)
  const header = <Header title={t('booking.title')} onBack={goBack} />

  if (booking.isPending) {
    return (
      <Screen header={header}>
        <SkeletonList count={3} />
      </Screen>
    )
  }
  if (booking.isError) {
    const notFound =
      isApiError(booking.error) && (booking.error.status === 404 || booking.error.status === 403)
    return (
      <Screen header={header} className="justify-center">
        {notFound ? (
          <EmptyState
            icon={SearchX}
            title={t('booking.notFoundTitle')}
            description={t('booking.notFoundText')}
          />
        ) : (
          <ErrorState onRetry={() => void booking.refetch()} />
        )}
      </Screen>
    )
  }
  return (
    <Screen header={header}>
      <BookingContent booking={booking.data} />
    </Screen>
  )
}

function BookingContent({ booking }: { booking: Booking }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  // The stadium adds photo, district, address and phone; the page works without it.
  const stadium = useStadium(booking.stadiumId).data
  const [sheet, setSheet] = useState<'pay' | 'payPending' | 'cancel' | null>(null)
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: bookingKey(booking.id) })
    void queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
  }
  const owesRest = booking.paymentStatus === 'partially_paid' && LIVE.has(booking.status)
  // A remainder charge still being settled must not be paid a second time.
  const [settling, setSettling] = useState(false)
  // The booking says where its latest card payment stands (paymentState); only a
  // backend older than ccfa4d5 leaves it out, and then the payment rows are read.
  const knowsState = booking.paymentState !== undefined
  const payments = useQuery({
    queryKey: ['payments', 'my'],
    queryFn: () => getMyPayments(0),
    enabled: owesRest && !knowsState,
  })
  const processing = knowsState
    ? booking.paymentState === 'processing'
    : payments.data?.content.some(
        (p) =>
          p.bookingId === booking.id && p.paymentType === 'remainder' && p.status === 'processing',
      )
  const canPayRest = owesRest && !settling && !processing && (knowsState || !payments.isPending)
  const canCancel = CANCELLABLE.has(booking.status)
  const checking =
    settling || processing ? (
      <p className="text-sm text-secondary">
        {t('checkout.checkingTitle')} · {t('checkout.checkingText')}
      </p>
    ) : undefined
  // R28: a pending booking whose card was declined is paid again within its hold.
  // Not while a payment of it is still on its way, and not once the hold is over.
  const hold = useCountdown(booking.expiresAt)
  const canPayPending =
    booking.status === 'pending' &&
    booking.paymentStatus === 'unpaid' &&
    booking.paymentState !== 'processing' &&
    booking.expiresAt !== undefined &&
    !hold.expired
  // The server charges what the first attempt asked for (deposit or in full); that
  // amount is on its payment row, so the button can show it.
  const attempts = useQuery({
    queryKey: ['payments', 'my'],
    queryFn: () => getMyPayments(0),
    enabled: canPayPending,
  })
  const firstAttempt = attempts.data?.content
    .filter((p) => p.bookingId === booking.id && p.paymentType === 'booking' && p.amount > 0)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]

  return (
    <>
      <Head booking={booking} stadium={stadium} />
      {booking.status === 'pending' && booking.expiresAt && (
        <PendingBanner expiresAt={booking.expiresAt} />
      )}
      {isEnded(booking) ? (
        <EndedSection booking={booking} />
      ) : (
        <Details booking={booking} stadium={stadium} />
      )}
      {owesRest &&
        (booking.status === 'confirmed' ? (
          // E10: what is still owed, up top — how far it is paid, and how the rest will be:
          // a saved card now, or cash at the pitch on the day.
          <Card className="flex flex-col gap-4 p-4">
            <section className="flex flex-col gap-3" aria-labelledby="booking-rest">
              <div className="flex flex-col gap-0.5">
                <h3 id="booking-rest" className="text-sm text-secondary">
                  {t('booking.remaining')}
                </h3>
                <p className="text-4xl font-bold text-primary tabular-nums">
                  {formatMoney(booking.remainingAmount)}
                </p>
              </div>
              <PaymentProgress booking={booking} />
            </section>
            <RestMethod
              booking={booking}
              mode="show"
              onPayApp={canPayRest ? () => setSheet('pay') : undefined}
              status={checking}
            />
          </Card>
        ) : (
          // A game already played: the rest is still owed, so paying it is all that is left.
          <RemainderCard
            amount={booking.remainingAmount}
            onPay={canPayRest ? () => setSheet('pay') : undefined}
            status={checking}
          />
        ))}
      {LIVE_AHEAD.has(booking.status) && (
        <>
          <BookingTiles booking={booking} stadium={stadium} />
          <BookingMoreList stadium={stadium} />
        </>
      )}

      <PaymentSummary booking={booking}>
        {canPayPending && (
          <Button haptic onClick={() => setSheet('payPending')}>
            {firstAttempt
              ? t('booking.payRestButton', { amount: formatMoney(firstAttempt.amount) })
              : t('booking.payNow')}
          </Button>
        )}
      </PaymentSummary>

      {booking.status === 'completed' && <ReviewSection booking={booking} />}

      {canCancel && (
        <section className="flex flex-col gap-3" aria-labelledby="booking-rules">
          <h3 id="booking-rules" className="text-lg font-semibold text-primary">
            {t('booking.rules')}
          </h3>
          <p className="text-sm text-secondary">
            {isAhead(booking.cancellationDeadline)
              ? t('booking.rulesDeadline', {
                  date: formatLongDate(booking.cancellationDeadline),
                  time: formatTime(booking.cancellationDeadline),
                })
              : t('checkout.cancelNote', {
                  hours: booking.cancellationPolicy.cancellationHours,
                })}
          </p>
          <RefundLine booking={booking} />
          <Button variant="danger-outline" onClick={() => setSheet('cancel')}>
            {t('booking.cancel')}
          </Button>
        </section>
      )}

      <PayRemainderSheet
        open={sheet === 'pay' || sheet === 'payPending'}
        booking={booking}
        mode={sheet === 'payPending' ? 'pending' : 'rest'}
        amount={firstAttempt?.amount}
        onClose={(outcome) => {
          setSheet(null)
          if (outcome === 'checking') setSettling(true)
          refresh()
          void queryClient.invalidateQueries({ queryKey: ['payments', 'my'] })
        }}
        onPaid={() => {
          setSheet(null)
          refresh()
        }}
      />
      <CancelSheet
        open={sheet === 'cancel'}
        booking={booking}
        onClose={() => setSheet(null)}
        onDone={() => {
          setSheet(null)
          refresh()
        }}
      />
    </>
  )
}

function Head({ booking, stadium }: { booking: Booking; stadium?: StadiumDetail }) {
  const { t } = useTranslation()
  const photo = stadium && [...stadium.photos].sort((a, b) => a.position - b.position)[0]
  const [broken, setBroken] = useState(false)
  const meta = stadium
    ? [
        stadium.district ? t('stadium.districtName', { district: stadium.district }) : null,
        formatLabel(stadium.format),
      ]
        .filter(Boolean)
        .join(' · ')
    : null
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-18 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface text-secondary">
        {photo && !broken ? (
          <img
            src={mediaUrl(photo.url)}
            alt=""
            width={72}
            height={72}
            className="size-full object-cover"
            onError={() => setBroken(true)}
          />
        ) : (
          <LogoMark size={28} className="opacity-40" />
        )}
      </span>
      <div className="flex min-w-0 flex-col items-start gap-1">
        <h2 className="w-full truncate text-2xl font-bold text-primary">{booking.stadiumName}</h2>
        {meta && <p className="text-sm text-secondary">{meta}</p>}
        {isEnded(booking) && <p className="text-sm text-secondary">{bookingWhen(booking)}</p>}
        <BookingStatusBadge status={booking.status} />
      </div>
    </div>
  )
}

function PendingBanner({ expiresAt }: { expiresAt: string }) {
  const { t } = useTranslation()
  const hold = useCountdown(expiresAt)
  return (
    <div className="flex gap-3 rounded-xl bg-warning-soft p-3 text-warning-text">
      <Clock size={18} className="mt-0.5 shrink-0" aria-hidden />
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-semibold">
          {t('booking.pendingBanner', { time: formatTime(expiresAt) })}
        </p>
        <p>
          {hold.expired
            ? t('checkout.holdExpired')
            : t('booking.pendingLeft', { left: hold.label })}
        </p>
      </div>
    </div>
  )
}

function Details({ booking, stadium }: { booking: Booking; stadium?: StadiumDetail }) {
  const { t } = useTranslation()
  const soon = bookingSoon(booking)
  return (
    <Card className="flex flex-col gap-4 p-4">
      <dl className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-secondary">{t('booked.dateLabel')}</dt>
          <dd className="flex flex-wrap items-center gap-x-2 gap-y-1 text-md font-semibold text-primary">
            {bookingDay(booking)}
            {soon && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-link-text">
                {soon}
              </span>
            )}
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-secondary">{t('booked.timeLabel')}</dt>
          <dd className="text-md font-semibold text-primary tabular-nums">
            {bookingTimeRange(booking)}
          </dd>
        </div>
      </dl>
      {stadium?.address && (
        <p className="flex items-start gap-2 border-t border-border pt-4 text-base text-primary">
          <MapPin size={18} className="mt-0.5 shrink-0 text-link" aria-hidden />
          {stadium.address}
        </p>
      )}
    </Card>
  )
}
