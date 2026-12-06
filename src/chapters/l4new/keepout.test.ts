import { describe, expect, it } from 'vitest'
import { planPath, type Grid } from '../l4/pathplan'
import { clipBox, withKeepout } from './keepout'

const open: Grid = { w: 8, h: 5, blocked: () => false }

describe('keepout mask', () => {
  it('clips a box to the map and drops one fully outside', () => {
    expect(clipBox(open, { x0: -2, y0: 3, x1: 20, y1: 9 })).toEqual({ x0: 0, y0: 3, x1: 7, y1: 4 })
    expect(clipBox(open, { x0: 9, y0: 0, x1: 12, y1: 2 })).toBeNull()
  })
  it('the planned path goes around a keepout box on an open floor', () => {
    const g = withKeepout(open, [{ x0: 3, y0: 1, x1: 4, y1: 3 }])
    const p = planPath(g, { x: 0, y: 2 }, { x: 7, y: 2 })!
    expect(p).not.toBeNull()
    expect(p.some((c) => g.blocked(c))).toBe(false)
    expect(p.length).toBeGreaterThan(planPath(open, { x: 0, y: 2 }, { x: 7, y: 2 })!.length)
  })
  it('no path when the keepout cuts the room in two', () => {
    const g = withKeepout(open, [{ x0: 4, y0: 0, x1: 4, y1: 4 }])
    expect(planPath(g, { x: 0, y: 2 }, { x: 7, y: 2 })).toBeNull()
  })
})
