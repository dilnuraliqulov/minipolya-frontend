import { environmentBadge } from '../../shared/config/runtime'

/**
 * "STAGING" (any environment but prod), pinned to the top centre of the screen over
 * everything, so a tester never mistakes the staging bot for the real one. Nothing on prod
 * or in a local build. It takes no taps and no layout space: in Telegram fullscreen it sits
 * in the free middle of Telegram's Close/⋯ row, otherwise on the header's top edge.
 */
export function EnvBadge() {
  const label = environmentBadge()
  if (!label) return null
  return (
    <span
      data-testid="env-badge"
      className="pointer-events-none fixed top-[var(--tg-safe-top)] left-1/2 z-[100] -translate-x-1/2 rounded-b-sm bg-warning-soft px-2 py-px text-2xs font-semibold tracking-caps text-warning-text"
    >
      {label}
    </span>
  )
}
