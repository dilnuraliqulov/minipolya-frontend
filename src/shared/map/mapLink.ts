/**
 * An OpenStreetMap link for a stadium: its coordinates, or a search for its
 * address. Used by both apps ("Xaritada ochish").
 */
export function mapLink({
  latitude,
  longitude,
  address,
}: {
  latitude?: number
  longitude?: number
  address: string
}): string {
  if (latitude !== undefined && longitude !== undefined) {
    return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`
  }
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`
}

/** Yandex Maps with a pin on the point (Yandex writes longitude first). */
export function yandexMapsLink(latitude: number, longitude: number): string {
  return `https://yandex.uz/maps/?pt=${longitude},${latitude}&z=17&l=map`
}

/** Google Maps searching the point, which drops a pin on it. */
export function googleMapsLink(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
}

/**
 * Yandex Maps building a route from wherever the user is to the point (`rtext=~lat,lon`:
 * an empty start means "my location"). On a phone with Yandex Maps or Navigator
 * installed, the system usually offers to open it there.
 */
export function yandexRouteLink(latitude: number, longitude: number): string {
  return `https://yandex.uz/maps/?rtext=~${latitude},${longitude}&rtt=auto`
}

/** Google Maps directions from the user's location to the point. */
export function googleRouteLink(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
}

/** Yandex Go's app code and AppMetrica tracking id for its store page, as Yandex documents them. */
const YANDEX_GO_APP_CODE = 3
const YANDEX_GO_TRACKING_ID = '1178268795219780156'

/**
 * Yandex Go (taxi) with the point as the destination; the start is left to the app (the
 * user's location). Yandex's documented order link
 * (yandex.ru/support/taxi-distr/ru/api/deeplinks): it opens the app when it is installed,
 * and the store or the website otherwise. `lang` is the app's language (default Russian).
 */
export function yandexGoLink(latitude: number, longitude: number, lang?: string): string {
  const params = new URLSearchParams({
    'end-lat': String(latitude),
    'end-lon': String(longitude),
    appmetrica_tracking_id: YANDEX_GO_TRACKING_ID,
  })
  if (lang) params.set('lang', lang)
  return `https://${YANDEX_GO_APP_CODE}.redirect.appmetrica.yandex.com/route?${params.toString()}`
}

/** Uzbekistan's bounding box, as the backend checks a stadium's location ("Location must be inside Uzbekistan"). */
export const UZBEKISTAN_BOUNDS = { latMin: 37.1, latMax: 45.6, lonMin: 55.9, lonMax: 73.2 } as const

export function isInUzbekistan(latitude: number, longitude: number): boolean {
  const b = UZBEKISTAN_BOUNDS
  return (
    latitude >= b.latMin && latitude <= b.latMax && longitude >= b.lonMin && longitude <= b.lonMax
  )
}

/** Tashkent's centre, where a map with no point yet starts. */
export const TASHKENT = { lat: 41.2995, lon: 69.2401 } as const
