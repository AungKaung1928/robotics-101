/** 5.6 case 1 scene: the wall follower turns toward the wall; its side-arc reading grows by 1/cos(yaw) until it passes the lost limit. */
export const PERIOD = 4 // s per loop: turn in for 3 s, avoidance turns it away in the last 1 s
export const D0 = 60 // px, true distance robot -> wall
export const LOST = 1.2 // reading / true distance above which the node says "wall lost"
const MAX_YAW = (40 * Math.PI) / 180

export function beamScene(t: number) {
  const u = ((t % PERIOD) + PERIOD) % PERIOD
  const yaw = u < 3 ? MAX_YAW * (u / 3) : MAX_YAW * (1 - (u - 3)) // radians, toward the wall
  const reading = D0 / Math.cos(yaw)
  return { x: 80 + 120 * (u / PERIOD), yaw, reading, lost: reading > LOST * D0 }
}

/** 5.6 case 2 scene: the YAML value changes every 1.5 s, but the param file path is empty, so the node keeps its default speed. */
export const YAML_SPEEDS = [0.1, 0.2, 0.3] // m/s written in the file
export const DEFAULT_SPEED = 0.15 // m/s the node falls back to
export function paramsScene(t: number) {
  const k = Math.floor(Math.max(0, t) / 1.5) % YAML_SPEEDS.length
  return { yaml: YAML_SPEEDS[k], used: DEFAULT_SPEED, x: 40 + ((Math.max(0, t) * 60) % 240) }
}

/** 5.6 case 3: the asked ray angle sweeps -90..+30 deg (REP 103: -90 = right) on a scan with angle_min = 0, 1 ray per degree.
 *  Clamped index = max(0, i) puts every negative angle on ray 0 = front; wrapped index = i mod 360 keeps it on the right. */
export const RAYS = 360
export function indexScene(t: number) {
  const asked = -90 + ((Math.max(0, t) * 30) % 120) // deg, 4 s per sweep
  const i = Math.round(asked)
  const clamped = Math.max(0, i), wrapped = ((i % RAYS) + RAYS) % RAYS
  return { asked, clamped, wrapped, wrong: clamped !== wrapped }
}
