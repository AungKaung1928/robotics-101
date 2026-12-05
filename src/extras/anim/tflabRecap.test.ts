import { describe, expect, it } from 'vitest'
import { BROKEN, PAIRS, apply, diagnose, healthy, pairKey } from '../../chapters/l3/tflab'
import { tflabRecap } from './tflabRecap'
import { recapBeats } from './recap'

const missing = PAIRS.map(pairKey).filter((k) => diagnose(BROKEN)[k] === 'MISSING')
describe('tflabRecap', () => {
  it('replay order = predict then fix; right first answers get ✓', () => {
    const r = tflabRecap({ guess: [...missing].reverse(), choice: 'odom' }, { predict: 'P', fix: 'F' }, (c) => c)
    const beats = recapBeats(r.steps, r.answers)
    expect(beats.map((b) => b.id)).toEqual(['predict', 'fix'])
    expect(beats[0].answer).toBe(`${missing.join(', ')} ✓`) // listed in chapter pair order, not click order
    expect(beats[1].answer).toBe('odom ✓')
  })
  it('wrong first answers show ✗ and the right one; unanswered = null', () => {
    const r = tflabRecap({ guess: [], choice: 'restart' }, { predict: 'P', fix: 'F' }, (c) => c)
    expect(r.answers).toEqual({ predict: `∅ ✗ → ${missing.join(', ')} ✓`, fix: 'restart ✗ → odom ✓' })
    expect(tflabRecap({ guess: null, choice: null }, { predict: 'P', fix: 'F' }, (c) => c).answers).toEqual({})
  })
  it("the named right fix is the model's: only 'odom' heals the tree", () => {
    expect(healthy(apply(BROKEN, 'odom'))).toBe(true)
    expect(healthy(apply(BROKEN, 'restart')) || healthy(apply(BROKEN, 'resend'))).toBe(false)
  })
})
