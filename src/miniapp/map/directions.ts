import { useSyncExternalStore } from 'react'
import { googleRouteLink, yandexGoLink, yandexRouteLink, type LatLon } from '../../shared/map'

/** Where "Yoʻnalish olish" can send the player. */
export const DIRECTIONS_APPS = ['yandex', 'google', 'yandexGo'] as const
export type DirectionsApp = (typeof DIRECTIONS_APPS)[number]

/** The last app the player chose, remembered on this device (a display preference). */
export const DIRECTIONS_STORAGE_KEY = 'minipolya-miniapp-directions'

const isApp = (value: unknown): value is DirectionsApp =>
  DIRECTIONS_APPS.includes(value as DirectionsApp)

/** The app's language as Yandex Go takes it (`uz`, `ru`, `en` are all on its list). */
const goLanguage = (language: string) => (['uz', 'ru', 'en'].includes(language) ? language : 'uz')

/** The link that opens `app` with a route (or a taxi) to the point. */
export function directionsLink(app: DirectionsApp, point: LatLon, language: string): string {
  switch (app) {
    case 'yandex':
      return yandexRouteLink(point.lat, point.lon)
    case 'google':
      return googleRouteLink(point.lat, point.lon)
    case 'yandexGo':
      return yandexGoLink(point.lat, point.lon, goLanguage(language))
  }
}

export function getDirectionsChoice(): DirectionsApp | null {
  try {
    const stored = localStorage.getItem(DIRECTIONS_STORAGE_KEY)
    return isApp(stored) ? stored : null
  } catch {
    return null
  }
}

const listeners = new Set<() => void>()

export function setDirectionsChoice(app: DirectionsApp): void {
  try {
    localStorage.setItem(DIRECTIONS_STORAGE_KEY, app)
  } catch {
    // Storage blocked: nothing is remembered, the sheet just opens again next time.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The remembered app, kept in step across every card on screen. */
export function useDirectionsChoice(): DirectionsApp | null {
  return useSyncExternalStore(subscribe, getDirectionsChoice, () => null)
}
