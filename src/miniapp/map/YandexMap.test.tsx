import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import '../i18n'
import { YandexMap } from './YandexMap'
import {
  loadYandexMaps,
  resetYandexMapsForTests,
  yandexLanguage,
  type YandexApi,
} from './yandexMaps'
import { stubRuntimeConfig } from '../../test/runtimeConfig'

vi.mock('../stadiums/StadiumMap', () => ({
  StadiumMap: () => <div data-testid="leaflet-still" />,
}))
vi.mock('../components/LocationMap', () => ({
  default: () => <div data-testid="leaflet-picker" />,
}))

const POINT = { lat: 41.3, lon: 69.25 }

function fakeApi() {
  const calls = {
    mapProps: undefined as unknown as Record<string, unknown>,
    tap: undefined as unknown as (o: unknown, e: { coordinates: [number, number] }) => void,
    markerProps: undefined as unknown as Record<string, unknown> & {
      onDragEnd: (c: [number, number]) => void
    },
    markerElement: undefined as unknown as HTMLElement,
    markerUpdates: [] as unknown[],
    behaviors: [] as string[][],
    locations: [] as unknown[],
    updates: [] as unknown[],
    destroyed: 0,
  }
  const api = {
    ready: Promise.resolve(),
    import: () =>
      Promise.resolve({
        YMapOpenMapsButton: class {},
      }),
    YMap: class {
      zoom = 15
      constructor(_el: HTMLElement, props: Record<string, unknown>) {
        calls.mapProps = props
      }
      addChild() {}
      removeChild() {}
      update(p: unknown) {
        calls.updates.push(p)
      }
      setLocation(l: unknown) {
        calls.locations.push(l)
      }
      setBehaviors(b: string[]) {
        calls.behaviors.push(b)
      }
      destroy() {
        calls.destroyed += 1
      }
    },
    YMapDefaultSchemeLayer: class {},
    YMapDefaultFeaturesLayer: class {},
    YMapListener: class {
      constructor(props: { onFastClick: typeof calls.tap }) {
        calls.tap = props.onFastClick
      }
    },
    YMapMarker: class {
      constructor(props: typeof calls.markerProps, el: HTMLElement) {
        calls.markerProps = props
        calls.markerElement = el
      }
      update(p: unknown) {
        calls.markerUpdates.push(p)
      }
    },
    YMapControls: class {
      addChild() {}
    },
  }
  return { api: api as unknown as YandexApi, calls }
}

beforeEach(() => {
  resetYandexMapsForTests()
  delete window.ymaps3
})
afterEach(() => {
  stubRuntimeConfig({ yandexMapsApiKey: '' })
  document.documentElement.removeAttribute('data-theme')
  document.head.querySelectorAll('script[src*="api-maps"]').forEach((s) => s.remove())
})

describe('loadYandexMaps', () => {
  it('rejects without a key, and adds no script', async () => {
    await expect(loadYandexMaps('uz')).rejects.toThrow()
    expect(document.head.querySelector('script[src*="api-maps"]')).toBeNull()
  })

  it('asks for Russian for Uzbek users: Yandex has no Uzbek', async () => {
    expect(yandexLanguage('uz')).toBe('ru_RU')
    expect(yandexLanguage('ru')).toBe('ru_RU')
    expect(yandexLanguage('en')).toBe('en_US')
    stubRuntimeConfig({ yandexMapsApiKey: 'k1' })
    const loaded = loadYandexMaps('uz')
    await waitFor(() =>
      expect(document.head.querySelector('script[src*="api-maps"]')).not.toBeNull(),
    )
    const script = document.head.querySelector<HTMLScriptElement>('script[src*="api-maps"]')!
    expect(script.src).toBe('https://api-maps.yandex.ru/v3/?apikey=k1&lang=ru_RU')
    window.ymaps3 = fakeApi().api
    script.onload?.(new Event('load'))
    await expect(loaded).resolves.toBe(window.ymaps3)
  })

  it('rejects when the script fails, and loads only once', async () => {
    stubRuntimeConfig({ yandexMapsApiKey: 'k1' })
    const first = loadYandexMaps('uz')
    expect(loadYandexMaps('uz')).toBe(first)
    await waitFor(() =>
      expect(document.head.querySelector('script[src*="api-maps"]')).not.toBeNull(),
    )
    document.head
      .querySelector<HTMLScriptElement>('script[src*="api-maps"]')!
      .onerror?.(new Event('error'))
    await expect(first).rejects.toThrow()
  })
})

