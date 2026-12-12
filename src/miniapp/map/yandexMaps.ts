import { runtimeConfig } from '../../shared/config/runtime'
import type { LatLon } from '../../shared/map'

/** The parts of the Yandex Maps JS API v3 we use. Coordinates are [longitude, latitude]. */
type LonLat = [number, number]
type MapTheme = 'light' | 'dark'

interface YMapEntity {
  update(props: Record<string, unknown>): void
}
interface YMapInstance extends YMapEntity {
  addChild(child: unknown): void
  removeChild(child: unknown): void
  setLocation(location: { center?: LonLat; zoom?: number; duration?: number }): void
  setBehaviors(behaviors: string[]): void
  readonly zoom: number
  destroy(): void
}
interface TapEvent {
  coordinates: LonLat
}

export interface YandexApi {
  ready: Promise<unknown>
  import(pkg: string): Promise<Record<string, new (props: object) => unknown>>
  YMap: new (element: HTMLElement, props: object, children?: unknown[]) => YMapInstance
  YMapDefaultSchemeLayer: new (props: object) => unknown
  YMapDefaultFeaturesLayer: new (props: object) => unknown
  YMapListener: new (props: object) => unknown
  YMapMarker: new (props: object, element: HTMLElement) => YMapEntity
  YMapControls: new (props: object) => { addChild(child: unknown): void }
}

declare global {
  interface Window {
    ymaps3?: YandexApi
  }
}

const SCRIPT_URL = 'https://api-maps.yandex.ru/v3/'
const LOAD_TIMEOUT_MS = 10_000

/**
 * The map's interface language. Yandex's v3 list (ru_RU, ru_UA, uk_UA, tr_TR,
 * en_RU, en_US, he_IL, en_IL) has no Uzbek, so Uzbek users get Russian.
 */
export function yandexLanguage(appLanguage: string): string {
  return appLanguage === 'en' ? 'en_US' : 'ru_RU'
}

/**
 * Why the maps fell back to OpenStreetMap:
 * - `no-key`: the runtime config has no Yandex key;
 * - `load-error`: the script did not load (network, CSP, or Yandex refused the request);
 * - `timeout`: the script or `ymaps3.ready` did not finish in time — a CSP that blocks
 *   the API's chunks or its `eval` usually ends here;
 * - `auth-error`: Yandex refused the key or this site's Referer;
 * - `api-error`: anything else the API threw.
 */
export type YandexFallbackKind = 'no-key' | 'load-error' | 'timeout' | 'auth-error' | 'api-error'

export class YandexLoadError extends Error {
  readonly kind: YandexFallbackKind
  constructor(kind: YandexFallbackKind, message: string) {
    super(message)
    this.name = 'YandexLoadError'
    this.kind = kind
  }
}

const AUTH_PATTERN = /api ?key|apikey|referr?er|forbidden|\b40[13]\b|unauthori[sz]ed|invalid key/i

function withTimeout<T>(promise: Promise<T>, what: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(
      () =>
        reject(new YandexLoadError('timeout', `${what} did not finish in ${LOAD_TIMEOUT_MS} ms`)),
      LOAD_TIMEOUT_MS,
    )
    promise.then(
      (value) => {
        window.clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        window.clearTimeout(timer)
        reject(error instanceof Error ? error : new Error(String(error)))
      },
    )
  })
}

function injectScript(key: string, language: string): Promise<void> {
  return withTimeout(
    new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = `${SCRIPT_URL}?apikey=${encodeURIComponent(key)}&lang=${language}`
      script.async = true
      script.onload = () => resolve()
      script.onerror = () =>
        reject(
          new YandexLoadError(
            'load-error',
            'the Yandex script did not load: invalid key, this HTTP Referer not allowed, blocked by the CSP, or a blocked network',
          ),
        )
      document.head.appendChild(script)
    }),
    'the Yandex script',
  )
}

/** Yandex's hosts, as the CSP names them. */
const YANDEX_HOST = /(^|\.)(yandex\.ru|yandex\.net|yastatic\.net)$/

/**
 * A CSP violation as "<directive> <origin>" — only the origin, never the full URL (the
 * script URL carries the key). Undefined when it is not about the map.
 */
function describeViolation(event: SecurityPolicyViolationEvent): string | undefined {
  const blocked = event.blockedURI
  if (blocked === 'eval' || blocked === 'wasm-eval' || blocked === 'inline') {
    let source = ''
    try {
      source = new URL(event.sourceFile).hostname
    } catch {
      // no source file: keep it unnamed
    }
    if (source && !YANDEX_HOST.test(source)) return undefined
    return `${event.effectiveDirective} '${blocked}'`
  }
  try {
    const url = new URL(blocked)
    if (!YANDEX_HOST.test(url.hostname)) return undefined
    return `${event.effectiveDirective} ${url.origin}`
  } catch {
    return undefined
  }
}

let loading: Promise<YandexApi> | null = null

/**
 * Loads the API once, the first time a screen with a map opens. Rejects with a
 * `YandexLoadError` with no key, when the script fails or times out, or when the API
 * does not become ready; the outcome is kept, so a blocked API is not asked for again
 * on every map. CSP violations against Yandex's hosts while loading are named in the
 * error, so a too-strict policy shows up in the console.
 */
