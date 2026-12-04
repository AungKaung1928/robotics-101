import { describe, expect, it } from 'vitest'
import { castRay } from './raycast'
import { FILL, PATH, ROBOT_R, ROOM, poseAt, rayLen } from './WorldMap'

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

describe('WorldMap drive', () => {
  it('stops at each waypoint and is halfway between them at t + 0.5', () => {
    expect(poseAt(PATH, 0)).toEqual(PATH[0])
    expect(poseAt(PATH, 1.5)).toEqual({ x: (PATH[1].x + PATH[2].x) / 2, y: (PATH[1].y + PATH[2].y) / 2 })
    expect(poseAt(PATH, 99)).toEqual(PATH.at(-1))
  })
  it('the robot body (radius ROBOT_R) never touches a wall cell on the drive', () => {
    let min = Infinity
    for (let t = 0; t <= PATH.length - 1; t += 0.01) {
      const p = poseAt(PATH, t)
      grid.forEach((row, r) => row.forEach((wall, c) => {
        if (wall) min = Math.min(min, Math.hypot(Math.max(c - p.x, 0, p.x - c - 1), Math.max(r - p.y, 0, p.y - r - 1)))
      }))
    }
    expect(min).toBeGreaterThanOrEqual(ROBOT_R)
  })
})
