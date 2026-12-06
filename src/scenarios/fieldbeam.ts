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

/** 5.6 case 4: rotate-only avoidance in a corner: yaw keeps turning, x and y never change, the spin timer only grows (loops every 12 s). */
export function wedgeScene(t: number) {
  const s = Math.max(0, t) % 12
  return { yaw: s * (Math.PI / 2), spun: s } // 90 deg/s, illustrative
}

/** 5.6 case 5: distance d wobbles around the threshold 1.0 (0.85..1.15). One threshold flips the state at every crossing;
 *  hysteresis enters below 1.0 and leaves only above 1.3 x 1.0, so it stays put. */
export const ENTER = 1, LEAVE = 1.3 * ENTER, CHATTER_DT = 0.05
export const chatterD = (t: number) => 1 + 0.15 * Math.sin((2 * Math.PI * t) / 1.2)
export function chatterScene(t: number) {
  let one = false, hyst = false, flipsOne = 0, flipsHyst = 0
  for (let u = 0; u <= Math.max(0, t) % 6; u += CHATTER_DT) {
    const d = chatterD(u)
    const o = d < ENTER; if (o !== one) { one = o; flipsOne++ }
    const h: boolean = hyst ? d <= LEAVE : d < ENTER; if (h !== hyst) { hyst = h; flipsHyst++ }
  }
  return { d: chatterD(Math.max(0, t) % 6), one, hyst, flipsOne, flipsHyst }
}

/** 5.6 case 6 (4 s loop): the gripper closes on the ball (0-2 s); attached, the ball counts as part of the arm and
 *  overlaps panda_link7, so the planner reports self-collision (2-4 s). Positions are illustrative. */
export const BALL_R = 10, LINK7_X = 200
export function attachScene(t: number) {
  const s = Math.max(0, t) % 4
  const gx = 140 + Math.min(s, 2) * 25 // gripper x: 140 -> 190
  const attached = s >= 2
  const ballX = attached ? gx + 4 : 200 // attached: rides on the gripper
  return { gx, attached, ballX, collide: attached && Math.abs(ballX - LINK7_X) < BALL_R + 4 }
}
