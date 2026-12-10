import {
  Banknote,
  CalendarPlus,
  ChevronRight,
  CircleX,
  Navigation,
  Phone,
  Smartphone,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatSomParts } from '../../shared/format'
import { mapLink } from '../../shared/map'
import type { Booking } from '../api/bookings'
import type { StadiumDetail } from '../api/stadiums'
import { googleCalendarLink } from '../booking/calendarLink'
import { Badge, Button, Card, cx } from '../components'
import { formatMoney } from '../format'
import { DirectionsSheet } from '../map/DirectionsSheet'
import { buildInviteLink, haptic, openExternalLink, shareLink } from '../telegram'
import { isCashChosen, setCashChosen } from './cashChoice'
import { bookingWhen, isAhead } from './when'

/**
 * The pieces "Bron tasdiqlandi" and the booking's own page share, so a booking reads the
 * same right after paying and every time after: the payment bar, how the rest is paid,
 * "Doʻstlarni taklif qilish | Yoʻnalish", and the calendar / phone / cancel list.
 */

/** "Toʻlov holati": a bar of the booking's own paid and total figures — nothing decided by it. */
export function PaymentProgress({ booking }: { booking: Booking }) {
  const { t } = useTranslation()
  const owes = booking.remainingAmount > 0
  const share = booking.price > 0 ? Math.min(100, (booking.paidAmount / booking.price) * 100) : 0
  const state = owes ? t('booked.depositPaid') : t('booking.paidInFull')
  const progress = t('booked.progressValue', {
    paid: formatSomParts(booking.paidAmount).amount,
    total: formatMoney(booking.price),
  })
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-surface p-3">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-secondary">{t('booked.progress')}</span>
        <span className="font-semibold text-success-text">{state}</span>
      </div>
      <div
        role="progressbar"
        aria-label={t('booked.progress')}
        aria-valuemin={0}
        aria-valuemax={booking.price}
        aria-valuenow={booking.paidAmount}
        aria-valuetext={progress}
        className="h-2 overflow-hidden rounded-full bg-border"
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
      </div>
      <p className="text-sm text-secondary tabular-nums">{progress}</p>
    </div>
  )
}

type Method = 'app' | 'cash'

/**
 * How the rest will be paid: "Ilova orqali" (a saved card, now — `onPayApp`) or "Stadionda
 * naqd". Cash needs no request — it is how an unpaid remainder is settled anyway, and the
 * owner marks it received — so choosing it folds into "Toʻlov usuli · Kutilmoqda" and is
 * remembered on this device (`cashChoice.ts`).
 *
 * `ask` (right after booking) puts the question once, as two options. `show` (the booking's
 * own page) never asks again: the remembered cash choice, or the pay button with "yoki
 * maydonda naqd toʻlang" under it. `status` takes the pay button's place, e.g. while a card
 * payment is being confirmed.
 */
export function RestMethod({
  booking,
  mode,
  onPayApp,
  status,
}: {
  booking: Booking
  mode: 'ask' | 'show'
  onPayApp?: () => void
  status?: ReactNode
}) {
  const { t } = useTranslation()
  const titleId = useId()
  const name = useId()
  const [method, setMethod] = useState<Method>('app')
  const [cashChosen, setCashChosenState] = useState(() => isCashChosen(booking.id))
  const chooseCash = (chosen: boolean) => {
    setCashChosen(booking.id, chosen)
    setCashChosenState(chosen)
    if (!chosen) setMethod('app')
  }
  const amount = formatMoney(booking.remainingAmount)
  const section = 'flex flex-col gap-3 border-t border-border pt-4'

  if (cashChosen) {
    return (
      <section className={section} aria-labelledby={titleId}>
        <div className="flex items-center justify-between gap-3">
          <h3 id={titleId} className="text-md font-semibold text-primary">
            {t('booked.methodLabel')}
          </h3>
          <button
            type="button"
            onClick={() => chooseCash(false)}
            className="flex min-h-11 items-center px-1 text-sm font-semibold text-link"
          >
            {t('booked.change')}
          </button>
        </div>
        <div className="flex items-start gap-3">
          <Banknote size={22} className="mt-0.5 shrink-0 text-link" aria-hidden />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-md font-semibold text-primary">{t('booked.cashChosen')}</p>
            <p className="text-sm text-secondary">{t('booked.cashChosenSub', { amount })}</p>
          </div>
          <Badge tone="warning">{t('booked.cashWaiting')}</Badge>
        </div>
        <p className="text-sm text-secondary">{t('booked.cashHint')}</p>
      </section>
    )
  }

  const payButton = status ?? (
    <Button haptic disabled={!onPayApp} onClick={onPayApp}>
      {t('booked.payRestNow')}
    </Button>
  )

  if (mode === 'show') {
    return (
      <div className="flex flex-col gap-1 border-t border-border pt-4">
        {payButton}
        <button
          type="button"
          onClick={() => chooseCash(true)}
          className="mx-auto flex min-h-11 items-center px-3 text-sm text-secondary underline underline-offset-4"
        >
          {t('booking.cashNote')}
        </button>
      </div>
    )
  }

  return (
    <section className={section} aria-labelledby={titleId}>
      <h3 id={titleId} className="text-md font-semibold text-primary">
        {t('booked.methodTitle')}
      </h3>
      <div role="radiogroup" aria-labelledby={titleId} className="flex flex-col gap-2">
        <MethodOption
          name={name}
          value="app"
          checked={method === 'app'}
          onChange={setMethod}
          icon={Smartphone}
          label={t('booked.methodApp')}
          sub={t('booked.methodAppSub')}
        />
        <MethodOption
          name={name}
          value="cash"
          checked={method === 'cash'}
          onChange={setMethod}
          icon={Banknote}
          label={t('booked.methodCash')}
          sub={t('booked.methodCashSub')}
        />
      </div>
      {method === 'cash' ? (
        <Button haptic onClick={() => chooseCash(true)}>
          {t('booked.chooseCash')}
        </Button>
      ) : (
        payButton
      )}
    </section>
  )
}

