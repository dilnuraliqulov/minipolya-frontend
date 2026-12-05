import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { mediaUrl } from '../../shared/api'
import { remainderState } from '../../shared/payments/remainder'
import type { Booking } from '../api/bookings'
import { cx, LogoMark, RemainderCard } from '../components'
import { formatLabel } from '../stadiums/labels'
import { BookingStatusBadge } from './BookingStatusBadge'
import { bookingWhen, isEnded } from './when'

/**
 * The design's Booking Card: the pitch's cover photo (R31), its name with the status,
 * district · format, and when. A booking that still owes shows the remainder (E10); one
 * that will not be played is dimmed.
 */
export function BookingCard({ booking }: { booking: Booking }) {
  const { t } = useTranslation()
  const [broken, setBroken] = useState(false)
  const state = remainderState(booking)
  const owes = state === 'remainder' || state === 'notPaid'
  const ended = isEnded(booking)
  const photo = booking.stadiumCoverPhotoUrl
  const meta = [
    booking.stadiumDistrict
      ? t('stadium.districtName', { district: booking.stadiumDistrict })
      : null,
    booking.stadiumFormat ? formatLabel(booking.stadiumFormat) : null,
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <Link
      to={`/bookings/${booking.id}`}
      className="flex gap-3 rounded-2xl border border-border bg-background p-3 active:bg-hover"
    >
      <span
        className={cx(
          'flex size-18 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface text-secondary',
          ended && 'opacity-60 grayscale',
        )}
      >
        {photo && !broken ? (
          <img
            src={mediaUrl(photo)}
            alt=""
            width={72}
            height={72}
            loading="lazy"
            className="size-full object-cover"
            onError={() => setBroken(true)}
          />
        ) : (
          <LogoMark size={28} className="opacity-40" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start justify-between gap-2">
          <h2
            className={cx(
              'min-w-0 truncate text-md font-semibold',
              ended ? 'text-secondary' : 'text-primary',
            )}
          >
            {booking.stadiumName}
          </h2>
          <span className="shrink-0">
            <BookingStatusBadge status={booking.status} />
          </span>
        </span>
        {meta && <span className="truncate text-sm text-secondary">{meta}</span>}
        <span
          className={cx(
            'flex items-center gap-1.5 text-sm',
            ended ? 'text-secondary' : 'font-medium text-primary',
          )}
        >
          <CalendarDays
            size={14}
            className={cx('shrink-0', ended ? 'text-secondary' : 'text-link')}
            aria-hidden
          />
          {bookingWhen(booking)}
        </span>
        {owes && <RemainderCard amount={booking.remainingAmount} variant="compact" />}
      </span>
    </Link>
  )
}
