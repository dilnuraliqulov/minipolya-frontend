/** Whether "Xush kelibsiz" was dismissed on this device (a display flag, nothing more). */
const KEY = 'minipolya-welcome-seen'

export function welcomeSeen(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return true
  }
}

export function markWelcomeSeen(): void {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Storage blocked: it shows again next launch, which is harmless.
  }
}
