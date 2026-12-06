// 4.3 AMCL idea on a small grid map: particles = pose guesses (x, y; heading known),
// each scan (4 beams: +x, +y, -x, -y) scores them against the map, low-variance
// resampling keeps the good ones, and a few random particles are injected each step
// so a kidnapped robot is found again (the "augmented MCL" idea behind nav2_amcl's
// recovery_alpha_slow / recovery_alpha_fast, which Nav2 defaults to 0.0 = off).
import { rng } from './odom'

// '#' = wall, '.' = free. Asymmetric on purpose: symmetric rooms have look-alike spots.
export const MAP = [
  '############',
  '#....#.....#',
  '#....#..#..#',
  '#..........#',
  '###..####..#',
  '#..........#',
  '#.##.......#',
  '############',
]
export const W = MAP[0].length
export const H = MAP.length
export const free = (x: number, y: number) => MAP[Math.floor(y)]?.[Math.floor(x)] === '.'

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const
export const MAX_RANGE = 12
export function scan(x: number, y: number): number[] {
  return DIRS.map(([dx, dy]) => {
    let d = 0
    while (d < MAX_RANGE && free(x + dx * d, y + dy * d)) d += 0.1
    return d
  })
}

export type Particle = { x: number; y: number; w: number }
export const N = 300
export const SENSOR_SD = 0.3 // m, beam noise the filter assumes
export const RANDOM_FRAC = 0.03

export function randomFree(r: () => number): Particle {
  for (;;) {
    const x = r() * W, y = r() * H
    if (free(x, y)) return { x, y, w: 1 / N }
  }
}

export function init(r: () => number): Particle[] {
  return Array.from({ length: N }, () => randomFree(r))
}

/** Move every particle by (dx, dy) plus noise; particles that end in a wall get weight 0. */
export function motion(ps: Particle[], dx: number, dy: number, r: () => number): Particle[] {
  return ps.map((p) => {
    const x = p.x + dx + (r() - 0.5) * 0.1, y = p.y + dy + (r() - 0.5) * 0.1
    return { x, y, w: free(x, y) ? p.w : 0 }
  })
}

/** Weigh by Gaussian beam likelihood against the measured scan; normalise. */
export function weigh(ps: Particle[], z: number[]): Particle[] {
  const ws = ps.map((p) => {
    if (!free(p.x, p.y)) return 0
    const s = scan(p.x, p.y)
    return p.w * Math.exp(-s.reduce((a, d, i) => a + (d - z[i]) ** 2, 0) / (2 * SENSOR_SD ** 2))
  })
  const sum = ws.reduce((a, b) => a + b, 0)
  return ps.map((p, i) => ({ ...p, w: sum > 0 ? ws[i] / sum : 1 / N }))
}

/** Low-variance resampling (Thrun, Probabilistic Robotics, table 4.4) + random injection. */
export function resample(ps: Particle[], r: () => number): Particle[] {
  const keep = Math.round(N * (1 - RANDOM_FRAC))
  const out: Particle[] = []
  const step = 1 / keep
  let u = r() * step, c = ps[0].w, i = 0
  for (let m = 0; m < keep; m++) {
    while (u > c && i < ps.length - 1) c += ps[++i].w
    out.push({ x: ps[i].x, y: ps[i].y, w: 1 / N })
    u += step
  }
  while (out.length < N) out.push(randomFree(r))
  return out
}

export function spread(ps: Particle[]): { mx: number; my: number; sd: number } {
  const mx = ps.reduce((a, p) => a + p.x, 0) / ps.length
  const my = ps.reduce((a, p) => a + p.y, 0) / ps.length
  const sd = Math.sqrt(ps.reduce((a, p) => a + (p.x - mx) ** 2 + (p.y - my) ** 2, 0) / ps.length)
  return { mx, my, sd }
}

/** One filter cycle: move, scan (with noise), weigh, resample. */
export function step(ps: Particle[], robot: { x: number; y: number }, dx: number, dy: number, r: () => number) {
  if (free(robot.x + dx, robot.y + dy)) { robot.x += dx; robot.y += dy } else { dx = 0; dy = 0 }
  const z = scan(robot.x, robot.y).map((d) => d + (r() - 0.5) * 0.1)
  return resample(weigh(motion(ps, dx, dy, r), z), r)
}

export { rng }
export const CHECK = { options: ['time', 'scans', 'gps'] as const, answer: 'scans' as const }
