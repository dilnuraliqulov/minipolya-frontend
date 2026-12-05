import { afterEach, describe, expect, it } from 'vitest'
import { loadDraft } from './savedDraft'

const KEY = 'minipolya-stadium-draft'

function keep(draft: Record<string, unknown>) {
  localStorage.setItem(
    KEY,
    JSON.stringify({
      draft: { name: 'Arena', phone: '', price: '', hours: [], ...draft },
      step: 'basics',
    }),
  )
}

describe('loadDraft', () => {
  afterEach(() => localStorage.clear())

  it('drops the withdrawn hybrid turf and 9x9 from a draft kept earlier', () => {
    keep({ surface: 'hybrid', format: '9x9' })
    expect(loadDraft()?.draft).toMatchObject({ surface: 'artificial', format: '7x7' })
  })

  it('keeps the offered choices as they were', () => {
    keep({ surface: 'natural', format: '6x6' })
    expect(loadDraft()?.draft).toMatchObject({ surface: 'natural', format: '6x6' })
  })
})
