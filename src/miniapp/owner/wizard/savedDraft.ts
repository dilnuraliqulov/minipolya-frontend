import { FORMATS } from '../../api/stadiums'
import { STEPS, type Draft, type Step } from './draft'

/**
 * The wizard's text kept on this device while the owner fills it in: Telegram may reload the
 * Mini App when the owner switches to the gallery or answers a call, and six steps of typing
 * should not vanish with it. Photos are not kept (they are files); the owner picks them again.
 * A display convenience only — nothing here is sent anywhere but `POST /api/owner/stadiums`.
 */
const KEY = 'minipolya-stadium-draft'

export interface SavedDraft {
  draft: Omit<Draft, 'photos'>
  step: Step
}

export function loadDraft(): SavedDraft | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as Partial<SavedDraft>
    const draft = saved.draft
    if (
      !draft ||
      typeof draft.name !== 'string' ||
      typeof draft.phone !== 'string' ||
      typeof draft.price !== 'string' ||
      !Array.isArray(draft.hours) ||
      !STEPS.includes(saved.step as Step)
    ) {
      return null
    }
    // A draft kept before hybrid turf and 9x9 were withdrawn must not bring them back: a new
    // pitch offers neither, so those choices fall back to the wizard's defaults.
    return {
      draft: {
        ...draft,
        surface: draft.surface === 'hybrid' ? 'artificial' : draft.surface,
        format: (FORMATS as readonly string[]).includes(draft.format) ? draft.format : '7x7',
      },
      step: saved.step as Step,
    }
  } catch {
    return null
  }
}

export function saveDraft(draft: Draft, step: Step): void {
  const rest: Partial<Draft> = { ...draft }
  delete rest.photos
  try {
    localStorage.setItem(KEY, JSON.stringify({ draft: rest, step }))
  } catch {
    // Storage blocked: the draft lives as long as the page does.
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing kept, nothing to clear.
  }
}

/**
 * Where a restored draft picks up: its own step, except that the photos are gone, so a draft
 * saved after the photos step resumes on it.
 */
export function resumeStep(saved: SavedDraft): Step {
  const photos = STEPS.indexOf('photos')
  return STEPS.indexOf(saved.step) > photos ? 'photos' : saved.step
}
