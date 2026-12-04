import { describe, expect, it } from 'vitest'
import { castRay } from './raycast'
import { FILL, PATH, ROOM, rayLen } from './WorldMap'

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

const lum = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, k) => a + c * [0.2126, 0.7152, 0.0722][k], 0)
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

describe('WorldMap fills', () => {
  it('all three cell states differ by >= 3:1 and occupied is the darkest', () => {
    expect(ratio(FILL.occupied, FILL.unknown)).toBeGreaterThanOrEqual(3)
    expect(ratio(FILL.free, FILL.unknown)).toBeGreaterThanOrEqual(3)
    expect(ratio(FILL.occupied, FILL.free)).toBeGreaterThanOrEqual(3)
    expect(lum(FILL.occupied)).toBeLessThan(lum(FILL.unknown))
  })
})
