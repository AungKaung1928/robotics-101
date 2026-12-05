import { describe, expect, it } from 'vitest'
import { HAPPY_S } from '../../anim/mascot'
import { bounceDelays, changedVerdicts, moodFor } from './mood'

describe('mascot mood', () => {
  it('no verdict -> idle, or think after interaction', () => {
    expect(moodFor([])).toBe('idle')
    expect(moodFor([], true)).toBe('think')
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

describe('changed verdicts (multi-verdict chapters)', () => {
  const ok = (k: string) => ({ ok: true, k }), no = (k: string) => ({ ok: false, k })
  it('a right answer in the first verdict counts even when a later one still says no', () => {
    const prev = new Map([['a', 'falsecheck'], ['b', 'falsefindit']])
    const ch = changedVerdicts(prev, [['a', ok('check')], ['b', no('findit')]])
    expect(moodFor(ch)).toBe('cheering')
  })
  it('nothing changed -> no verdicts; a removed one is ignored', () => {
    expect(changedVerdicts(new Map([['a', 'truecheck']]), [['a', ok('check')]])).toEqual([])
    expect(changedVerdicts(new Map([['a', 'truecheck'], ['b', 'falsecheck']]), [['a', ok('check')]])).toEqual([])
  })
  it('a newly shown wrong verdict -> oops', () => expect(moodFor(changedVerdicts(new Map(), [['n', no('findit')]]))).toBe('oops'))
})

describe('happy bounces per mood (rev r12 M-17)', () => {
  it('chapter done = two bounces, the second after the first has landed', () => {
    const d = bounceDelays('cheering')
    expect(d).toHaveLength(2)
    expect(d[0]).toBe(0)
    expect(d[1]).toBeGreaterThan(HAPPY_S * 1000)
  })
  it('right answer = one bounce; oops, think, idle = none', () => {
    expect(bounceDelays('happy')).toEqual([0])
    for (const m of ['oops', 'think', 'idle'] as const) expect(bounceDelays(m)).toEqual([])
  })
})
