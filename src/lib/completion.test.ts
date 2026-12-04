import { describe, expect, it } from 'vitest'
import { completesChapter } from './completion'

describe('completesChapter', () => {
  it('counts only the chapter check and challenge verdicts', () => {
    expect(completesChapter('check')).toBe(true)
    expect(completesChapter('challenge')).toBe(true)
  })
  it('ignores per-step verdicts and side quizzes', () => {
    for (const k of ['verdict', 'named', 'same', 'guess', 'predict', 'findit', 'spin', null]) expect(completesChapter(k)).toBe(false)
  })
})
