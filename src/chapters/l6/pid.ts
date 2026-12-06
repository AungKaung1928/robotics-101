/** 6.1 PID model: one wheel, first-order motor, fixed dt. Pure TS, no DOM. */
export type Gains = { kp: number; ki: number; kd: number }
export type Step = { t: number; target: number; speed: number; u: number }

export const PRESETS: Record<'ponly' | 'toomuchp' | 'overshoot' | 'tuned', Gains> = {
  ponly: { kp: 2, ki: 0, kd: 0 },
  toomuchp: { kp: 40, ki: 0, kd: 0 },
  overshoot: { kp: 8, ki: 4, kd: 0 }, // kd 0.1 cuts overshoot 0.51 -> 0.23; kd 0.2 goes unstable (pid.test.ts)
  tuned: { kp: 2, ki: 4, kd: 0.05 },
}

/** Motor: d(speed)/dt = (u_delayed - load - speed) / tau; the command reaches the motor `delay` s late
 * (driver + sensor lag), which is what makes high P oscillate. `load` = slope drag in the units of u. */
export function simulate(g: Gains, target: number, load: number, seconds = 5, dt = 0.001, tau = 0.2, delay = 0.03): Step[] {
  const out: Step[] = []
  const lag: number[] = Array(Math.round(delay / dt)).fill(0)
  let speed = 0, integ = 0, prevErr = target, u = 0
  for (let i = 0; i <= Math.round(seconds / dt); i++) {
    const err = target - speed
    integ += err * dt
    const deriv = (err - prevErr) / dt
    prevErr = err
    u = Math.max(-100, Math.min(100, g.kp * err + g.ki * integ + g.kd * deriv))
    out.push({ t: i * dt, target, speed, u })
    lag.push(u)
    speed += ((lag.shift()! - load - speed) / tau) * dt
  }
  return out
}

export const finalError = (s: Step[]) => s[s.length - 1].target - s[s.length - 1].speed
export const overshoot = (s: Step[]) => Math.max(0, ...s.map((p) => p.speed - p.target))
