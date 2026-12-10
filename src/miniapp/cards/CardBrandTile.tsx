import { CreditCard } from 'lucide-react'
import { cx } from '../components'

/**
 * The card system's tile: UZCARD / HUMO as text (brand names, not translated),
 * any other type a card icon. Tokens only.
 */
export function CardBrandTile({ cardType, small = false }: { cardType: string; small?: boolean }) {
  const type = cardType.toLowerCase()
  // small: the logo row under the checkout's pay button.
  const base = cx(
    'flex shrink-0 items-center justify-center',
    small ? 'h-5 rounded-xs px-1.5 leading-none' : 'h-8 w-11 rounded-sm',
  )
  if (type.includes('humo')) {
    return <span className={cx(base, 'bg-primary text-2xs font-bold text-background')}>HUMO</span>
  }
  if (type.includes('uzcard')) {
    return (
      <span className={cx(base, 'bg-success-fill text-2xs font-bold text-on-fill')}>UZCARD</span>
    )
  }
  return (
    <span className={cx(base, 'bg-surface text-secondary')}>
      <CreditCard size={18} aria-hidden />
    </span>
  )
}
