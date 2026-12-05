import type { TFunction } from 'i18next'
import { formatTimeRange, tashkentToday } from '../../shared/format'
import { dayTitle, nextDate } from '../stadiums/dates'

/** U+2060 WORD JOINER: the time range never wraps at its dash. */
const WJ = '\u2060'

/** "Bugun · 20:00–21:00", "Ertaga · …", or "Juma, 6-noyabr · …" — in Tashkent time. */
export function matchWhen(t: TFunction, startsAt: string, endsAt: string): string {
  const today = tashkentToday()
  const day = tashkentToday(new Date(startsAt))
  const range = formatTimeRange(startsAt, endsAt).replace('–', `${WJ}–${WJ}`)
  const name =
    day === today ? t('slots.today') : day === nextDate(today) ? t('slots.tomorrow') : dayTitle(day)
  return `${name} · ${range}`
}
