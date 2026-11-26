import { describe, expect, it } from 'vitest'
import { POINTS, run } from '../chapters/l4/patrol'
import { patrolPose } from './patrolpose'

describe('patrolPose', () => {
  const ev = run({ blocked: null, loop: false, retry: true })
  const j = ev.findIndex((e) => e.kind === 'send' && e.i !== 0)
  const goal = POINTS[(ev[j] as { i: number }).i]
  const from = patrolPose(ev, j)
  it('send: starts on the last reached point, ends on the goal, passes the midpoint at half time', () => {
    expect(patrolPose(ev, j + 0.999).x).toBeCloseTo(goal.x, 2)
    const mid = patrolPose(ev, j + 0.5)
    expect(mid.x).toBeCloseTo((from.x + goal.x) / 2, 6)
    expect(mid.y).toBeCloseTo((from.y + goal.y) / 2, 6)
  })
  it('eased: the first tenth of the time covers less than a tenth of the way', () => {
    const d = Math.hypot(goal.x - from.x, goal.y - from.y), p = patrolPose(ev, j + 0.1)
    expect(Math.hypot(p.x - from.x, p.y - from.y)).toBeLessThan(d / 10)
  })
  it('a failed goal leaves the robot on the last reached point; clamps outside the event range', () => {
    const bad = run({ blocked: 2, loop: false, retry: false })
    const f = bad.findIndex((e) => e.kind === 'failed')
    const lastReached = bad.slice(0, f).reverse().find((e) => e.kind === 'reached')!
    expect(patrolPose(bad, f + 0.5)).toEqual({ x: POINTS[lastReached.i].x, y: POINTS[lastReached.i].y })
    expect(patrolPose(bad, 1e9)).toEqual(patrolPose(bad, bad.length - 1))
    expect(patrolPose(bad, -3)).toEqual(patrolPose(bad, 0))
  })
})
