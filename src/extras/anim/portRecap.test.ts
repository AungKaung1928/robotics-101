import { describe, expect, it } from 'vitest'
import { portRecap } from './portRecap'

const say = (agree: boolean) => (agree ? 'same' : 'differ')

describe('portRecap', () => {
  it('one step per prediction in the order made, each marked against the real result', () => {
    const r = portRecap([{ deg: -90, half: false, agree: true, same: false }, { deg: -90, half: true, agree: false, same: false }, { deg: 0, half: false, agree: true, same: true }], say)
    expect(r.steps.map((s) => s.label)).toEqual(['-90° · LDS', '-90° · HALF', '0° · LDS'])
    expect(r.steps.map((s) => r.answers[s.id])).toEqual(['same ✗ → differ ✓', 'differ ✓', 'same ✓'])
  })
  it('keeps only the last `max` predictions, ids stay unique', () => {
    const log = Array.from({ length: 9 }, (_, k) => ({ deg: k, half: false, agree: true, same: true }))
    const r = portRecap(log, say)
    expect(r.steps.map((s) => s.id)).toEqual(['3', '4', '5', '6', '7', '8'])
    expect(r.steps[0].label).toBe('3° · LDS')
  })
})
