import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { clearRuntimeConfig } from './runtimeConfig'

// Page tests render whole pages through the router, waiting on several
// requests; on a busy machine the default 1 s wait is too tight.
configure({ asyncUtilTimeout: 3000 })

// A developer's .env.local must not change what the tests see: runtimeConfig() falls back
// to these in dev (and Vitest runs as dev), so blank them all — no key means Leaflet.
for (const name of [
  'VITE_APP_ENV',
  'VITE_TELEGRAM_BOT_USERNAME',
  'VITE_TELEGRAM_APP_NAME',
  'VITE_TELEGRAM_SUPPORT_USERNAME',
  'VITE_YANDEX_MAPS_API_KEY',
]) {
  vi.stubEnv(name, '')
}

afterEach(() => {
  cleanup()
  clearRuntimeConfig()
  // The Mini App remembers the last directions app; every test starts with none chosen.
  globalThis.localStorage?.removeItem('minipolya-miniapp-directions')
})
