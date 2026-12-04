import { Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatTime } from '../../shared/format'
import type { PaymentOption } from '../api/bookings'
import type { TeamGameQuote } from '../api/games'
import { PaymentOptions } from '../booking/PaymentOptions'
import { PriceBreakdown } from '../booking/PriceBreakdown'
import { isAhead } from '../bookings/when'
import { formatLongDate } from '../format'
import type { TeamQuoteChoice } from './teamQuote'

/**
 * A team's payment on creating or joining a team game, every figure from the quote: the
 * breakdown (Maydon ulushi (yarmi) · Xizmat haqi · Jami), the two option cards — both teams
 * choose on their own — and the cancellation deadline. The creating team is told plainly what
 * a hold is: the money is blocked on the card until an opponent comes.
 */
export function TeamPaymentChoice({
  quote,
  choice,
  value,
  onChange,
  disabled,
  creating = false,
}: {
  quote: TeamGameQuote
  choice: TeamQuoteChoice
  value: PaymentOption
  onChange: (option: PaymentOption) => void
  disabled?: boolean
  /** The creating team: its money goes on hold, not charged. */
  creating?: boolean
}) {
  const { t } = useTranslation()
  return (
    <>
      {quote.pitchShare !== undefined && quote.serviceFee !== undefined && (
        <PriceBreakdown
          pitchLabel={t('team.pitchShare')}
          pitch={quote.pitchShare}
          serviceFee={quote.serviceFee}
          total={quote.totalAmount ?? choice.full.amount}
        />
      )}
      <section className="flex flex-col gap-3" aria-labelledby="team-payment-type">
        <h3 id="team-payment-type" className="text-lg font-semibold text-primary">
          {t('checkout.paymentType')}
        </h3>
        <PaymentOptions
          value={value}
          onChange={onChange}
          total={choice.full.amount}
          deposit={choice.minimum?.amount}
          remainder={choice.minimum?.remainderAmount}
          reason={quote.minimumUnavailableReason}
          disabled={disabled}
        />
        {creating && (
          <p className="flex gap-2 rounded-xl bg-accent-soft p-3 text-sm text-primary">
            <Lock size={16} className="mt-0.5 shrink-0 text-link" aria-hidden />
            {t('team.holdExplain')}
          </p>
        )}
        {isAhead(quote.cancellationDeadline) && (
          <p className="text-sm text-secondary">
            {t('game.deadline', {
              date: formatLongDate(quote.cancellationDeadline),
              time: formatTime(quote.cancellationDeadline),
            })}
          </p>
        )}
      </section>
    </>
  )
}
