import { useQueryClient } from '@tanstack/react-query'
import { BellRing, CalendarClock, CircleCheck, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { mediaUrl } from '../../shared/api'
import { formatTime } from '../../shared/format'
import { BOOKINGS_KEY, bookingKey, type Booking } from '../api/bookings'
import type { StadiumDetail } from '../api/stadiums'
import { BottomSheet, ButtonLink, Card, Header, Screen } from '../components'
import { formatLongDate, formatMoney } from '../format'
import {
  BookingMoreList,
  BookingTiles,
  PaymentProgress,
  RestMethod,
} from '../bookings/BookingActions'
import { CancelSheet } from '../bookings/CancelSheet'
import { PayRemainderSheet } from '../bookings/PayRemainderSheet'
import { useBooking } from '../bookings/queries'
import { RefundLine } from '../bookings/RefundLine'
import { bookingDay, bookingTimeRange, isAhead } from '../bookings/when'
import { useStadium } from '../stadiums/queries'

/**
 * The backend's ReminderJob messages a confirmed booking in the Telegram bot about two hours
 * before it starts, looking at starts 1.5–2.5 hours ahead every 30 minutes. A booking
 * starting sooner than that is never reminded, so the line is only promised beyond it.
 */
const REMINDER_LEAD_MS = 150 * 60_000

/** The statuses a player may still cancel, as on the booking's own page. */
const CANCELLABLE = new Set(['pending', 'confirmed'])

/**
 * "Broningiz tasdiqlandi!" — the booking the checkout just paid, passed in the route state:
 * the pitch's photo; the stadium and when; what was paid and what is left, with how the
 * rest will be paid; sharing and the way there; then the stadium's phone and cancelling. Every figure is the booking's own.
 */
export function BookedPage() {
  const location = useLocation()
  const booking = (location.state as { booking?: Booking } | null)?.booking
  if (!booking) return <Navigate to="/games" replace />
  return <Booked booking={booking} />
}

function Booked({ booking: fromCheckout }: { booking: Booking }) {
  const { t } = useTranslation()
  // The checkout's answer paints the screen at once; the live booking replaces it as soon as
  // it loads, so paying the rest or cancelling never works from a stale figure.
  const booking = useBooking(fromCheckout.id).data ?? fromCheckout
  const toBooking = useToBooking(booking.id)
  const navigate = useNavigate()
  // Read once: whether the reminder is still ahead when the screen opens.
  const [openedAt] = useState(() => Date.now())
  // The checkout has just loaded this stadium, so it is usually already cached.
  const stadium = useStadium(booking.stadiumId).data
  const [cancelling, setCancelling] = useState(false)

  const reminded =
    booking.status === 'confirmed' &&
    new Date(booking.startsAt).getTime() - openedAt > REMINDER_LEAD_MS

  return (
    <Screen
      header={
        <Header title={t('booked.headerTitle')} onBack={() => navigate('/', { replace: true })} />
      }
    >
      <Card className="flex flex-col overflow-hidden p-0">
        <Cover booking={booking} stadium={stadium} />
        <div className="flex flex-col gap-1 p-4">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-primary">
            <CircleCheck size={24} className="shrink-0 text-success-text" aria-hidden />
            {t('booked.title')}
          </h2>
          <p className="text-base text-secondary">{t('booked.subtitle')}</p>
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <p className="text-xl font-bold text-primary">{booking.stadiumName}</p>
          {booking.stadiumDistrict && (
            <p className="flex items-center gap-2 text-base text-secondary">
              <MapPin size={16} className="shrink-0" aria-hidden />
              {t('stadium.districtName', { district: booking.stadiumDistrict })}
            </p>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-secondary">{t('booked.dateLabel')}</dt>
            <dd className="text-md font-semibold text-primary">{bookingDay(booking)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-secondary">{t('booked.timeLabel')}</dt>
            <dd className="text-md font-semibold text-primary tabular-nums">
              {bookingTimeRange(booking)}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="flex flex-col gap-4 p-4">
        <Payment booking={booking} />
        {booking.remainingAmount > 0 && <Rest booking={booking} />}
      </Card>

      <BookingTiles booking={booking} stadium={stadium} />
      <BookingMoreList
        stadium={stadium}
        onCancel={CANCELLABLE.has(booking.status) ? () => setCancelling(true) : undefined}
      />
      <CancelSheet
        open={cancelling}
        booking={booking}
        onClose={() => setCancelling(false)}
        onDone={toBooking}
      />

      {reminded && (
        <p className="flex items-center justify-center gap-2 text-sm text-secondary">
          <BellRing size={16} aria-hidden />
          {t('booked.reminder')}
        </p>
      )}
      <CancelTerms booking={booking} />

      <div className="flex flex-col gap-2">
        <ButtonLink to="/games" replace variant="secondary">
          {t('booked.toGames')}
        </ButtonLink>
        <ButtonLink to="/" replace variant="ghost">
          {t('booked.home')}
        </ButtonLink>
      </div>
    </Screen>
  )
}

/** The pitch's cover photo across the top of the card; nothing when there is none. */
function Cover({ booking, stadium }: { booking: Booking; stadium?: StadiumDetail }) {
  const [broken, setBroken] = useState(false)
  const first = stadium && [...stadium.photos].sort((a, b) => a.position - b.position)[0]
  const url = booking.stadiumCoverPhotoUrl ?? first?.url
  if (!url || broken) return null
  return (
    <img
      src={mediaUrl(url)}
      alt=""
      className="aspect-video w-full bg-surface object-cover"
      onError={() => setBroken(true)}
    />
  )
}

/** "Toʻlov tafsilotlari": the booking's total, what was paid, what is left, and a bar of it. */
function Payment({ booking }: { booking: Booking }) {
  const { t } = useTranslation()
  const owes = booking.remainingAmount > 0
  const rows: Array<[string, string, string]> = [
    [t('booked.totalRow'), formatMoney(booking.price), 'text-primary'],
    [t('booked.paidRow'), formatMoney(booking.paidAmount), 'text-success-text'],
    ...(owes
      ? [
          [t('booked.remainingRow'), formatMoney(booking.remainingAmount), 'text-primary'] as [
            string,
            string,
            string,
          ],
        ]
      : []),
  ]
  return (
    <section className="flex flex-col gap-3" aria-labelledby="booked-payment">
      <h3 id="booked-payment" className="text-lg font-semibold text-primary">
        {t('booked.paymentTitle')}
      </h3>
      <dl className="flex flex-col gap-2 text-base">
        {rows.map(([label, value, tone]) => (
          <div key={label} className="flex items-baseline justify-between gap-3">
            <dt className="text-secondary">{label}</dt>
            <dd className={`text-right font-semibold tabular-nums ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <PaymentProgress booking={booking} />
    </section>
  )
}

/**
 * To the booking's own page after a payment or a cancellation here. The booking, the lists
 * and the payment rows are marked stale first: this screen has just cached the booking, and
 * its page would otherwise open on the figures from before — "Qolganini toʻlash" still
 * offered for a rest already paid, or a cancelled booking still shown as confirmed.
 */
function useToBooking(id: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return () => {
    void queryClient.invalidateQueries({ queryKey: bookingKey(id) })
    void queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
    void queryClient.invalidateQueries({ queryKey: ['payments', 'my'] })
    navigate(`/bookings/${id}`, { replace: true })
  }
}

/**
 * How the rest is paid; paying it in the app hands over to the booking's own page, since
 * these figures were the checkout's.
 */
function Rest({ booking }: { booking: Booking }) {
  const [paying, setPaying] = useState(false)
  const toBooking = useToBooking(booking.id)
  return (
    <>
      <RestMethod booking={booking} mode="ask" onPayApp={() => setPaying(true)} />
      <PayRemainderSheet
        open={paying}
        booking={booking}
        onClose={(outcome) => {
          setPaying(false)
          // Only a card that said no may be tried again here. Anything else — still being
          // confirmed, no clear answer, the hold gone — goes to the booking's own page,
          // which follows the payment until it settles and never offers a blind retry.
          if (outcome !== 'idle' && outcome !== 'declined') toBooking()
        }}
        onPaid={toBooking}
      />
    </>
  )
}

/**
 * The cancellation terms, quietly: the free-cancellation deadline while it is ahead, and a
 * grey "Bekor qilish shartlari" link to the rest — the booking's own figures, never redone.
 */
function CancelTerms({ booking }: { booking: Booking }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const due = booking.cancellationDeadline
  const deadline =
    isAhead(due) && t('booked.deadline', { date: formatLongDate(due), time: formatTime(due) })
  return (
    <>
      {deadline && (
        <p className="flex items-center justify-center gap-2 text-sm text-secondary">
          <CalendarClock size={16} aria-hidden />
          {deadline}
        </p>
      )}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto flex min-h-11 items-center px-3 text-sm text-secondary underline underline-offset-4"
      >
        {t('booked.terms')}
      </button>
      <BottomSheet open={open} title={t('booked.terms')} onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-3 pb-2 text-base text-secondary">
          <p>
            {t('checkout.cancelNote', {
              hours: booking.cancellationPolicy.cancellationHours,
            })}
          </p>
          {deadline ? (
            <p className="font-semibold text-primary">{deadline}</p>
          ) : (
            <RefundLine booking={booking} />
          )}
        </div>
      </BottomSheet>
    </>
  )
}
