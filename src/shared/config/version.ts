import { api } from '../api'

/**
 * `GET /api/version`: which backend build is answering. Public (no JWT), three strings,
 * nothing secret. `commit` is the full sha or `unknown`; `env` is `staging`, `prod`, `dev`
 * or `local`. Shown beside the frontend's own commit (`runtimeConfig().commit`).
 */
export interface BackendVersion {
  commit?: string
  built?: string
  env?: string
}

export const BACKEND_VERSION_QUERY = {
  queryKey: ['backend-version'] as const,
  queryFn: (): Promise<BackendVersion> => api.get<BackendVersion>('/api/version'),
  // It changes only with a deploy; once per page load is plenty.
  staleTime: Infinity,
}
