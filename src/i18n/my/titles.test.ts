import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../content/levels'
import { STRINGS, titleOf } from '../../i18n'

describe('Burmese chapter titles', () => {
  it('every chapter on the level map has a Burmese title (no English fallback)', () => {
    const english = LEVELS.flat().filter((m) => titleOf(m, STRINGS.my) === m.titleEn).map((m) => m.id)
    expect(english).toEqual([])
  })
})
