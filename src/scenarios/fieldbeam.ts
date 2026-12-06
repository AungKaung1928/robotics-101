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