export function loadYandexMaps(appLanguage: string): Promise<YandexApi> {
  if (loading) return loading
  const violations = new Set<string>()
  const onViolation = (event: SecurityPolicyViolationEvent) => {
    const described = describeViolation(event)
    if (described) violations.add(described)
  }
  loading = (async () => {
    const key = runtimeConfig().yandexMapsApiKey
    if (!key) throw new YandexLoadError('no-key', 'YANDEX_MAPS_API_KEY is not set (runtime config)')
    document.addEventListener('securitypolicyviolation', onViolation)
    try {
      if (!window.ymaps3) await injectScript(key, yandexLanguage(appLanguage))
      const api = window.ymaps3
      if (!api)
        throw new YandexLoadError('load-error', 'the Yandex script loaded but defined no ymaps3')
      await withTimeout(Promise.resolve(api.ready), 'ymaps3.ready')
      return api
    } catch (error) {
      const known =
        error instanceof YandexLoadError
          ? error
          : new YandexLoadError(
              AUTH_PATTERN.test(String(error)) ? 'auth-error' : 'api-error',
              error instanceof Error ? error.message : String(error),
            )
      if (violations.size === 0) throw known
      throw new YandexLoadError(
        known.kind,
        `${known.message}; blocked by the CSP: ${[...violations].join(', ')}`,
      )
    } finally {
      document.removeEventListener('securitypolicyviolation', onViolation)
    }
  })()
  return loading
}

let fallbackExplained = false

/**
 * Once per page: why the maps are OpenStreetMap (Leaflet) and not Yandex — in production
 * too, so a staging problem can be read from the console. Never prints the key.
 */
export function explainYandexFallback(error: unknown): void {
  if (fallbackExplained) return
  fallbackExplained = true
  const key = runtimeConfig().yandexMapsApiKey
  const kind: YandexFallbackKind = error instanceof YandexLoadError ? error.kind : 'api-error'
  const raw = error instanceof Error ? error.message : String(error)
  const reason = key ? raw.replaceAll(key, '***').replaceAll(encodeURIComponent(key), '***') : raw
  console.warn(`[YandexMap] using OpenStreetMap (Leaflet) — ${kind}: ${reason}`)
}

export function resetYandexMapsForTests(): void {
  loading = null
  fallbackExplained = false
}

/** A picker without a tap leaves one finger to the page; two fingers still zoom it. */
const LOCKED = ['pinchZoom']
const UNLOCKED = ['drag', 'pinchZoom', 'dblClick']
/** A still map (a pitch's location) never moves: no drag, no zoom; the page scrolls over it. */
const STILL: string[] = []

const toLonLat = (point: LatLon): LonLat => [point.lon, point.lat]

export interface YandexMapOptions {
  center: LatLon
  zoom: number
  theme: MapTheme
  point: LatLon | null
  pinElement: () => HTMLElement
  /** The pin can be dragged. */
  draggable: boolean
  /** Never moves or zooms (`setUnlocked` does nothing): a preview inside a scrolling page. */
  still?: boolean
  onTap: (point: LatLon) => void
  onDragEnd: (point: LatLon) => void
}

export interface YandexMapHandle {
  setTheme(theme: MapTheme): void
  setPoint(point: LatLon | null): void
  flyTo(point: LatLon, zoom: number, animate: boolean): void
  zoomBy(delta: number): void
  setUnlocked(unlocked: boolean): void
  destroy(): void
}

/**
 * Builds one map. Yandex's logo, copyright and "Open in Yandex Maps" stay as Yandex draws
 * them: the Maps API terms (yandex.ru/legal/maps_api, 4.1.3.1 and 4.1.3.3) require the
 * «Открыть в Картах» button to be shown and never hidden or covered.
 */
export function createYandexMap(
  api: YandexApi,
  element: HTMLElement,
  options: YandexMapOptions,
): YandexMapHandle {
  const map = new api.YMap(
    element,
    {
      location: { center: toLonLat(options.center), zoom: options.zoom },
      theme: options.theme,
      behaviors: options.still ? STILL : LOCKED,
    },
    [new api.YMapDefaultSchemeLayer({}), new api.YMapDefaultFeaturesLayer({})],
  )
  map.addChild(
    new api.YMapListener({
      layer: 'any',
      onFastClick: (_object: unknown, event: TapEvent) => {
        const [lon, lat] = event.coordinates
        options.onTap({ lat, lon })
      },
    }),
  )

  let destroyed = false
  // Not fatal if it is missing: the screens also have their own link to Yandex Maps.
  // The package's current name, then the older one the Russian docs still show.
  api
    .import('@yandex/ymaps3-controls-extra')
    .catch(() => api.import('@yandex/controls-extra'))
    .then((extra) => {
      const Button = extra.YMapOpenMapsButton
      if (destroyed || !Button) return
      const controls = new api.YMapControls({ position: 'top right' })
      controls.addChild(new Button({}))
      map.addChild(controls)
    })
    .catch(() => undefined)

  let marker: YMapEntity | null = null
  const setPoint: YandexMapHandle['setPoint'] = (point) => {
    if (!point) {
      if (marker) map.removeChild(marker)
      marker = null
    } else if (marker) {
      marker.update({ coordinates: toLonLat(point) })
    } else {
      marker = new api.YMapMarker(
        {
          coordinates: toLonLat(point),
          draggable: options.draggable,
          mapFollowsOnDrag: false,
          onDragEnd: ([lon, lat]: LonLat) => options.onDragEnd({ lat, lon }),
        },
        options.pinElement(),
      )
      map.addChild(marker)
    }
  }
  setPoint(options.point)

  return {
    setTheme: (theme) => map.update({ theme }),
    setPoint,
    flyTo: (point, zoom, animate) =>
      map.setLocation({ center: toLonLat(point), zoom, duration: animate ? 400 : 0 }),
    zoomBy: (delta) => map.setLocation({ zoom: map.zoom + delta, duration: 200 }),
    setUnlocked: (unlocked) => {
      if (!options.still) map.setBehaviors(unlocked ? UNLOCKED : LOCKED)
    },
    destroy: () => {
      destroyed = true
      map.destroy()
    },
  }
}
