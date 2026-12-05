import { tashkentToUtc } from '../../shared/format'
import { MONTH_KEYS } from '../format'
import i18n from '../i18n'

/**
 * The booking date strip. The backend accepts availability dates from today
 * (Tashkent) to 4 weeks ahead (`app.booking.max-weeks-ahead`, inclusive), and
 * answers 400 outside it.
 */
export const BOOKING_WINDOW_DAYS = 28

export interface StripDate {
  /** `"2026-11-02"` — what the availability endpoint takes. */
  iso: string
  day: number
  /** 0 = Monday … 6 = Sunday (the backend's convention). */
  dayOfWeek: number
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Calendar maths on a plain date (no time zone involved). */
function addDays(iso: string, days: number): StripDate {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return {
    iso: `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`,
    day: date.getUTCDate(),
    dayOfWeek: (date.getUTCDay() + 6) % 7,
  }
}

/**
 * Today and the next 28 days — the backend's booking window.
 *
 * With {@code includeYesterday}, yesterday leads the list: a working day that runs past
 * midnight is still open after 00:00, and the backend still serves and accepts its
 * remaining hours. Whether that is so is the backend's answer, never worked out here.
 */
export function bookingDates(today: string, includeYesterday = false): StripDate[] {
  const days = Array.from({ length: BOOKING_WINDOW_DAYS + 1 }, (_, i) => addDays(today, i))
  return includeYesterday ? [addDays(today, -1), ...days] : days
}

/** The day before `iso`. */
export function previousDate(iso: string): string {
  return addDays(iso, -1).iso
}

/**
 * Whether `iso` is one of the strip's days (today … 28 days ahead) — for a
 * date that arrives from outside, such as `?date=` on the stadium page.
 * Anything else (malformed, past, too far ahead, null) is false.
 */
export function isInBookingWindow(
  iso: string | null,
  today: string,
  includeYesterday = false,
): boolean {
  if (iso === null || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  return bookingDates(today, includeYesterday).some((date) => date.iso === iso)
}

export const WEEKDAY_SHORT_KEYS = [
  'weekdays.short.mon',
  'weekdays.short.tue',
  'weekdays.short.wed',
  'weekdays.short.thu',
  'weekdays.short.fri',
  'weekdays.short.sat',
  'weekdays.short.sun',
] as const

const WEEKDAY_LONG_KEYS = [
  'weekdays.long.mon',
  'weekdays.long.tue',
  'weekdays.long.wed',
  'weekdays.long.thu',
  'weekdays.long.fri',
  'weekdays.long.sat',
  'weekdays.long.sun',
] as const

/** `"2026-10-22"` → `"Payshanba, 22-oktabr"`. */
export function dayTitle(iso: string): string {
  const { day, dayOfWeek } = addDays(iso, 0)
  const month = Number(iso.slice(5, 7))
  return i18n.t('format.dayTitle', {
    weekday: i18n.t(WEEKDAY_LONG_KEYS[dayOfWeek] ?? WEEKDAY_LONG_KEYS[0]),
    day,
    month: i18n.t(MONTH_KEYS[month - 1] ?? MONTH_KEYS[0]),
  })
}

/** The four parts of a working day the stadium page groups its hours in. */
export const DAY_PARTS = ['morning', 'day', 'evening', 'night'] as const
export type DayPart = (typeof DAY_PARTS)[number]

/**
 * Ertalab 06–12, Kunduz 12–18, Kechqurun 18–22, Tun 22–06 — an hour after midnight belongs
 * to this working day's night, whatever its clock time.
 */
export function dayPart(slot: { startTime: string; afterMidnight?: boolean }): DayPart {
  if (slot.afterMidnight === true) return 'night'
  const hour = Number(slot.startTime.slice(0, 2))
  if (hour >= 6 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'day'
  if (hour >= 18 && hour < 22) return 'evening'
  return 'night'
}

/** `{ startTime: "20:00:00", endTime: "21:00:00" }` → `"20:00–21:00"` (Tashkent times from the API). */
export function slotLabel(slot: { startTime: string; endTime: string }): string {
  return `${slot.startTime.slice(0, 5)}–${slot.endTime.slice(0, 5)}`
}

/** `"2026-11-14"` → `"Shanba"` — the weekday of a plain date, in the current language. */
export function weekdayOf(iso: string): string {
  const { dayOfWeek } = addDays(iso, 0)
  return i18n.t(WEEKDAY_LONG_KEYS[dayOfWeek] ?? WEEKDAY_LONG_KEYS[0])
}

/**
 * The real UTC instant an availability slot starts. The slot carries it, because an hour
 * after midnight belongs to its working day but happens on the NEXT calendar date — so
 * the working date plus the clock time is a day early for those hours.
 *
 * Never rebuild it from a date and a time: use the slot the availability answered with.
 * The fallback is only for a backend old enough not to send `startsAt`, which therefore
 * has no hours after midnight and for which the two agree.
 */
export function slotStartsAt(
  slot: { startsAt?: string } | undefined,
  date: string,
  start: string,
): string {
  return slot?.startsAt ?? tashkentToUtc(date, start)
}

export function nextDate(iso: string): string {
  return addDays(iso, 1).iso
}

/** How the home page words the chosen day: "Bugun", "Ertaga" or "12-noyabr". */
export function dayLabel(today: string, iso: string): string {
  if (iso === today) return i18n.t('slots.today')
  if (iso === nextDate(today)) return i18n.t('slots.tomorrow')
  const { day } = addDays(iso, 0)
  const month = Number(iso.slice(5, 7))
  return i18n.t('stadiums.dayMonth', {
    day,
    month: i18n.t(MONTH_KEYS[month - 1] ?? MONTH_KEYS[0]),
  })
}

export interface MonthGrid {
  /** 1 = January … 12 = December. */
  month: number
  year: number
  /** Every day of the month, in order — the ones outside the window included. */
  days: StripDate[]
}

/**
 * Every month the booking window touches, each with all of its days.
 *
 * The calendar sheet draws whole months and disables the days outside the
 * window (`isInBookingWindow`), so a player can see where the window ends
 * instead of wondering why the month stops.
 */
export function bookingMonths(today: string): MonthGrid[] {
  const dates = bookingDates(today)
  const last = dates[dates.length - 1]?.iso ?? today
  const months: MonthGrid[] = []
  let cursor = `${today.slice(0, 7)}-01`
  while (cursor <= last) {
    const year = Number(cursor.slice(0, 4))
    const month = Number(cursor.slice(5, 7))
    // Day 0 of the next month is the last day of this one.
    const length = new Date(Date.UTC(year, month, 0)).getUTCDate()
    const start = cursor
    months.push({ year, month, days: Array.from({ length }, (_, i) => addDays(start, i)) })
    cursor = addDays(start, length).iso
  }
  return months
}
