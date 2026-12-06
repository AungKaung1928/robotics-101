// 4.2 odometry drift: a robot drives a square; wheel odometry integrates a small
// per-step heading error (slip / wheel-size mismatch), so its position error grows
// lap after lap. The fused track corrects heading with an IMU yaw reading through a
// scalar Kalman update (variance-weighted blend), the core idea of robot_localization's EKF.

export type Pose = { x: number; y: number; yaw: number }

/** Mulberry32: small seeded RNG so the figure and the tests are repeatable. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const SIDE = 2 // m, square side
export const STEP = 0.05 // m per step
export const STEPS_PER_LAP = (4 * SIDE) / STEP + 4 // 4 sides + 4 turn steps
export const WHEEL_YAW_VAR = 0.01 ** 2 // rad^2 the filter assumes the wheels add per step
export const IMU_YAW_VAR = 0.01 ** 2 // rad^2 per IMU reading

export type Tracks = { truth: Pose[]; wheels: Pose[]; fused: Pose[] }

/** slip = std of the random heading error per step in rad (0 .. 0.02); random walk, so drift grows. Returns poses after every step. */
export function simulate(laps: number, slip: number, seed = 1): Tracks {
  const r = rng(seed)
  const gauss = () => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r())
  const truth: Pose = { x: 0, y: 0, yaw: 0 }
  const wheels: Pose = { ...truth }
  const fused: Pose = { ...truth }
  let fusedVar = 0
  const out: Tracks = { truth: [{ ...truth }], wheels: [{ ...wheels }], fused: [{ ...fused }] }
  const perSide = SIDE / STEP
  for (let lap = 0; lap < laps; lap++) {
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i <= perSide; i++) {
        const turn = i === perSide ? Math.PI / 2 : 0
        const dist = turn ? 0 : STEP
        const err = gauss() * slip
        for (const p of [truth, wheels, fused]) {
          p.x += dist * Math.cos(p.yaw)
          p.y += dist * Math.sin(p.yaw)
        }
        truth.yaw += turn
        wheels.yaw += turn + err
        // predict: same wheel increment, variance grows
        fused.yaw += turn + err
        fusedVar += WHEEL_YAW_VAR
        // update: IMU measures yaw directly
        const z = truth.yaw + gauss() * Math.sqrt(IMU_YAW_VAR)
        const k = fusedVar / (fusedVar + IMU_YAW_VAR)
        fused.yaw += k * (z - fused.yaw)
        fusedVar *= 1 - k
        out.truth.push({ ...truth })
        out.wheels.push({ ...wheels })
        out.fused.push({ ...fused })
      }
    }
  }
  return out
}

export const posErr = (a: Pose, b: Pose) => Math.hypot(a.x - b.x, a.y - b.y)

/** Position error at the end of each lap. */
export function lapErrors(t: Tracks, which: 'wheels' | 'fused'): number[] {
  const n = (t.truth.length - 1) / STEPS_PER_LAP
  return Array.from({ length: n }, (_, i) => posErr(t.truth[(i + 1) * STEPS_PER_LAP], t[which][(i + 1) * STEPS_PER_LAP]))
}

export const CHECK = { options: ['same', 'shrinks', 'grows'] as const, answer: 'grows' as const }
