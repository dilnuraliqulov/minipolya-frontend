import { useQuery } from '@tanstack/react-query'
import { runtimeConfig, shortSha } from '../../../shared/config/runtime'
import { BACKEND_VERSION_QUERY } from '../../../shared/config/version'

/**
 * "Backend 4d55e25 · Frontend 9a1b2c3 · staging" — which builds this page is talking to.
 * The backend's from `GET /api/version`; the frontend's from the image's runtime config.
 * The environment is this deployment's APP_ENV, else the backend's own answer.
 * `—` for anything unknown (a local build has no commit), `…` while the backend answers.
 */
export function VersionFooter() {
  const backend = useQuery(BACKEND_VERSION_QUERY)
  const config = runtimeConfig()
  const backendSha = backend.data ? shortSha(backend.data.commit) : backend.isError ? '—' : '…'
  const env = config.appEnv || backend.data?.env || '—'
  const built = [
    backend.data?.built && `Backend: ${backend.data.built}`,
    config.built && `Frontend: ${config.built}`,
  ]
    .filter(Boolean)
    .join('\n')
  return (
    <p
      title={built || undefined}
      className="border-t border-border pt-3 text-xs text-secondary tabular-nums"
    >
      Backend {backendSha} · Frontend {shortSha(config.commit)} · {env}
    </p>
  )
}
