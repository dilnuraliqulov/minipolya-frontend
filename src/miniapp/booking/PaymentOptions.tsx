import { CircleCheck } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PaymentOption } from '../api/bookings'
import { cx } from '../components'
import { formatMoney } from '../format'
import { fullOnlyKey, type MinimumReason } from './fullOnly'

/**
 * "Toʻlov turi": two option cards, every amount straight from the backend.
 *
 * - **Minimal toʻlov** — what is paid now (`deposit`) and what is left for the game day
 *   (`remainder`), by card or in cash. Shown only when the backend offers it.
 * - **Toʻliq toʻlov** — `total`, the whole price (service fee included).
 *
 * Without a minimum there is no choice: the full payment is the one card, with the one-line
 * reason the backend gave (`reason`). The same cards serve a booking and a team game.
 */
export function PaymentOptions({
  value,
  onChange,
  total,
  deposit,
  remainder,
  reason,
  disabled,
  detailed = false,
}: {
  value: PaymentOption
  onChange: (option: PaymentOption) => void
  /** Tiyin: the full payment. */
  total: number
  /** Tiyin: what the minimum charges now; absent when it is not offered. */
  deposit?: number
  /** Tiyin: what is left after the minimum. */
  remainder?: number
  /** Why only full is offered (when `deposit` is absent). */
  reason?: MinimumReason
  disabled?: boolean
  /**
   * The booking checkout's larger cards: the minimum "Tavsiya etiladi", its amount large with
   * "Hozir toʻlaysiz", the rest on its own row, and "Tanlangan" on the chosen one.
   */
  detailed?: boolean
}) {
  const { t } = useTranslation()
  const id = useId()
  const fullTitle = t('checkout.fullTitle')
  const fullAmount = formatMoney(total)

  if (detailed) {
    return (
      <div
        role={deposit === undefined ? undefined : 'radiogroup'}
        aria-label={t('checkout.paymentType')}
        className="flex flex-col gap-3"
      >
        {deposit !== undefined && (
          <DetailedCard
            id={`${id}-MINIMUM`}
            title={t('checkout.minimumTitle')}
            amount={formatMoney(deposit)}
            badge={t('checkout.recommended')}
            checked={value === 'MINIMUM'}
            disabled={disabled}
            onSelect={() => onChange('MINIMUM')}
          >
            <span className="text-sm text-secondary">{t('checkout.payNowShort')}</span>
            <span className="mt-2 flex flex-col gap-1 border-t border-border pt-3">
              <span className="flex items-baseline justify-between gap-3 text-base">
                <span className="text-secondary">{t('checkout.laterRow')}</span>
                {remainder !== undefined && (
                  <span className="font-semibold text-primary tabular-nums">
                    {formatMoney(remainder)}
                  </span>
                )}
              </span>
              <span className="text-xs text-secondary">{t('checkout.remainderNoteGeneric')}</span>
            </span>
          </DetailedCard>
        )}
        <DetailedCard
          id={`${id}-FULL`}
          title={fullTitle}
          amount={fullAmount}
          checked={deposit === undefined || value === 'FULL'}
          disabled={disabled}
          onSelect={deposit === undefined ? undefined : () => onChange('FULL')}
        >
          <span className="text-sm text-secondary">{t('checkout.fullNoteDetailed')}</span>
        </DetailedCard>
        {deposit === undefined && (
          <p className="px-1 text-sm text-secondary">{t(fullOnlyKey(reason))}</p>
        )}
      </div>
    )
  }

  if (deposit === undefined) {
    return (
      <div className="flex flex-col gap-2">
        <OptionCard
          id={`${id}-FULL`}
          title={fullTitle}
          amount={fullAmount}
          checked
          disabled={disabled}
        />
        <p className="px-1 text-sm text-secondary">{t(fullOnlyKey(reason))}</p>
      </div>
    )
  }

  return (
    <div role="radiogroup" aria-label={t('checkout.paymentType')} className="flex flex-col gap-3">
      <OptionCard
        id={`${id}-MINIMUM`}
        title={t('checkout.minimumTitle')}
        amount={formatMoney(deposit)}
        note={
          remainder !== undefined
            ? t('checkout.minimumNote', {
                now: formatMoney(deposit),
                rest: formatMoney(remainder),
              })
            : t('checkout.remainderNoteGeneric')
        }
        checked={value === 'MINIMUM'}
        disabled={disabled}
        onSelect={() => onChange('MINIMUM')}
      />
      <OptionCard
        id={`${id}-FULL`}
        title={fullTitle}
        amount={fullAmount}
        note={t('checkout.fullNote')}
        checked={value === 'FULL'}
        disabled={disabled}
        onSelect={() => onChange('FULL')}
      />
    </div>
  )
}

