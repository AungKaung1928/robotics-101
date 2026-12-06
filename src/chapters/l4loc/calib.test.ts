import { describe, expect, it } from 'vitest'
import { BOX_HITS, CHECK, CX, FX, GOOD_PX, TRUE_EXT, distort, error, gridLine, project, undistort } from './calib'

describe('3.6 calibration', () => {
  it('the true extrinsic gives 0 error', () => {
    expect(error(TRUE_EXT).px).toBe(0)
  })
  it('pinhole: a point straight ahead of the camera lands on the image centre', () => {
    expect(project({ x: 2, y: TRUE_EXT.y }, TRUE_EXT)).toBeCloseTo(CX, 9)
  })
  it('a point to the left (+y, REP 103) lands left of centre', () => {
    expect(project(BOX_HITS[4], TRUE_EXT)).toBeLessThan(CX)
  })
  it('offset guessed 10 cm wrong at 2 m: 25 px = 10 cm, far above GOOD', () => {
    const e = error({ y: TRUE_EXT.y + 0.1, yaw: 0 })
    expect(e.px).toBeCloseTo((FX * 0.1) / 2, 6)
    expect(e.cm).toBeCloseTo(10, 6)
    expect(e.px).toBeGreaterThan(GOOD_PX)
  })
  it('a 1 degree yaw error already moves the dots about 9 px', () => {
    expect(error({ ...TRUE_EXT, yaw: Math.PI / 180 }).px).toBeGreaterThan(8)
  })
  it('undistort inverts distort', () => {
    for (const r of [0.1, 0.3, 0.5]) expect(undistort(distort(r, -0.2), -0.2)).toBeCloseTo(r, 6)
  })
  it('check answer: extrinsic', () => {
    expect(CHECK.answer).toBe('extrinsic')
  })
})

describe('3.6 checkerboard panel', () => {
  const dev = (pts: [number, number][]) => Math.max(...pts.map((q) => Math.abs(q[0] - pts[0][0])))
  it('the lens bends a vertical edge line; applying the intrinsics makes it straight again', () => {
    expect(dev(gridLine(0.75, null, false))).toBeGreaterThan(0.03)
    expect(dev(gridLine(0.75, null, true))).toBeLessThan(1e-6)
  })
  it('the centre line stays straight even through the lens', () => {
    expect(dev(gridLine(0, null, false))).toBeLessThan(1e-9)
  })
})
