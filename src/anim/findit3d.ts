// Find-it motion for the 3D view: plain numbers per elapsed ms, no three.js here.
// Durations match the SVG view (findit-motion.css: pop 420 ms, wobble 360 ms); curve shapes are this file's own.

export const PULSE_MS = 420
export const PULSE_PEAK = 1.12
export const WOBBLE_MS = 360
export const WOBBLE_DEG = 4
export const SCAN_MS = 600

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : x > 0 ? 1 : 0)

/** Right pick: uniform scale 1 -> PULSE_PEAK at 40 % -> small dip under 1 -> 1. */
export function pulseScale(t: number, reduced = false): number {
  if (reduced) return 1
  const u = clamp01(t / PULSE_MS)
  if (u <= 0.4) return 1 + (PULSE_PEAK - 1) * Math.sin((u / 0.4) * (Math.PI / 2))
  // settle: damped cosine from the peak (zero slope there, no corner), crosses 1 once (overshoot), ends exactly at 1
  const v = (u - 0.4) / 0.6
  return 1 + (PULSE_PEAK - 1) * Math.cos(v * 1.5 * Math.PI) * (1 - v) ** 2 * (1 + 2 * v)
}

/** Wrong pick: yaw in radians, +-WOBBLE_DEG, two swings, decays to 0. */
export function wobbleYaw(t: number, reduced = false): number {
  if (reduced) return 0
  const u = clamp01(t / WOBBLE_MS)
  const deg = WOBBLE_DEG * Math.sin(u * 4 * Math.PI) * (1 - u)
  return (deg * Math.PI) / 180 + 0 // +0 turns -0 into 0
}

/** Scan disc reveal: radius fraction 0 -> 1, cubic in-out. */
export function scanRadius(t: number, reduced = false): number {
  if (reduced) return 1
  const u = clamp01(t / SCAN_MS)
  return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2
}

/** True while any motion started at `since` is still running (the render loop may stop after). */
export function moving(t: number, dur: number, reduced = false): boolean {
  return !reduced && Number.isFinite(t) && t >= 0 && t < dur
}