function MethodOption({
  name,
  value,
  checked,
  onChange,
  icon: Icon,
  label,
  sub,
}: {
  name: string
  value: Method
  checked: boolean
  onChange: (value: Method) => void
  icon: LucideIcon
  label: string
  sub: string
}) {
  return (
    <label
      className={cx(
        'flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3',
        checked ? 'border-accent bg-accent-soft' : 'border-border',
      )}
    >
      <Icon size={20} className="shrink-0 text-link" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-md font-semibold text-primary">{label}</span>
        <span className="text-sm text-secondary">{sub}</span>
      </span>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-border checked:border-6 checked:border-accent"
      />
    </label>
  )
}

/** "Doʻstlarni taklif qilish" (Telegram's share) and "Yoʻnalish" (Yandex / Google route). */
export function BookingTiles({ booking, stadium }: { booking: Booking; stadium?: StadiumDetail }) {
  const { t } = useTranslation()
  const [choosing, setChoosing] = useState(false)
  const point =
    stadium?.latitude !== undefined && stadium.longitude !== undefined
      ? { lat: stadium.latitude, lon: stadium.longitude }
      : null
  const invite = inviteLink(booking.stadiumId)

  return (
    <div className="grid grid-cols-2 gap-2">
      <Tile
        icon={UserPlus}
        disabled={!invite}
        onClick={() => {
          if (!invite) return
          haptic.light()
          shareLink(
            invite,
            t('booked.shareText', { stadium: booking.stadiumName, when: bookingWhen(booking) }),
          )
        }}
      >
        {t('booked.invite')}
      </Tile>
      <Tile
        icon={Navigation}
        disabled={!stadium}
        onClick={() => {
          if (!stadium) return
          haptic.light()
          if (point) setChoosing(true)
          else openExternalLink(mapLink(stadium))
        }}
      >
        {t('booked.directions')}
      </Tile>
      {point && stadium && (
        <DirectionsSheet
          open={choosing}
          onClose={() => setChoosing(false)}
          point={point}
          address={stadium.address}
        />
      )}
    </div>
  )
}

function Tile({
  icon: Icon,
  disabled,
  onClick,
  children,
}: {
  icon: LucideIcon
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-background p-3 text-center text-base font-semibold text-primary active:bg-hover disabled:opacity-60"
    >
      <Icon size={22} className="text-link" aria-hidden />
      {children}
    </button>
  )
}

/**
 * "Kalendarga qoʻshish" (a Google Calendar entry, while the game is ahead), "Stadion bilan
 * bogʻlanish" (the stadium's phone, when it has one) and, with `onCancel`, "Bronni bekor
 * qilish" — the caller's cancel sheet, which shows the refund before anything is done.
 */
export function BookingMoreList({
  booking,
  stadium,
  onCancel,
}: {
  booking: Booking
  stadium?: StadiumDetail
  onCancel?: () => void
}) {
  const { t } = useTranslation()
  const ahead = isAhead(booking.startsAt)
  if (!ahead && !stadium?.phone && !onCancel) return null
  const row =
    'flex min-h-13 w-full items-center gap-3 border-b border-border px-4 py-2 text-left last:border-b-0 active:bg-hover'
  const inner = (Icon: LucideIcon, label: string) => (
    <>
      <Icon size={20} className="shrink-0 text-link" aria-hidden />
      <span className="flex-1 text-md font-medium text-primary">{label}</span>
      <ChevronRight size={18} className="shrink-0 text-secondary" aria-hidden />
    </>
  )
  return (
    <Card className="flex flex-col overflow-hidden p-0">
      {ahead && (
        <button
          type="button"
          className={row}
          onClick={() => {
            haptic.light()
            openExternalLink(
              googleCalendarLink({
                title: t('booked.calendarTitle', { stadium: booking.stadiumName }),
                startsAt: booking.startsAt,
                endsAt: booking.endsAt,
                location: stadium?.address,
              }),
            )
          }}
        >
          {inner(CalendarPlus, t('booked.calendarAdd'))}
        </button>
      )}
      {stadium?.phone && (
        <a href={`tel:${stadium.phone}`} className={row}>
          {inner(Phone, t('booked.contact'))}
        </a>
      )}
      {onCancel && (
        <button type="button" className={row} onClick={onCancel}>
          {inner(CircleX, t('booking.cancel'))}
        </button>
      )}
    </Card>
  )
}

/** The stadium's Mini App link to share, or null when the bot is not configured. */
function inviteLink(stadiumId: string): string | null {
  try {
    return buildInviteLink(`stadium_${stadiumId}`)
  } catch {
    return null
  }
}
