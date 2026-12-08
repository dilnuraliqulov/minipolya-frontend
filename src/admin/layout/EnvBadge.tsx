import { environmentBadge } from '../../shared/config/runtime'
import { StatusBadge } from '../components/StatusBadge'

/**
 * "STAGING" (any environment but prod) in the header, so a staging tab is never mistaken
 * for production. Nothing on prod or in a local build. From the runtime config's APP_ENV.
 */
export function EnvBadge() {
  const label = environmentBadge()
  if (!label) return null
  return (
    <span title="Sinov muhiti — bu production emas" className="shrink-0">
      <StatusBadge tone="warning">{label}</StatusBadge>
    </span>
  )
}
