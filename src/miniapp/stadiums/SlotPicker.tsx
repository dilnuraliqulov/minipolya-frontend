import { useQuery } from '@tanstack/react-query'
import { CalendarDays, CalendarX, Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAvailability, type SlotStatus, type TimeSlot } from '../api/stadiums'
import { Button, ErrorState, cx } from '../components'
import { formatMoney } from '../format'
import { haptic } from '../telegram'
import {
  bookingDates,
  DAY_PARTS,
  dayPart,
  dayTitle,
  nextDate,
  slotLabel,
  WEEKDAY_SHORT_KEYS,
  type DayPart,
} from './dates'
import { availabilityKey } from './queries'

/**
 * The date strip: the booking window (today to 4 weeks ahead), one day chosen.
 *
 * With `days` it shows only the first few — the home page shows a week and ends
 * the strip with a "Boshqa sana" chip (`onPickOther`) for the calendar sheet. A
 * day picked there that the strip does not show gets its own chip at the end,
 * so the chosen date is always on the strip, and scrolled into view.
 */
export function DateStrip({
  today,
  value,
  onChange,
  includeYesterday = false,
  days,
  onPickOther,
}: {
  today: string
  value: string
  onChange: (iso: string) => void
  /** Lead with yesterday — its working day is still running (see `dates.bookingDates`). */
  includeYesterday?: boolean
  /** Show only the first `days` days of the window instead of all of them. */
  days?: number
  /** Adds the trailing "Boshqa sana" chip, which opens the calendar sheet. */
  onPickOther?: () => void
}) {
  const { t } = useTranslation()
  const selected = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    selected.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [value])

  const all = bookingDates(today, includeYesterday)
  const shown = days === undefined ? all : all.slice(0, days)
  const chosen = shown.some((date) => date.iso === value)
    ? null
    : (all.find((date) => date.iso === value) ?? null)
  const dates = chosen ? [...shown, chosen] : shown

  return (
    <div
      role="radiogroup"
      aria-label={t('slots.date')}
      className="-mx-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none]"
    >
      {dates.map((date) => {
        const checked = date.iso === value
        // By date, not by position: yesterday may lead the strip.
        const label =
          date.iso === today
            ? t('slots.today')
            : date.iso === nextDate(today)
              ? t('slots.tomorrow')
              : t(WEEKDAY_SHORT_KEYS[date.dayOfWeek] ?? WEEKDAY_SHORT_KEYS[0])
        return (
          <button
            key={date.iso}
            ref={checked ? selected : undefined}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => {
              haptic.selection()
              onChange(date.iso)
            }}
            className={cx(
              'flex h-14.5 w-15.5 shrink-0 flex-col items-center justify-center gap-1 rounded-xl',
              checked ? 'bg-accent text-on-accent' : 'bg-surface',
            )}
          >
            <span className={cx('text-xs font-medium', !checked && 'text-secondary')}>{label}</span>
            <span className={cx('text-lg font-semibold', !checked && 'text-primary')}>
              {date.day}
            </span>
          </button>
        )
      })}
      {onPickOther && (
        <button
          type="button"
          onClick={() => {
            haptic.selection()
            onPickOther()
          }}
          className="flex h-14.5 shrink-0 items-center gap-2 rounded-xl bg-surface px-4 text-primary"
        >
          <CalendarDays size={20} aria-hidden />
          <span className="text-sm font-medium whitespace-nowrap">{t('home.otherDate')}</span>
        </button>
      )}
    </div>
  )
}

/** The pill on an hour that cannot be booked, by `TimeSlot.status`. */
const UNAVAILABLE_KEYS = {
  booked: 'slots.booked',
  closed: 'slots.closed',
  past: 'slots.past',
} as const satisfies Record<Exclude<SlotStatus, 'free'>, string>

