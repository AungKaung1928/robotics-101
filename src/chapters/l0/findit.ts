// Level 0 "find it on the robot": one data model drives the figure, the parts list and the scoring. Pure model, no DOM.
// Topic and frame names are the course robot's own values (TurtleBot3 Burger, TF-Transform-Explorer):
// /scan + base_scan (content/world.ts BASE_TO_SCAN, lib/scan.ts), base_link (TF chain map -> odom -> base_footprint -> base_link -> base_scan), /cmd_vel (l2/drive.ts).

export type PartId = 'lidar' | 'chassis' | 'wheels'
export interface Part { id: PartId; topic: string | null; frame: string }
export interface Question { id: string; answer: PartId; chapter: string }

export const PARTS: readonly Part[] = [
  { id: 'lidar', topic: '/scan', frame: 'base_scan' },
  { id: 'chassis', topic: null, frame: 'base_link' },
  { id: 'wheels', topic: '/cmd_vel', frame: 'base_link' },
]

export const QUESTIONS: readonly Question[] = [
  { id: 'distance', answer: 'lidar', chapter: 'sense' },
  { id: 'carry', answer: 'chassis', chapter: 'meet' },
  { id: 'drive', answer: 'wheels', chapter: 'move' },
]

export const part = (id: PartId): Part => PARTS.find((p) => p.id === id)!

/** What happened on one question, in order. */
export type Event = { kind: 'pick'; part: PartId } | { kind: 'hint' } | { kind: 'skip' }

/** Credit only for an unaided first attempt that is correct; hint, retry and skip never add points. */
export function credit(q: Question, events: readonly Event[]): 0 | 1 {
  const first = events[0]
  return first?.kind === 'pick' && first.part === q.answer ? 1 : 0
}

/** Solved = the right part was picked at some point (unlocks the explanation), with or without credit. */
export const solved = (q: Question, events: readonly Event[]) =>
  events.some((e) => e.kind === 'pick' && e.part === q.answer)

export const score = (log: Readonly<Record<string, readonly Event[]>>) =>
  QUESTIONS.reduce((s, q) => s + credit(q, log[q.id] ?? []), 0)
