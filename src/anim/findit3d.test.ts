import { describe, expect, it } from 'vitest'
import { PULSE_MS, PULSE_PEAK, SCAN_MS, WOBBLE_DEG, WOBBLE_MS, moving, pulseScale, scanRadius, wobbleYaw } from './findit3d'

const odd = [-50, -Infinity, NaN, 1e9, Infinity]
const deg = (r: number) => (r * 180) / Math.PI

describe('pulseScale', () => {
  it('starts and ends at 1, peaks at PULSE_PEAK at 40 %', () => {
    expect(pulseScale(0)).toBe(1)
    expect(pulseScale(PULSE_MS * 0.4)).toBeCloseTo(PULSE_PEAK, 6)
    expect(pulseScale(PULSE_MS)).toBeCloseTo(1, 9)
  })
  it('dips under 1 once while settling (overshoot), never above the peak', () => {
    const s = Array.from({ length: 421 }, (_, i) => pulseScale(i))
    expect(Math.min(...s.slice(170))).toBeLessThan(1)
    expect(Math.min(...s)).toBeGreaterThan(0.95)
    expect(Math.max(...s)).toBeCloseTo(PULSE_PEAK, 3)
  })
  it('crosses 1 exactly once while settling, and has no corner at the peak', () => {
    const s = Array.from({ length: 421 }, (_, i) => pulseScale(i) - 1)
    expect(s.slice(1).filter((d, i) => d < 0 && s[i] >= 0).length).toBe(1)
    const p = PULSE_MS * 0.4, h = 0.5
    expect(Math.abs(pulseScale(p + h) - pulseScale(p - h))).toBeLessThan(1e-4)
  })
  it('reduced = final at t = 0; odd t gives finite rest values', () => {
    for (const t of [0, 100, PULSE_MS]) expect(pulseScale(t, true)).toBe(1)
    for (const t of odd) expect(pulseScale(t)).toBeCloseTo(1, 9)
  })
})

describe('wobbleYaw', () => {
  it('starts and ends at 0, swings both ways within +-WOBBLE_DEG', () => {
    expect(wobbleYaw(0)).toBe(0)
    expect(wobbleYaw(WOBBLE_MS)).toBeCloseTo(0, 9)
    const y = Array.from({ length: 361 }, (_, i) => deg(wobbleYaw(i)))
    expect(Math.max(...y)).toBeGreaterThan(2)
    expect(Math.min(...y)).toBeLessThan(-1)
    expect(Math.max(...y.map(Math.abs))).toBeLessThanOrEqual(WOBBLE_DEG)
  })
  it('decays: second swing smaller than first', () => {
    const y = Array.from({ length: 361 }, (_, i) => Math.abs(wobbleYaw(i)))
    expect(Math.max(...y.slice(180))).toBeLessThan(Math.max(...y.slice(0, 90)))
  })
  it('reduced = 0; odd t finite', () => {
    for (const t of [0, 100, 300]) expect(wobbleYaw(t, true)).toBe(0)
    for (const t of odd) expect(Number.isFinite(wobbleYaw(t))).toBe(true)
  })
})

describe('scanRadius', () => {
  it('0 -> 0.5 at half -> 1, monotonic', () => {
    expect(scanRadius(0)).toBe(0)
    expect(scanRadius(SCAN_MS / 2)).toBeCloseTo(0.5, 9)
    expect(scanRadius(SCAN_MS)).toBe(1)
    let prev = -1
    for (let t = 0; t <= SCAN_MS; t += 10) { const r = scanRadius(t); expect(r).toBeGreaterThanOrEqual(prev); prev = r }
  })
  it('reduced = 1 at t = 0; odd t clamps', () => {
    expect(scanRadius(0, true)).toBe(1)
    expect(scanRadius(-50)).toBe(0)
    expect(scanRadius(NaN)).toBe(0)
    expect(scanRadius(Infinity)).toBe(1)
    expect(scanRadius(-Infinity)).toBe(0)
    expect(scanRadius(300, true)).toBe(1)
  })
})

describe('moving', () => {
  it('true only inside [0, dur) and never when reduced', () => {
    expect(moving(0, 100)).toBe(true)
    expect(moving(100, 100)).toBe(false)
    expect(moving(-1, 100)).toBe(false)
    expect(moving(NaN, 100)).toBe(false)
    expect(moving(10, 100, true)).toBe(false)
    expect(moving(Infinity, 100)).toBe(false)
    expect(moving(0, 0)).toBe(false)
  })
})
