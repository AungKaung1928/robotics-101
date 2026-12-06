// 3.6 sensor calibration. Extrinsic: where the camera sits relative to the laser
// (lateral offset + yaw). Laser hits are projected into the image with a pinhole
// model (u = fx * X / Z + cx); a wrong extrinsic puts the dots beside the object.
// Intrinsic: one radial term k1 bends straight lines; undistort() bends them back.

export const FX = 500 // px, focal length in pixels (made-up camera, not a real model)
export const CX = 320 // px, image centre for a 640 px wide image
export const TRUE_EXT = { y: 0.05, yaw: 0 } // m, rad: camera 5 cm left of the laser

/** Laser hits on a box 2 m ahead (x forward, y left, REP 103). */
export const BOX_HITS = [-0.2, -0.1, 0, 0.1, 0.2].map((y) => ({ x: 2, y }))

/** Project a laser point into image column u, using extrinsic guess ext. */
export function project(p: { x: number; y: number }, ext: { y: number; yaw: number }): number {
  const dx = p.x, dy = p.y - ext.y
  const c = Math.cos(-ext.yaw), s = Math.sin(-ext.yaw)
  const xc = c * dx - s * dy // forward in camera frame
  const yc = s * dx + c * dy // left in camera frame
  return CX - (FX * yc) / xc // image u grows to the right
}

/** Mean pixel error of the dots vs where they truly are, and the same in cm at the box. */
export function error(ext: { y: number; yaw: number }): { px: number; cm: number } {
  const px = BOX_HITS.reduce((a, p) => a + Math.abs(project(p, ext) - project(p, TRUE_EXT)), 0) / BOX_HITS.length
  return { px, cm: (px / FX) * 2 * 100 }
}

export const GOOD_PX = 3

/** Radial distortion, normalised coordinate r: distorted = r (1 + k1 r^2). */
export const distort = (r: number, k1: number) => r * (1 + k1 * r * r)
/** Invert by fixed-point iteration (what OpenCV undistortPoints does, simplified to k1). */
export function undistort(rd: number, k1: number): number {
  let r = rd
  for (let i = 0; i < 20; i++) r = rd / (1 + k1 * r * r)
  return r
}

export const K1 = -0.12 // barrel distortion strength for the demo grid (made-up, not a real lens)

/** Grid line points as the lens shows them (bent), or after undistort() with the intrinsics (straight again). */
export function gridLine(x0: number | null, y0: number | null, fixed: boolean, k1 = K1, n = 13): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const t = -1 + (2 * i) / (n - 1)
    const x = x0 ?? t, y = y0 ?? t * 0.75
    const r = Math.hypot(x, y), rd = distort(r, k1), k = r === 0 ? 1 : rd / r
    const xd = x * k, yd = y * k
    if (!fixed) return [xd, yd]
    const ru = undistort(rd, k1), ku = rd === 0 ? 1 : ru / rd
    return [xd * ku, yd * ku]
  })
}

export const CHECK = { options: ['intrinsic', 'extrinsic'] as const, answer: 'extrinsic' as const }
