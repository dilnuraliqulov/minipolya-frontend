import { formatTimeRange, tashkentToday } from '../../shared/format'
import type { Booking } from '../api/bookings'
import i18n from '../i18n'
import { dayTitle, nextDate, weekdayOf } from '../stadiums/dates'

/** U+2060 WORD JOINER: invisible, forbids a line break on either side. */
const WJ = '\u2060'

/**
 * `"Juma, 6-noyabr · 20:00–21:00"` in Tashkent time, from the booking's REAL start — the
 * date it actually happens on. The time range never wraps at its dash on a narrow screen
 * (word joiners around the `–`).
 *
 * An hour after midnight belongs to the evening before, which the backend says with
 * `workingDate` / `afterMidnight`: it is named in brackets, "(shanba kechasi)", so the
 * player sees both the real date and the night they booked. The rule itself is never
 * derived here.
 */
type When = Pick<Booking, 'startsAt' | 'endsAt'> &
  Partial<Pick<Booking, 'workingDate' | 'afterMidnight'>>

export function bookingWhen(booking: When): string {
  return withNight(`${startDay(booking)} · ${bookingTimeRange(booking)}`, booking)
}

/** `"Juma, 6-noyabr"`, the real date — with "(shanba kechasi)" after midnight. */
export function bookingDay(booking: When): string {
  return withNight(startDay(booking), booking)
}

/** `"20:00–21:00"` in Tashkent time, never wrapping at its dash. */
export function bookingTimeRange(booking: Pick<Booking, 'startsAt' | 'endsAt'>): string {
  return formatTimeRange(booking.startsAt, booking.endsAt).replace('–', `${WJ}–${WJ}`)
}

/** "Bugun" / "Ertaga" when the booking's real date is today or tomorrow in Tashkent, else null. */
export function bookingSoon(
  booking: Pick<Booking, 'startsAt'>,
  today: string = tashkentToday(),
): string | null {
  const day = tashkentToday(new Date(booking.startsAt))
  if (day === today) return i18n.t('slots.today')
  if (day === nextDate(today)) return i18n.t('slots.tomorrow')
  return null
}

function startDay(booking: Pick<Booking, 'startsAt'>): string {
  return dayTitle(tashkentToday(new Date(booking.startsAt)))
}

function withNight(text: string, booking: When): string {
  if (booking.afterMidnight !== true || booking.workingDate === undefined) return text
  return `${text} ${i18n.t('bookings.workingNight', {
    weekday: weekdayOf(booking.workingDate).toLocaleLowerCase(),
  })}`
}

/**
 * Whether an API deadline (`cancellationDeadline`) is still ahead. Only decides
 * whether to print the date; the refund itself always comes from the API.
 */
export function isAhead(iso: string | undefined, now = Date.now()): iso is string {
  return iso !== undefined && new Date(iso).getTime() > now
}

/** A booking that will not be played: cancelled (by anyone) or expired unpaid. */
export function isEnded(booking: Pick<Booking, 'status'>): boolean {
  return booking.status === 'expired' || booking.status.startsWith('cancelled')
}
