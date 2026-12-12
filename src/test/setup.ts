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
  // Unmount first: RTL's cleanup() unmounts inside act(), which flushes any effect still
  // pending — a screen that persists state (the wizard's draft, the remembered directions
  // app, the start route) may write to storage right here. Clearing storage only after it
  // means nothing a test leaves behind reaches the next one. A file's own afterEach runs
  // *before* this one (Vitest runs after-hooks in reverse), so it cannot do this safely.
  cleanup()
  clearRuntimeConfig()
  globalThis.localStorage?.clear()
  globalThis.sessionStorage?.clear()
})
