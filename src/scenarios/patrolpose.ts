import { POINTS, type Ev } from '../chapters/l4/patrol'

/** 4.4 robot position at Player time t (one event per second, as PatrolChapter's k = floor(t) + 1).
 *  During a 'send' event the robot travels from the last reached point to the goal, eased in and out;
 *  'reached' puts it on the goal; failed / skip / stop keep it on the last reached point (the model has no
 *  partial-travel position for an aborted goal, so none is drawn). */
export function patrolPose(events: Ev[], t: number): { x: number; y: number } {
  const j = Math.max(0, Math.min(events.length - 1, Math.floor(t)))
  let at = 0
  for (const e of events.slice(0, j + 1)) if (e.kind === 'reached') at = e.i
  const cur = events[j]
  const a = POINTS[at]
  if (!cur || cur.kind !== 'send') return { x: a.x, y: a.y }
  const f = Math.min(1, Math.max(0, t - j)), s = f * f * (3 - 2 * f) // smoothstep: starts and stops at rest
  const b = POINTS[cur.i]
  return { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s }
}
