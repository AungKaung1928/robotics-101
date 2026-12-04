import { describe, expect, it } from 'vitest'
import { castRay } from './raycast'
import { PATH, ROOM, rayLen } from './WorldMap'

const grid = ROOM.map((s) => [...s].map((ch) => ch === '#'))

describe('WorldMap geometry', () => {
  it('every waypoint is inside a free cell', () => {
    for (const p of PATH) expect(grid[Math.floor(p.y)][Math.floor(p.x)]).toBe(false)
  })
  it('a ray line ends on the face of the wall cell it hit', () => {
    const p = PATH[0], { hit } = castRay(grid, p.x, p.y, 0, 10)
    expect(hit).toEqual({ c: 5, r: 1 })
    expect(rayLen(p, 0, hit!)).toBeCloseTo(3.5)
  })
})
