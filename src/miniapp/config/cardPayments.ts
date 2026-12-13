import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { api, API_CODES, type ApiError } from '../../shared/api'

/**
 * `GET /api/config` — public, no sign-in: the switches the Mini App reads before it offers a
 * flow. Today only the card-payment kill switch, which an admin turns in Sozlamalar.
 */
export interface PublicConfig {
  /**
   * False: no card payment and no card binding can start — booking, paying (the rest),
   * team-game create / join and adding a card are replaced by "Tez orada". Browsing,
   * availability, cancellations and the owner's walk-ins are unaffected.
   */
  cardPaymentsEnabled: boolean
}

export const PUBLIC_CONFIG_KEY = ['config'] as const

export function getPublicConfig(): Promise<PublicConfig> {
  return api.get<PublicConfig>('/api/config')
}

/** Read once on start (main.tsx), before any screen needs it. */
export function prefetchPublicConfig(queryClient: QueryClient): Promise<void> {
  return queryClient.prefetchQuery({ queryKey: PUBLIC_CONFIG_KEY, queryFn: getPublicConfig })
}

/**
 * The API client's `onError`: a 409 `CARD_PAYMENTS_DISABLED` means the switch is off right
 * now, whatever was read earlier — every screen switches to the notice at once, and the
 * config is read again to be sure.
 */
export function cardPaymentsErrorHandler(queryClient: QueryClient) {
  return (error: ApiError) => {
    if (error.code !== API_CODES.cardPaymentsDisabled) return
    queryClient.setQueryData<PublicConfig>(PUBLIC_CONFIG_KEY, { cardPaymentsEnabled: false })
    void queryClient.invalidateQueries({ queryKey: PUBLIC_CONFIG_KEY })
  }
}

/**
 * Whether card payments are switched off. Only a clear `false` from the backend turns the
 * card flows off: while the config loads, or if it cannot be read, they stay as they are
 * (the backend refuses them anyway, with 409 `CARD_PAYMENTS_DISABLED`, which flips this).
 *
 * Read again whenever the player comes back to the app (`visibilitychange`), so an admin's
 * switch takes effect without reopening it.
 */
export function useCardPaymentsOff(): boolean {
  const queryClient = useQueryClient()
  const config = useQuery({ queryKey: PUBLIC_CONFIG_KEY, queryFn: getPublicConfig })
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      void queryClient.invalidateQueries({ queryKey: PUBLIC_CONFIG_KEY })
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [queryClient])
  return config.data?.cardPaymentsEnabled === false
}
