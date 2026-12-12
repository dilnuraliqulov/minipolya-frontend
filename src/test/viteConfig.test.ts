import { afterEach, describe, expect, it, vi } from 'vitest'

/**
 * The preview server is how the production build is served, so what it forwards, who may
 * reach it and what it sends back are part of the deployment, not a local convenience.
 */
async function loadConfig() {
  vi.resetModules()
  const config = (await import('../../vite.config')).default
  // `defineConfig` with a plain object returns that object.
  if (typeof config === 'function') throw new Error('expected a plain config object')
  return config
}

describe('vite preview config', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    delete process.env.BACKEND_INTERNAL_URL
  })

  it('forwards /api to BACKEND_INTERNAL_URL, uploaded photos included', async () => {
    process.env.BACKEND_INTERNAL_URL = 'http://backend:8080'

    const config = await loadConfig()

    // /api/uploads/** is under /api, so this one rule carries the photos too.
    expect(config.preview?.proxy).toEqual({ '/api': 'http://backend:8080' })
  })

  it('falls back to the local backend when no internal URL is set', async () => {
    const config = await loadConfig()

    expect(config.preview?.proxy).toEqual({ '/api': 'http://localhost:8080' })
  })

  it('allows the tunnels, for testing inside Telegram from a laptop', async () => {
    // A Mini App needs an https URL Telegram can open, which is what a tunnel gives a
    // local machine. Vite answers 403 to any Host not on this list.
    const config = await loadConfig()

    for (const hosts of [config.preview?.allowedHosts, config.server?.allowedHosts]) {
      expect(hosts).toContain('.trycloudflare.com')
      expect(hosts).toContain('.ngrok-free.app')
    }
  })

  it('does not allow arbitrary hosts', async () => {
    // The deployed site is served by Caddy, not by this process, so no deployment host
    // belongs here — and `true` (allow anything) would let a stranger's domain point at
    // a preview server and be answered.
    const config = await loadConfig()

    expect(config.preview?.allowedHosts).not.toBe(true)
    expect(config.server?.allowedHosts).not.toBe(true)
    expect(config.preview?.allowedHosts).toHaveLength(2)
  })

  it('sends the security headers', async () => {
    const headers = (await loadConfig()).preview?.headers as Record<string, string>

    expect(headers['Strict-Transport-Security']).toContain('max-age=31536000')
    expect(headers['X-Content-Type-Options']).toBe('nosniff')
    // The Yandex Maps key is restricted by Referer, so the origin has to be sent.
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
  })

  it('allows only what the apps load, in the CSP', async () => {
    const headers = (await loadConfig()).preview?.headers as Record<string, string>
    const csp = headers['Content-Security-Policy'] ?? ''
    const directive = (name: string) =>
      csp
        .split('; ')
        .find((part) => part.startsWith(`${name} `))
        ?.slice(name.length + 1) ?? ''

    expect(directive('default-src')).toBe("'self'")
    // Telegram's bridge and the Yandex Maps API, and nothing else off-site.
    expect(directive('script-src')).toContain('https://telegram.org')
    expect(directive('script-src')).toContain('https://api-maps.yandex.ru')
    // Map tiles: Yandex, and OpenStreetMap for the Leaflet fallback and the admin panel.
    expect(directive('img-src')).toContain('https://*.maps.yandex.net')
    expect(directive('img-src')).toContain('https://*.openstreetmap.org')
    expect(directive('img-src')).toContain('https://t.me')
    expect(directive('img-src')).toContain('https://*.telesco.pe')
    // Our own API is same-origin through the proxy.
    expect(directive('connect-src')).toContain("'self'")
    // Embeddable inside Telegram's web clients, by nobody else.
    expect(directive('frame-ancestors')).toBe(
      'https://web.telegram.org https://*.telegram.org https://telegram.org',
    )
    expect(directive('object-src')).toBe("'none'")
  })

  it("allows what Yandex Maps v3 needs for the basic map, and nothing it doesn't", async () => {
    const headers = (await loadConfig()).preview?.headers as Record<string, string>
    const csp = headers['Content-Security-Policy'] ?? ''
    const sources = (name: string) =>
      (
        csp
          .split('; ')
          .find((part) => part.startsWith(`${name} `))
          ?.slice(name.length + 1) ?? ''
      ).split(' ')

    // Yandex's "CSP rules for basic API operation"
    // (yandex.com/maps-api/docs/js-api/common/connection/csp.html).
    const api = ['https://api-maps.yandex.ru', 'https://*.api-maps.yandex.ru']
    expect(sources('script-src')).toEqual(
      expect.arrayContaining([...api, 'https://yastatic.net', "'unsafe-eval'"]),
    )
    expect(sources('connect-src')).toEqual(
      expect.arrayContaining([...api, 'https://*.maps.yandex.net']),
    )
    expect(sources('style-src')).toEqual(expect.arrayContaining([...api, 'https://yastatic.net']))
    expect(sources('img-src')).toEqual(
      expect.arrayContaining([
        'data:',
        ...api,
        'https://*.maps.yandex.net',
        'https://yastatic.net',
      ]),
    )
    expect(sources('worker-src')).toEqual(
      expect.arrayContaining(['data:', ...api, 'https://yastatic.net']),
    )

    // 'unsafe-eval' is for the map's scripts only.
    for (const name of ['default-src', 'style-src', 'connect-src', 'worker-src']) {
      expect(sources(name)).not.toContain("'unsafe-eval'")
    }
    // No suggest, search or routing: the app uses none of them.
    expect(csp).not.toMatch(/suggest-maps|search-maps|api\.routing/)
  })

  it('still lets the OpenStreetMap fallback load', async () => {
    const headers = (await loadConfig()).preview?.headers as Record<string, string>
    const csp = headers['Content-Security-Policy'] ?? ''
    const img = csp.split('; ').find((part) => part.startsWith('img-src ')) ?? ''
    // Leaflet itself is bundled ('self'); its tiles come from OpenStreetMap.
    expect(img).toContain('https://*.tile.openstreetmap.org')
    expect(img).toContain('https://*.openstreetmap.org')
    expect(csp).toContain("script-src 'self'")
    expect(csp).toContain("style-src 'self' 'unsafe-inline'")
  })
})