describe('YandexMap', () => {
  const withApi = () => {
    const fake = fakeApi()
    window.ymaps3 = fake.api
    stubRuntimeConfig({ yandexMapsApiKey: 'k1' })
    return fake
  }

  it('falls back to the still Leaflet map when there is no key', async () => {
    render(<YandexMap point={POINT} />)
    expect(await screen.findByTestId('leaflet-still')).toBeInTheDocument()
  })

  it('falls back to the Leaflet picker when the API fails', async () => {
    stubRuntimeConfig({ yandexMapsApiKey: 'k1' })
    window.ymaps3 = { ...fakeApi().api, ready: Promise.reject(new Error('blocked')) }
    render(<YandexMap point={POINT} onPick={vi.fn()} />)
    expect(await screen.findByTestId('leaflet-picker')).toBeInTheDocument()
  })

  describe('explains the fallback once, in the console', () => {
    let warn: MockInstance<typeof console.warn>
    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    })
    afterEach(() => warn.mockRestore())

    it('names the missing key, for any number of maps', async () => {
      render(
        <>
          <YandexMap point={POINT} />
          <YandexMap point={POINT} />
        </>,
      )
      expect(await screen.findAllByTestId('leaflet-still')).toHaveLength(2)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0]![0]).toContain('YANDEX_MAPS_API_KEY')
    })

    it('says the script failed, and never prints the key', async () => {
      stubRuntimeConfig({ yandexMapsApiKey: 'secret-key-1' })
      render(<YandexMap point={POINT} />)
      await waitFor(() =>
        expect(document.head.querySelector('script[src*="api-maps"]')).not.toBeNull(),
      )
      act(() => {
        document.head
          .querySelector<HTMLScriptElement>('script[src*="api-maps"]')!
          .onerror?.(new Event('error'))
      })
      expect(await screen.findByTestId('leaflet-still')).toBeInTheDocument()
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0]![0]).toContain('Referer')
      expect(JSON.stringify(warn.mock.calls)).not.toContain('secret-key-1')
    })

    it('hides the key inside an error from Yandex too', async () => {
      stubRuntimeConfig({ yandexMapsApiKey: 'secret-key-1' })
      window.ymaps3 = {
        ...fakeApi().api,
        ready: Promise.reject(new Error('bad apikey=secret-key-1')),
      }
      render(<YandexMap point={POINT} />)
      expect(await screen.findByTestId('leaflet-still')).toBeInTheDocument()
      expect(JSON.stringify(warn.mock.calls)).not.toContain('secret-key-1')
    })

    it('labels a missing key', async () => {
      render(<YandexMap point={POINT} />)
      await screen.findByTestId('leaflet-still')
      expect(warn.mock.calls[0]![0]).toContain('using OpenStreetMap (Leaflet) — no-key:')
    })

    it('labels a failed script as a load error', async () => {
      stubRuntimeConfig({ yandexMapsApiKey: 'k1' })
      const loaded = loadYandexMaps('uz')
      await waitFor(() =>
        expect(document.head.querySelector('script[src*="api-maps"]')).not.toBeNull(),
      )
      document.head
        .querySelector<HTMLScriptElement>('script[src*="api-maps"]')!
        .onerror?.(new Event('error'))
      await expect(loaded).rejects.toMatchObject({ kind: 'load-error' })
    })

    it('labels a refused key as an auth error', async () => {
      stubRuntimeConfig({ yandexMapsApiKey: 'secret-key-1' })
      window.ymaps3 = {
        ...fakeApi().api,
        ready: Promise.reject(new Error('Invalid api key secret-key-1')),
      }
      render(<YandexMap point={POINT} />)
      await screen.findByTestId('leaflet-still')
      expect(warn.mock.calls[0]![0]).toContain('auth-error:')
      expect(JSON.stringify(warn.mock.calls)).not.toContain('secret-key-1')
    })

    it('gives up on an API that never becomes ready, as a timeout', async () => {
      vi.useFakeTimers()
      try {
        stubRuntimeConfig({ yandexMapsApiKey: 'k1' })
        window.ymaps3 = { ...fakeApi().api, ready: new Promise(() => undefined) }
        const loaded = loadYandexMaps('uz')
        const settled = expect(loaded).rejects.toMatchObject({ kind: 'timeout' })
        await vi.advanceTimersByTimeAsync(10_000)
        await settled
      } finally {
        vi.useRealTimers()
      }
    })

    it('names what the CSP blocked, by origin only, never the key', async () => {
      stubRuntimeConfig({ yandexMapsApiKey: 'secret-key-1' })
      render(<YandexMap point={POINT} />)
      await waitFor(() =>
        expect(document.head.querySelector('script[src*="api-maps"]')).not.toBeNull(),
      )
      const violation = (props: Record<string, string>) =>
        document.dispatchEvent(
          Object.assign(new Event('securitypolicyviolation'), { sourceFile: '', ...props }),
        )
      act(() => {
        violation({
          blockedURI: 'https://yastatic.net/s3/front-maps-static/chunk.js?apikey=secret-key-1',
          effectiveDirective: 'script-src-elem',
        })
        violation({
          blockedURI: 'eval',
          effectiveDirective: 'script-src',
          sourceFile: 'https://api-maps.yandex.ru/v3/',
        })
        // Not the map's: left out.
        violation({ blockedURI: 'https://example.com/x.js', effectiveDirective: 'script-src' })
        document.head
          .querySelector<HTMLScriptElement>('script[src*="api-maps"]')!
          .onerror?.(new Event('error'))
      })
      await screen.findByTestId('leaflet-still')
      const message = String(warn.mock.calls[0]![0])
      expect(message).toContain('load-error:')
      expect(message).toContain(
        "blocked by the CSP: script-src-elem https://yastatic.net, script-src 'eval'",
      )
      expect(message).not.toContain('example.com')
      expect(JSON.stringify(warn.mock.calls)).not.toContain('secret-key-1')
    })
  })

  it('a still map starts on the point, in the app theme, and never drags or zooms', async () => {
    document.documentElement.setAttribute('data-theme', 'dark')
    const { calls } = withApi()
    render(<YandexMap point={POINT} />)
    await waitFor(() => expect(calls.mapProps).toBeDefined())
    expect(calls.mapProps.theme).toBe('dark')
    expect(calls.mapProps.behaviors).toEqual([])
    expect(calls.mapProps.location).toMatchObject({ center: [69.25, 41.3] })
    expect(calls.markerProps.coordinates).toEqual([69.25, 41.3])
    expect(calls.markerProps.draggable).toBe(false)
  })

  it('follows the theme live', async () => {
    const { calls } = withApi()
    render(<YandexMap point={POINT} />)
    await waitFor(() => expect(calls.mapProps).toBeDefined())
    act(() => document.documentElement.setAttribute('data-theme', 'dark'))
    await waitFor(() => expect(calls.updates).toContainEqual({ theme: 'dark' }))
  })

  it('a still map: a tap calls onPress, never unlocks, and shows no “tap to move” hint', async () => {
    const { calls } = withApi()
    const onPress = vi.fn()
    render(<YandexMap point={POINT} onPress={onPress} />)
    await waitFor(() => expect(calls.tap).toBeDefined())
    act(() => calls.tap(undefined, { coordinates: [69.3, 41.4] }))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Surish uchun xaritaga bosing')).toBeNull()
    expect(calls.behaviors.flat()).not.toContain('drag')
  })

  it('a picker starts with one finger left to the page; a tap unlocks dragging, a tap outside locks it again', async () => {
    const { calls } = withApi()
    render(<YandexMap point={POINT} onPick={vi.fn()} />)
    await waitFor(() => expect(calls.tap).toBeDefined())
    expect(calls.mapProps.behaviors).toEqual(['pinchZoom'])
    expect(await screen.findByText('Surish uchun xaritaga bosing')).toBeInTheDocument()
    act(() => calls.tap(undefined, { coordinates: [69.3, 41.4] }))
    expect(calls.behaviors.at(-1)).toContain('drag')
    fireEvent.pointerDown(document.body)
    expect(calls.behaviors.at(-1)).not.toContain('drag')
  })

  it('picker: a tap moves the pin, the pin can be dragged, coordinates come back as lat/lon', async () => {
    const { calls } = withApi()
    const onPick = vi.fn()
    render(<YandexMap point={POINT} onPick={onPick} />)
    await waitFor(() => expect(calls.tap).toBeDefined())
    expect(calls.markerProps.draggable).toBe(true)
    act(() => calls.tap(undefined, { coordinates: [69.3, 41.4] }))
    expect(onPick).toHaveBeenLastCalledWith({ lat: 41.4, lon: 69.3 })
    act(() => calls.markerProps.onDragEnd([69.1, 41.2]))
    expect(onPick).toHaveBeenLastCalledWith({ lat: 41.2, lon: 69.1 })
  })

  it('the pin keeps its own touch handling, so it drags while the map is locked', async () => {
    const { calls } = withApi()
    render(<YandexMap point={POINT} onPick={vi.fn()} />)
    await waitFor(() => expect(calls.markerElement).toBeDefined())
    expect(calls.markerElement.style.getPropertyValue('touch-action')).toBe('none')
  })

  it('flies to a point set from outside, and moves the pin', async () => {
    const { calls } = withApi()
    const { rerender } = render(<YandexMap point={POINT} focus={0} onPick={vi.fn()} />)
    await waitFor(() => expect(calls.markerProps).toBeDefined())
    expect(calls.locations).toHaveLength(0)
    rerender(<YandexMap point={{ lat: 41.5, lon: 69.5 }} focus={1} onPick={vi.fn()} />)
    await waitFor(() => expect(calls.locations).toHaveLength(1))
    expect(calls.locations[0]).toMatchObject({ center: [69.5, 41.5], zoom: 17 })
    expect(calls.markerUpdates).toContainEqual({ coordinates: [69.5, 41.5] })
  })

  it('destroys the map when it leaves the screen', async () => {
    const { calls } = withApi()
    const { unmount } = render(<YandexMap point={POINT} />)
    await waitFor(() => expect(calls.mapProps).toBeDefined())
    unmount()
    expect(calls.destroyed).toBe(1)
  })
})
