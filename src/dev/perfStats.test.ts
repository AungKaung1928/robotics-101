import { describe, expect, it } from 'vitest'
import { frameStats, percentile } from './perfStats'

describe('perfStats', () => {
  it('nearest-rank percentile', () => {
    const s = Array.from({ length: 100 }, (_, i) => i + 1)
    expect(percentile(s, 50)).toBe(50)
    expect(percentile(s, 95)).toBe(95)
    expect(percentile(s, 100)).toBe(100)
    expect(percentile([], 95)).toBeNaN()
  })
  it('intervals from rAF stamps; one long frame shows in max, not p50', () => {
    const stamps = [0]
    for (let i = 1; i <= 20; i++) stamps.push(stamps[i - 1] + (i === 10 ? 50 : 16))
    const r = frameStats(stamps)
    expect(r.frames).toBe(20)
    expect(r.p50).toBe(16)
    expect(r.p95).toBe(16)
    expect(r.max).toBe(50)
  })
  it('fewer than 2 stamps = 0 frames', () => {
    expect(frameStats([5]).frames).toBe(0)
  })
})