function OptionCard({
  id,
  title,
  amount,
  note,
  checked,
  disabled,
  onSelect,
}: {
  id: string
  title: string
  amount: string
  note?: string
  checked: boolean
  disabled?: boolean
  /** Absent: a lone card with nothing to choose (not a radio). */
  onSelect?: () => void
}) {
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-baseline justify-between gap-3">
          <span id={id} className="text-md font-semibold text-primary">
            {title}
          </span>
          <span
            id={`${id}-amount`}
            className="shrink-0 text-md font-bold text-primary tabular-nums"
          >
            {amount}
          </span>
        </span>
        {note && (
          <span
            id={`${id}-note`}
            className={cx('text-sm', checked ? 'text-primary' : 'text-secondary')}
          >
            {note}
          </span>
        )}
      </span>
      <Dot checked={checked} />
    </>
  )
  const className = cx(
    'flex min-h-16 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors disabled:opacity-60',
    checked ? 'border-accent bg-accent-soft ring-1 ring-accent' : 'border-border bg-background',
  )
  if (!onSelect) {
    return (
      <div className={className} aria-labelledby={`${id} ${id}-amount`}>
        {body}
      </div>
    )
  }
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-labelledby={`${id} ${id}-amount`}
      aria-describedby={note ? `${id}-note` : undefined}
      disabled={disabled}
      onClick={onSelect}
      className={className}
    >
      {body}
    </button>
  )
}

/** One option in the booking checkout: title (and badge), the amount large, then details. */
function DetailedCard({
  id,
  title,
  amount,
  badge,
  checked,
  disabled,
  onSelect,
  children,
}: {
  id: string
  title: string
  amount: string
  badge?: string
  checked: boolean
  disabled?: boolean
  /** Absent: a lone card with nothing to choose (not a radio). */
  onSelect?: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation()
  const body = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span id={id} className="text-md font-semibold text-primary">
          {title}
        </span>
        {badge && (
          <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-text">
            {badge}
          </span>
        )}
      </span>
      <span
        id={`${id}-amount`}
        className={cx(
          'font-bold tabular-nums',
          checked && onSelect ? 'text-2xl text-link' : 'text-lg text-primary',
        )}
      >
        {amount}
      </span>
      {children}
      {checked && onSelect && (
        <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-link">
          <CircleCheck size={16} aria-hidden />
          {t('checkout.selected')}
        </span>
      )}
    </>
  )
  const className = cx(
    'flex w-full flex-col gap-1 rounded-2xl border p-4 text-left transition-colors disabled:opacity-60',
    checked && onSelect ? 'border-accent bg-accent-soft/40' : 'border-border bg-background',
  )
  if (!onSelect) {
    return (
      <div className={className} aria-labelledby={`${id} ${id}-amount`}>
        {body}
      </div>
    )
  }
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-labelledby={`${id} ${id}-amount`}
      disabled={disabled}
      onClick={onSelect}
      className={className}
    >
      {body}
    </button>
  )
}

function Dot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        'flex size-5 shrink-0 items-center justify-center rounded-full border-2',
        checked ? 'border-accent' : 'border-border',
      )}
    >
      {checked && <span className="size-2.5 rounded-full bg-accent" />}
    </span>
  )
}
