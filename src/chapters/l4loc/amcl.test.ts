import { describe, expect, it } from 'vitest'
import { CHECK, N, free, init, rng, scan, spread, step } from './amcl'

// a lap through the open middle corridor (row 3 and 5 are free end to end)
const MOVES: [number, number][] = [...Array(8).fill([0.5, 0]), ...Array(8).fill([-0.5, 0])]

function run(seed: number, robot = { x: 1.5, y: 3.5 }, cycles = 16, start = init(rng(seed))) {
  const r = rng(seed + 100)
  let ps = start
  for (let k = 0; k < cycles; k++) ps = step(ps, robot, ...MOVES[k % MOVES.length], r)
  return { ps, robot }
}

describe('4.3 AMCL particle filter', () => {
  it('scan reads wall distances: (1.5,3.5) sees the left wall face (x = 1) at 0.5 m, to the 0.1 m ray step', () => {
    expect(Math.abs(scan(1.5, 3.5)[2] - 0.5)).toBeLessThanOrEqual(0.11)
  })
  it('start: particles spread over the whole map, all on free cells', () => {
    const ps = init(rng(1))
    expect(ps.length).toBe(N)
    expect(ps.every((p) => free(p.x, p.y))).toBe(true)
    expect(spread(ps).sd).toBeGreaterThan(2)
  })
  it('same seed gives the same cloud', () => {
    expect(run(3).ps).toEqual(run(3).ps)
  })
  it('scans while moving pull the cloud onto the robot (5 seeds)', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { ps, robot } = run(seed)
      const s = spread(ps)
      expect(s.sd).toBeLessThan(1.5)
      expect(Math.hypot(s.mx - robot.x, s.my - robot.y)).toBeLessThan(1)
    }
  })
  it('kidnap: robot moved, the cloud finds it again thanks to random particles', () => {
    const first = run(1)
    const kidnapped = { x: 9.5, y: 5.5 }
    const { ps } = run(1, kidnapped, 40, first.ps)
    const s = spread(ps)
    expect(Math.hypot(s.mx - kidnapped.x, s.my - kidnapped.y)).toBeLessThan(1.5)
  })
  it('check answer: scans', () => {
    expect(CHECK.answer).toBe('scans')
  })
})
