import type { Scan } from '../chapters/l5/port'

/**
 * Chapter 5.1 scene: the C++ spoke is one line rotated about the robot; its angle is the ray the C++ index reads
 * (port.cppIndex), and it enters from the Python spoke's angle (port.pyIndex), so a wrapped index is seen swinging away.
 * SVG rotate() is clockwise; the chapter's spoke() puts ray i at (120 - r sin a, 120 - r cos a), a = angleMin + i * inc.
 */
export const spokeDeg = (s: Scan, i: number) => (-(s.angleMin + i * s.inc) * 180) / Math.PI

/** The same direction as `target`, moved by whole turns to sit within 180° of `prev`, so a CSS rotate transition
 *  across the scan's seam (last ray -> ray 0, a 360° jump in spokeDeg) takes the short way. */
export const nearestTurn = (prev: number, target: number) => target + 360 * Math.round((prev - target) / 360)

/** The short arc (radius r about the robot) from ray `from` to ray `to`, in the frame spokeDeg() uses: the angle the
 *  wrapped C++ index is off from the Python one. '' when both read the same ray. */
export function gapArc(s: Scan, from: number, to: number, r: number): string {
  const a = spokeDeg(s, from), b = nearestTurn(a, spokeDeg(s, to))
  if (Math.abs(b - a) < 1e-9) return ''
  const p = (deg: number) => { const t = (deg * Math.PI) / 180; return `${120 + r * Math.sin(t)} ${120 - r * Math.cos(t)}` }
  return `M${p(a)}A${r} ${r} 0 0 ${b > a ? 1 : 0} ${p(b)}`
}

/** Every `every`-th ray of the scan as {i, deg} in spokeDeg's frame: the ring's index marks. Ray 0 sits at angle_min,
 *  so switching LDS (0) to HALF (-π) turns every mark by 180° and the reader sees where index counting starts. */
export const rayTicks = (s: Scan, every = 30) =>
  Array.from({ length: Math.ceil(s.n / every) }, (_, k) => ({ i: k * every, deg: spokeDeg(s, k * every) }))
