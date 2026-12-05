import { describe, expect, it } from 'vitest'
import { ciRecap } from './ciRecap'

const lbl = (x: string) => x

describe('ciRecap', () => {
  it('one step per finished run, guess marked against the first red step', () => {
    const r = ciRecap([{ push: 'clean', guess: 'test', firstRed: 'none' }, { push: 'typo', guess: 'build', firstRed: 'build' }], lbl, lbl)
    expect(r.steps.map((s) => s.label)).toEqual(['clean', 'typo'])
    expect(r.steps.map((s) => r.answers[s.id])).toEqual(['test ✗ → none ✓', 'build ✓'])
  })
  it('keeps only the last `max` runs with unique ids', () => {
    const log = Array.from({ length: 8 }, () => ({ push: 'clean', guess: 'none' as const, firstRed: 'none' as const }))
    expect(ciRecap(log, lbl, lbl).steps.map((s) => s.id)).toEqual(['2', '3', '4', '5', '6', '7'])
  })
})
