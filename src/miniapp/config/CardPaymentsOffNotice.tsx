import { CalendarClock, MessageCircle, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cx } from '../components'
import { openSupport, supportUsername } from '../telegram'

/**
 * What a player sees instead of "pay" while card payments are switched off: a calm "online
 * booking is coming soon", and how to reach the stadium (its phone, when the screen has it)
 * or support (the runtime config's support account, when there is one). Never an error tone —
 * nothing went wrong.
 */
export function CardPaymentsOffNotice({
  stadiumPhone,
  className,
}: {
  /** The stadium's own phone, from its detail; absent where the screen has no stadium. */
  stadiumPhone?: string
  className?: string
}) {
  const { t } = useTranslation()
  const support = supportUsername()
  const text = stadiumPhone
    ? support
      ? 'cardPaymentsOff.contactBoth'
      : 'cardPaymentsOff.contactStadium'
    : support
      ? 'cardPaymentsOff.contactSupport'
      : 'cardPaymentsOff.later'
  return (
    <div
      role="note"
      data-testid="card-payments-off"
      className={cx(
        'flex flex-col gap-2 rounded-xl border border-accent-soft bg-accent-soft p-3',
        className,
      )}
    >
      <p className="flex items-start gap-2 text-md font-semibold text-link-text">
        <CalendarClock size={18} className="mt-0.5 shrink-0" aria-hidden />
        {t('cardPaymentsOff.title')}
      </p>
      <p className="text-sm text-link-text">{t(text)}</p>
      {(stadiumPhone || support) && (
        <div className="flex flex-wrap gap-x-4">
          {stadiumPhone && (
            <a
              href={`tel:${stadiumPhone.replace(/[^\d+]/g, '')}`}
              className="flex min-h-11 items-center gap-1.5 text-md font-semibold text-link-text underline"
            >
              <Phone size={16} aria-hidden />
              {stadiumPhone}
            </a>
          )}
          {support && (
            <button
              type="button"
              onClick={openSupport}
              className="flex min-h-11 items-center gap-1.5 text-md font-semibold text-link-text underline"
            >
              <MessageCircle size={16} aria-hidden />@{support}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
