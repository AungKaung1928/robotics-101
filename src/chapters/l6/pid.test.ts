import { describe, it, expect } from 'vitest'
import { simulate, finalError, overshoot, PRESETS } from './pid'

describe('6.1 PID model', () => {
  it('P only leaves a steady error under load', () => {
    expect(finalError(simulate(PRESETS.ponly, 1, 0.5))).toBeGreaterThan(0.1)
  })
  it('adding I removes the steady error under load', () => {
    expect(Math.abs(finalError(simulate(PRESETS.tuned, 1, 0.5)))).toBeLessThan(0.01)
  })
  it('too much P overshoots more than tuned', () => {
    expect(overshoot(simulate(PRESETS.toomuchp, 1, 0))).toBeGreaterThan(overshoot(simulate(PRESETS.tuned, 1, 0)))
  })
})
