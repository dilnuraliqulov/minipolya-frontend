import { Nfc } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { CardBrand } from './cardInput'

/**
 * The card as it is being typed: the number fills in over `•` placeholders, four by four,
 * the expiry below it, and the system's name once the first four digits name one.
 * Decorative only (the fields carry the values), so it is hidden from screen readers.
 * The number lives in AddCardSheet's state; this only draws it.
 */
export function CardPreview({
  number,
  expiry,
  brand,
}: {
  number: string
  expiry: string
  brand: CardBrand | null
}) {
  const { t } = useTranslation()
  const shown = number.padEnd(16, '•')
  const groups = [0, 4, 8, 12].map((i) => shown.slice(i, i + 4))
  return (
    <div
      aria-hidden
      className="mx-auto flex h-36 w-full max-w-sm flex-col justify-between rounded-2xl bg-accent p-4 text-on-accent shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold opacity-90">{t('cards.previewHolder')}</span>
        {brand ? (
          // Brand names, not translated.
          <span className="text-lg font-bold italic">{brand === 'humo' ? 'Humo' : 'Uzcard'}</span>
        ) : (
          <Nfc size={22} className="opacity-80" />
        )}
      </div>
      <p className="flex justify-between font-mono text-2xl tracking-wide tabular-nums">
        {groups.map((group, i) => (
          <span key={i}>{group}</span>
        ))}
      </p>
      <p className="font-mono text-md tabular-nums opacity-90">
        {expiry || t('cards.expiryPlaceholder')}
      </p>
    </div>
  )
}
