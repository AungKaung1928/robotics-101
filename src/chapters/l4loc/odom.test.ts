import { describe, expect, it } from 'vitest'
import { CHECK, STEPS_PER_LAP, lapErrors, simulate } from './odom'

describe('4.2 odometry drift', () => {
  it('same seed gives the same tracks', () => {
    expect(simulate(2, 0.01, 7)).toEqual(simulate(2, 0.01, 7))
  })
  it('one pose per step plus the start', () => {
    expect(simulate(3, 0.01).truth.length).toBe(3 * STEPS_PER_LAP + 1)
  })
  it('truth closes the square', () => {
    const end = simulate(1, 0.01).truth.at(-1)!
    expect(Math.hypot(end.x, end.y)).toBeLessThan(1e-9)
  })
  it('wheels-only error grows lap after lap (mean of 20 seeds)', () => {
    // heading random walk on a closed loop: expected error grows ~sqrt(laps) (sqrt 10 = 3.2; measured 2.7)
    const mean = (lap: number) =>
      Array.from({ length: 20 }, (_, s) => lapErrors(simulate(10, 0.01, s + 1), 'wheels')[lap]).reduce((a, b) => a + b) / 20
    expect(mean(9)).toBeGreaterThan(mean(0) * 2)
  })
  it('fused stays far closer than wheels-only after 10 laps', () => {
    const t = simulate(10, 0.01)
    expect(lapErrors(t, 'fused')[9]).toBeLessThan(lapErrors(t, 'wheels')[9] / 5)
  })
  it('more slip = more wheel drift', () => {
    expect(lapErrors(simulate(5, 0.02), 'wheels')[4]).toBeGreaterThan(lapErrors(simulate(5, 0.002), 'wheels')[4])
  })
  it('check answer is grows', () => {
    expect(CHECK.answer).toBe('grows')
  })
})
