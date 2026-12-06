import { courseNum } from './levels'
import { CHAPTERS } from '../lib/route'

/** [level, index] of a chapter for sorting; '4.10' must come after '4.4', so not a string sort. */
export function courseKey(id: string): [number, number] {
  const c = courseNum(id)
  if (!c) throw new Error(`chapter ${id} not in LEVELS`)
  return [c.level, Number(c.num.split('.')[1])]
}

/** Tour-only stops: chapters without a labelled map waypoint, placed on free floor between 4.4 and 4.8 (clear of the 3 obstacles). Drawn for this page. */
export const EXTRA_STOPS: Record<string, { x: number; y: number }> = {
  keepout: { x: -0.8, y: 0.6 },
  pathplan: { x: -2.4, y: 1.2 },
}

/** Home-map stops in course order, so one patrol loop walks the course. */
export const TOUR: string[] = [...CHAPTERS, ...Object.keys(EXTRA_STOPS)].sort((a, b) => {
  const [la, ia] = courseKey(a), [lb, ib] = courseKey(b)
  return la - lb || ia - ib
})

/** Plan position (m) of a tour stop: its map waypoint, else its tour-only spot. */
export const stopXY = (id: string, waypoints: readonly { x: number; y: number }[]) =>
  EXTRA_STOPS[id] ?? waypoints[(CHAPTERS as readonly string[]).indexOf(id)]

export const DRIVE_S = 4, DWELL_S = 1.5

/** Robot on the tour at time `sec`: drives DRIVE_S to the next stop, then shows that stop's skill for DWELL_S. `stop` = tour index it stands at (or last reached). */
export function tourPose(sec: number, pts: { x: number; y: number }[]): { x: number; y: number; stop: number; dwell: boolean } {
  const leg = DRIVE_S + DWELL_S, n = pts.length
  const k = Math.floor(sec / leg), into = sec - k * leg
  const from = pts[k % n], to = pts[(k + 1) % n]
  if (into >= DRIVE_S) return { x: to.x, y: to.y, stop: (k + 1) % n, dwell: true }
  const f = into / DRIVE_S
  return { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f, stop: k % n, dwell: false }
}
