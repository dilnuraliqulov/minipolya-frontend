/** Why only the full payment is offered — the backend's `minimumUnavailableReason`. */
export type MinimumReason = 'minimum_not_above_fee' | 'minimum_not_below_full' | string

/** The one-line reason under a lone "Toʻliq toʻlov" card. */
export function fullOnlyKey(
  reason?: MinimumReason,
): 'checkout.fullOnlyBelowFee' | 'checkout.fullOnlyAboveFull' | 'checkout.fullOnly' {
  if (reason === 'minimum_not_above_fee') return 'checkout.fullOnlyBelowFee'
  if (reason === 'minimum_not_below_full') return 'checkout.fullOnlyAboveFull'
  return 'checkout.fullOnly'
}
