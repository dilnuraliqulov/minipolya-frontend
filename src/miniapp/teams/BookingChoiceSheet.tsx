import { ArrowLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet, Button } from '../components'

/**
 * "Qanday band qilasiz?" — a captain books alone (the slot's price, large) or looks for an
 * opposing team; the note under the second card says only captains get that choice. Once the
 * hour's opponent deadline has passed (`opponentTooLate`, the slot's `teamGameTooLate` from the
 * backend) the second card is disabled and the note says why.
 */
export function BookingChoiceSheet({
  open,
  subtitle,
  priceText,
  opponentTooLate = false,
  onSelf,
  onOpponent,
  onClose,
}: {
  open: boolean
  subtitle: string
  priceText: string
  opponentTooLate?: boolean
  onSelf: () => void
  onOpponent: () => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const option = (
    title: string,
    text: string,
    onClick: () => void,
    price?: ReactNode,
    disabled = false,
  ) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full flex-col gap-2 rounded-2xl border border-border bg-background px-4 py-4 text-left disabled:opacity-50"
    >
      <span className="flex items-center gap-3">
        <span className="min-w-0 flex-1 text-lg font-semibold text-primary">{title}</span>
        <ChevronRight size={20} className="shrink-0 text-secondary" aria-hidden />
      </span>
      {price}
      <span className="text-sm text-secondary">{text}</span>
    </button>
  )
  return (
    <BottomSheet
      open={open}
      title={t('choice.title')}
      subtitle={subtitle}
      onClose={onClose}
      actions={
        <Button variant="ghost" onClick={onClose}>
          <ArrowLeft size={18} aria-hidden />
          {t('choice.back')}
        </Button>
      }
    >
      {option(
        t('choice.self'),
        t('choice.selfText'),
        onSelf,
        <span className="text-4xl font-bold text-link">{priceText}</span>,
      )}
      <div className="flex flex-col gap-2">
        {option(
          t('choice.opponent'),
          t('choice.opponentText'),
          onOpponent,
          undefined,
          opponentTooLate,
        )}
        <p className="px-1 text-xs text-secondary">
          {opponentTooLate ? t('choice.opponentTooLate') : t('choice.note')}
        </p>
      </div>
    </BottomSheet>
  )
}
