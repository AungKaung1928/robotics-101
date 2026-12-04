import { describe, expect, it } from 'vitest'
import { moodFor } from './mood'

describe('mascot mood', () => {
  it('no verdict -> idle, or thinking after interaction', () => {
    expect(moodFor([])).toBe('idle')
    expect(moodFor([], true)).toBe('thinking')
  })
  it('wrong answer -> oops', () => expect(moodFor([{ ok: false, k: 'check' }])).toBe('oops'))
  it('right side-quiz answer -> happy, not cheering', () => expect(moodFor([{ ok: false, k: 'findit' }, { ok: true, k: 'findit' }])).toBe('happy'))
  it('right chapter check or challenge -> cheering', () => {
    expect(moodFor([{ ok: true, k: 'check' }])).toBe('cheering')
    expect(moodFor([{ ok: true, k: 'challenge' }])).toBe('cheering')
  })
  it('latest verdict wins', () => expect(moodFor([{ ok: true, k: 'check' }, { ok: false, k: 'check' }])).toBe('oops'))
  it('unknown or missing data-k on a right answer -> happy, no crash', () => {
    expect(moodFor([{ ok: true, k: null }])).toBe('happy')
    expect(moodFor([{ ok: true, k: 'zzz' }])).toBe('happy')
  })
})