/** One hour as a tile: its start, "–end" under it; taken hours struck through and disabled. */
function SlotTile({
  slot,
  checked,
  onSelect,
}: {
  slot: TimeSlot
  checked: boolean
  onSelect: () => void
}) {
  const { t } = useTranslation()
  const label = slotLabel(slot)
  const start = slot.startTime.slice(0, 5)
  const end = slot.endTime.slice(0, 5)
  const price = slot.available ? slot.pricePerHour : undefined
  // An hour after midnight belongs to this working day but happens the next morning.
  const night = slot.afterMidnight === true ? t('slots.night') : undefined

  if (price === undefined) {
    const state =
      slot.status === 'free' || !(slot.status in UNAVAILABLE_KEYS)
        ? t('slots.unavailable')
        : t(UNAVAILABLE_KEYS[slot.status])
    return (
      <button
        type="button"
        role="radio"
        aria-checked={false}
        aria-label={night === undefined ? `${label}, ${state}` : `${label}, ${night}, ${state}`}
        disabled
        className="flex h-15 flex-col items-center justify-center rounded-xl border border-border bg-surface text-secondary opacity-60"
      >
        <span className="text-md font-semibold line-through">{start}</span>
        <span className="text-xs line-through">–{end}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={[
        label,
        night,
        formatMoney(price),
        slot.discountPercent !== undefined ? `-${slot.discountPercent}%` : undefined,
        slot.hasWaitingGame ? t('slots.waitingGame') : undefined,
      ]
        .filter(Boolean)
        .join(', ')}
      onClick={() => {
        haptic.selection()
        onSelect()
      }}
      className={cx(
        'relative flex h-15 flex-col items-center justify-center rounded-xl',
        checked ? 'bg-accent text-on-accent' : 'border border-border bg-background text-primary',
      )}
    >
      <span className="text-md font-semibold">{start}</span>
      <span className={cx('text-xs', !checked && 'text-secondary')}>–{end}</span>
      {slot.discountPercent !== undefined && (
        <span
          className={cx(
            'absolute -top-2 right-1.5 rounded-xs px-1.5 py-0.5 text-2xs font-bold',
            checked ? 'bg-on-accent text-accent' : 'bg-accent-soft text-link-text',
          )}
          aria-hidden
        >
          -{slot.discountPercent}%
        </span>
      )}
      {slot.hasWaitingGame && (
        <span
          className="absolute top-1.5 left-1.5 size-2 rounded-full bg-warning-text"
          aria-hidden
        />
      )}
    </button>
  )
}

/**
 * The hours of one day from GET /api/stadiums/{id}/availability, grouped into parts of the day
 * (Ertalab · Kunduz · Kechqurun · Tun, each with how many are free) and shown three to a row.
 * Exactly one can be chosen (CLAUDE.md: one slot per booking); unavailable hours are disabled.
 * Each free hour has its own player price, shown for the chosen one in the booking bar.
 */
export function SlotList({
  stadiumId,
  date,
  selected,
  onSelect,
  onDateChange,
  lastDate,
  initialStart,
}: {
  stadiumId: string
  date: string
  selected: TimeSlot | null
  onSelect: (slot: TimeSlot) => void
  onDateChange: (iso: string) => void
  lastDate: string
  /** `"20:00"`: chosen as soon as the hours load, when it is free (the card's hour chips). */
  initialStart?: string
}) {
  const { t } = useTranslation()
  const availability = useQuery({
    queryKey: availabilityKey(stadiumId, date),
    queryFn: () => getAvailability(stadiumId, date),
  })
  const slots = availability.data?.slots ?? []
  const anyFree = slots.some((slot) => slot.available)
  const following = nextDate(date)

  const parts = DAY_PARTS.map((part) => {
    const inPart = slots.filter((slot) => dayPart(slot) === part)
    return { part, slots: inPart, free: inPart.filter((slot) => slot.available).length }
  }).filter((group) => group.slots.length > 0)
  const [chosenPart, setChosenPart] = useState<{ date: string; part: DayPart } | null>(null)
  const selectedPart = selected ? dayPart(selected) : undefined
  const part =
    (chosenPart?.date === date ? chosenPart.part : undefined) ??
    selectedPart ??
    parts.find((group) => group.free > 0)?.part ??
    parts[0]?.part
  const shown = parts.find((group) => group.part === part)?.slots ?? []

  // The hour a card's chip asked for, once, when it is free.
  const applied = useRef(false)
  useEffect(() => {
    if (applied.current || initialStart === undefined || !availability.data) return
    applied.current = true
    const slot = availability.data.slots.find(
      (candidate) => candidate.available && candidate.startTime.slice(0, 5) === initialStart,
    )
    if (slot) onSelect(slot)
  }, [availability.data, initialStart, onSelect])

  return (
    <section className="flex flex-col gap-3" aria-label={dayTitle(date)}>
      {availability.isPending ? (
        <div role="status" aria-label={t('common.loading')} className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-15 rounded-xl bg-skeleton motion-safe:animate-pulse" />
          ))}
        </div>
      ) : availability.isError ? (
        <ErrorState onRetry={() => void availability.refetch()} />
      ) : !anyFree ? (
        <div className="flex flex-col items-center gap-3 p-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-bar text-secondary">
            <CalendarX size={26} aria-hidden />
          </span>
          <h4 className="text-lg font-semibold text-primary">{t('slots.emptyTitle')}</h4>
          <p className="text-sm text-secondary">{t('slots.emptyText')}</p>
          {following <= lastDate && (
            <Button variant="ghost" onClick={() => onDateChange(following)}>
              {t('slots.seeDay', { day: dayTitle(following) })}
            </Button>
          )}
        </div>
      ) : (
        <>
          {parts.length > 1 && (
            <div
              role="tablist"
              aria-label={t('slots.dayPart')}
              className="grid gap-1 rounded-xl border border-border bg-surface p-1"
              style={{ gridTemplateColumns: `repeat(${parts.length}, minmax(0, 1fr))` }}
            >
              {parts.map((group) => {
                const active = group.part === part
                return (
                  <button
                    key={group.part}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      haptic.selection()
                      setChosenPart({ date, part: group.part })
                    }}
                    className={cx(
                      'flex min-h-12 flex-col items-center justify-center rounded-lg border px-1',
                      active ? 'border-border bg-background' : 'border-transparent',
                    )}
                  >
                    <span
                      className={cx(
                        'truncate text-sm font-semibold',
                        active ? 'text-primary' : 'text-secondary',
                      )}
                    >
                      {t(`slots.part.${group.part}`)}
                    </span>
                    <span
                      className={cx(
                        'text-2xs',
                        active && group.free > 0 ? 'font-semibold text-link' : 'text-secondary',
                      )}
                    >
                      {t('slots.partFree', { count: group.free })}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
          <div role="radiogroup" aria-label={t('slots.time')} className="grid grid-cols-3 gap-2">
            {shown.map((slot) => (
              <SlotTile
                key={slot.startTime}
                slot={slot}
                checked={selected?.startTime === slot.startTime}
                onSelect={() => onSelect(slot)}
              />
            ))}
          </div>
          {slots.some((slot) => slot.afterMidnight === true) && (
            <p className="flex gap-2 px-1 pt-2 text-xs text-secondary">
              <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
              {t('slots.nightHint')}
            </p>
          )}
          {slots.some((slot) => slot.hasWaitingGame) && (
            <p className="flex gap-2 px-1 pt-2 text-xs text-secondary">
              <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
              {t('slots.waitingHint')}
            </p>
          )}
        </>
      )}
    </section>
  )
}
