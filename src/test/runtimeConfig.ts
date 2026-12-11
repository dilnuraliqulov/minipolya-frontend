import type { RawRuntimeConfig } from '../shared/config/runtime'

/**
 * Sets what `/runtime-config.js` would have set, for one test — the production path of
 * `runtimeConfig()`. `src/test/setup.ts` clears it after every test.
 */
export function stubRuntimeConfig(values: RawRuntimeConfig): void {
  window.__MINIPOLYA_CONFIG__ = { ...window.__MINIPOLYA_CONFIG__, ...values }
}

export function clearRuntimeConfig(): void {
  delete window.__MINIPOLYA_CONFIG__
}
