import { describe, it, expect } from 'vitest'
import { rrtConnect, armFree, type Box } from './plan'

const box: Box = { x0: 0.9, y0: 0.6, x1: 1.3, y1: 1.1 }
const start = { q1: 0, q2: 0.3 }, goal = { q1: 1.5, q2: 0.3 }

describe('6.3 RRT-Connect', () => {
  it('start and goal are free, the straight joint move hits the box', () => {
    expect(armFree(1, 1, start, box)).toBe(true)
    expect(armFree(1, 1, goal, box)).toBe(true)
    expect(armFree(1, 1, { q1: 0.75, q2: 0.3 }, box)).toBe(false)
  })
  it('finds a collision-free path from start to goal', () => {
    const { path } = rrtConnect(1, 1, start, goal, box, 7)
    expect(path).not.toBeNull()
    expect(path![0]).toEqual(start)
    expect(path![path!.length - 1]).toEqual(goal)
    for (const q of path!) expect(armFree(1, 1, q, box)).toBe(true)
  })
  it('every move between waypoints is collision-free too (checked every 0.005 rad)', () => {
    const path = rrtConnect(1, 1, start, goal, box, 7).path!
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]], n = Math.ceil(Math.hypot(b.q1 - a.q1, b.q2 - a.q2) / 0.005)
      for (let k = 0; k <= n; k++) expect(armFree(1, 1, { q1: a.q1 + ((b.q1 - a.q1) * k) / n, q2: a.q2 + ((b.q2 - a.q2) * k) / n }, box)).toBe(true)
    }
  })
  it('same seed gives the same path (repeatable Step/Play)', () => {
    expect(rrtConnect(1, 1, start, goal, box, 3).path).toEqual(rrtConnect(1, 1, start, goal, box, 3).path)
  })
})
