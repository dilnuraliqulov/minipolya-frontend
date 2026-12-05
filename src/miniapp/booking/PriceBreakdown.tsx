import { ReceiptText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '../components'
import { formatMoney } from '../format'

/**
 * The price, as the backend breaks it down: the pitch part (the owner's price exactly as
 * set, or a team's half of it), the platform's service fee, and the total. Nothing is added
 * up here — `total` is the backend's figure too. The ATMOS card fee is never shown.
 */
export function PriceBreakdown({
  pitchLabel,
  pitch,
  serviceFee,
  total,
  className,
  title,
  totalLabel,
}: {
  /** "Maydon narxi", or "Maydon ulushi (yarmi)" for a team. */
  pitchLabel: string
  pitch: number
  serviceFee: number
  total: number
  className?: string
  /** The heading; "Narx tafsiloti" by default. */
  title?: string
  /** The last row's label; "Jami" by default. */
  totalLabel?: string
}) {
  const { t } = useTranslation()
  return (
    <Card
      className={className ?? 'flex flex-col gap-2 p-4'}
      role="region"
      aria-labelledby="price-breakdown"
    >
      <h2
        id="price-breakdown"
        className="flex items-center gap-2 text-lg font-semibold text-primary"
      >
        <ReceiptText size={18} className="text-link" aria-hidden />
        {title ?? t('checkout.breakdown')}
      </h2>
      <dl className="flex flex-col gap-2 text-base">
        <div className="flex justify-between gap-3">
          <dt className="text-secondary">{pitchLabel}</dt>
          <dd className="text-primary tabular-nums">{formatMoney(pitch)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-secondary">{t('checkout.serviceFee')}</dt>
          <dd className="text-primary tabular-nums">{formatMoney(serviceFee)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-border pt-2">
          <dt className="text-md font-semibold text-primary">
            {totalLabel ?? t('checkout.total')}
          </dt>
          <dd className="text-md font-bold text-primary tabular-nums">{formatMoney(total)}</dd>
        </div>
      </dl>
    </Card>
  )
}

/** "Hozir toʻlanadi: …" — the line right above the pay button. */
export function PayNowLine({ amount }: { amount: number }) {
  const { t } = useTranslation()
  return (
    <p className="flex items-baseline justify-between gap-3 px-1 text-base">
      <span className="text-secondary">{t('checkout.payNow')}</span>
      <span className="text-lg font-bold text-primary tabular-nums">{formatMoney(amount)}</span>
    </p>
  )
}
