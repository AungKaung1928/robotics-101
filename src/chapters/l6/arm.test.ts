import { describe, it, expect } from 'vitest'
import { fk, ik } from './arm'

describe('6.2 two-link arm', () => {
  const p = { x: 1.2, y: 0.5 }
  it.each([true, false])('fk(ik(p)) returns p (elbowUp=%s)', (up) => {
    const h = fk(1, 1, ik(1, 1, p, up)!).hand
    expect(h.x).toBeCloseTo(p.x, 9)
    expect(h.y).toBeCloseTo(p.y, 9)
  })
  it('elbow up and elbow down are two different answers', () => {
    expect(ik(1, 1, p, true)!.q2).toBeCloseTo(-ik(1, 1, p, false)!.q2, 9)
    expect(ik(1, 1, p, true)!.q1).not.toBeCloseTo(ik(1, 1, p, false)!.q1, 3)
  })
  it('target farther than l1 + l2 has no solution', () => {
    expect(ik(1, 1, { x: 2.01, y: 0 }, true)).toBeNull()
  })
  it('target closer than |l1 - l2| has no solution', () => {
    expect(ik(1, 0.5, { x: 0.2, y: 0 }, false)).toBeNull()
  })
})

describe('elbow label', () => {
  it('"elbow up" is the higher elbow on both sides of the shoulder', () => {
    for (const p of [{ x: 1, y: 0.8 }, { x: -1, y: 1 }, { x: -1.2, y: 0.3 }]) {
      const up = ik(1, 1, p, true)!, down = ik(1, 1, p, false)!
      expect(fk(1, 1, up).elbow.y).toBeGreaterThan(fk(1, 1, down).elbow.y)
      expect(fk(1, 1, up).hand.x).toBeCloseTo(p.x)
      expect(fk(1, 1, up).hand.y).toBeCloseTo(p.y)
    }
  })
})
