/** 6.2 two-link planar arm: forward and inverse kinematics (law of cosines). Pure TS. */
export type Pt = { x: number; y: number }
export type Joints = { q1: number; q2: number } // radians; q2 = elbow angle relative to link 1

export function fk(l1: number, l2: number, j: Joints): { elbow: Pt; hand: Pt } {
  const elbow = { x: l1 * Math.cos(j.q1), y: l1 * Math.sin(j.q1) }
  const a = j.q1 + j.q2
  return { elbow, hand: { x: elbow.x + l2 * Math.cos(a), y: elbow.y + l2 * Math.sin(a) } }
}

/** Joint angles that put the hand on p, or null when p is out of reach (farther than l1+l2 or closer than |l1-l2|). */
export function ik(l1: number, l2: number, p: Pt, elbowUp: boolean): Joints | null {
  const c2 = (p.x * p.x + p.y * p.y - l1 * l1 - l2 * l2) / (2 * l1 * l2)
  if (c2 > 1 || c2 < -1) return null
  // Left of the shoulder the two solutions swap: the one with the higher elbow has q2 > 0 there.
  const q2 = (elbowUp === p.x >= 0 ? -1 : 1) * Math.acos(c2)
  const q1 = Math.atan2(p.y, p.x) - Math.atan2(l2 * Math.sin(q2), l1 + l2 * Math.cos(q2))
  return { q1, q2 }
}
