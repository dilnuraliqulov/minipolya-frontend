import { describe, expect, it, vi } from 'vitest'
import { stubRuntimeConfig } from '../../test/runtimeConfig'
import { environmentBadge, runtimeConfig, shortSha } from './runtime'

describe('runtimeConfig', () => {
  it('is all empty when /runtime-config.js set nothing', () => {
    expect(runtimeConfig()).toEqual({
      appEnv: '',
      botUsername: '',
      miniAppShortName: '',
      supportUsername: '',
      yandexMapsApiKey: '',
      commit: '',
      built: '',
    })
  })

  it('reads what the container wrote, trimmed, usernames without @', () => {
    stubRuntimeConfig({
      appEnv: 'staging',
      botUsername: ' @minipolya_test_bot ',
      miniAppShortName: 'app',
      supportUsername: '@minipolya_support',
      yandexMapsApiKey: 'k-1',
      commit: '4d55e25e0123456789abcdef0123456789abcdef',
      built: '2026-12-08T10:15:30Z',
    })
    expect(runtimeConfig()).toEqual({
      appEnv: 'staging',
      botUsername: 'minipolya_test_bot',
      miniAppShortName: 'app',
      supportUsername: 'minipolya_support',
      yandexMapsApiKey: 'k-1',
      commit: '4d55e25e0123456789abcdef0123456789abcdef',
      built: '2026-12-08T10:15:30Z',
    })
  })

  it('ignores anything that is not a string', () => {
    stubRuntimeConfig({ botUsername: 42, appEnv: null, miniAppShortName: { x: 1 } })
    const config = runtimeConfig()
    expect(config.botUsername).toBe('')
    expect(config.appEnv).toBe('')
    expect(config.miniAppShortName).toBe('')
  })

  it('in dev, falls back to .env.local for what the runtime config left empty', () => {
    vi.stubEnv('VITE_TELEGRAM_BOT_USERNAME', '@dev_bot')
    vi.stubEnv('VITE_YANDEX_MAPS_API_KEY', 'dev-key')
    stubRuntimeConfig({ yandexMapsApiKey: 'runtime-key' })
    try {
      expect(runtimeConfig().botUsername).toBe('dev_bot')
      // The runtime value wins when there is one.
      expect(runtimeConfig().yandexMapsApiKey).toBe('runtime-key')
    } finally {
      vi.stubEnv('VITE_TELEGRAM_BOT_USERNAME', '')
      vi.stubEnv('VITE_YANDEX_MAPS_API_KEY', '')
    }
  })

  it('outside dev, never reads a VITE_ value', () => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_TELEGRAM_BOT_USERNAME', 'dev_bot')
    try {
      expect(runtimeConfig().botUsername).toBe('')
    } finally {
      vi.stubEnv('DEV', true)
      vi.stubEnv('VITE_TELEGRAM_BOT_USERNAME', '')
    }
  })
})

describe('environmentBadge', () => {
  it('names every environment but prod, and nothing when it is unknown', () => {
    expect(environmentBadge('staging')).toBe('STAGING')
    expect(environmentBadge('dev')).toBe('DEV')
    expect(environmentBadge('prod')).toBeNull()
    expect(environmentBadge('')).toBeNull()
  })

  it('reads the runtime config by default', () => {
    expect(environmentBadge()).toBeNull()
    stubRuntimeConfig({ appEnv: 'staging' })
    expect(environmentBadge()).toBe('STAGING')
  })
})

describe('shortSha', () => {
  it('shortens a sha and shows — for anything else', () => {
    expect(shortSha('4D55E25E0123456789abcdef0123456789abcdef')).toBe('4d55e25')
    expect(shortSha('unknown')).toBe('—')
    expect(shortSha('')).toBe('—')
    expect(shortSha(undefined)).toBe('—')
  })
})
