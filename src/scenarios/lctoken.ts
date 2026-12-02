import type { State } from '../chapters/l5b/lifecycle'

/**
 * Chapter 5.5 scene: one token = the node. It sits on the box of the node's state and springs to the next box when a
 * transition from lifecycle.step() / raiseError() / onError() succeeds; a rejected transition (model returns null)
 * leaves it where it is and wobbles the box. Box geometry = LifecycleChapter's figure (4 boxes 155 apart, ErrorProcessing below).
 */
export const X0 = 20, PITCH = 155, BOX_W = 140, TOP_Y = 20, BOX_H = 44
export const EP = { x: X0 + 1.5 * PITCH - 15, y: 110, w: 170 }
const ROW: Partial<Record<State, number>> = { unconfigured: 0, inactive: 1, active: 2, finalized: 3 }

/** Phone layout (under 480 px): a ring, unconfigured -> inactive on top, active and finalized below, ErrorProcessing
 *  in the middle next to the 3 boxes it connects to, so the state names fit at a readable size (lifecycle.css). */
export const NARROW_POS: Record<State, Box> = {
  unconfigured: { x: 20, y: 20, w: 290 }, inactive: { x: 330, y: 20, w: 290 },
  finalized: { x: 20, y: 184, w: 290 }, active: { x: 330, y: 184, w: 290 },
  errorprocessing: { x: 150, y: 102, w: 340 },
}
export const NARROW_H = 240

export type Box = { x: number; y: number; w: number }
/** Top-left corner and width of a state's box in the chosen layout (errorprocessing = the dashed box). */
export function boxAt(s: State, narrow = false): Box {
  if (narrow) return NARROW_POS[s]
  if (s === 'errorprocessing') return EP
  return { x: X0 + ROW[s]! * PITCH, y: TOP_Y, w: BOX_W }
}

type Seg = { x1: number; y1: number; x2: number; y2: number }
const mid = (b: Box) => b.x + b.w / 2
/** The 3 drawn error edges (see errEdge). Wide: from the top boxes' bottoms to ErrorProcessing below; narrow: short links to the middle box. */
export function edgeLines(narrow = false): Record<ErrEdge, Seg> {
  const e = boxAt('errorprocessing', narrow), bot = (s: State) => boxAt(s, narrow).y + BOX_H
  if (!narrow) return {
    in: { x1: mid(boxAt('active')), y1: bot('active'), x2: e.x + e.w - 40, y2: e.y },
    reset: { x1: e.x + 10, y1: e.y, x2: mid(boxAt('unconfigured')), y2: bot('unconfigured') },
    final: { x1: e.x + e.w, y1: e.y + 22, x2: mid(boxAt('finalized')), y2: bot('finalized') },
  }
  return {
    in: { x1: mid(boxAt('active', true)), y1: boxAt('active', true).y, x2: e.x + e.w - 40, y2: e.y + BOX_H },
    reset: { x1: e.x + 10, y1: e.y, x2: mid(boxAt('unconfigured', true)), y2: bot('unconfigured') },
    final: { x1: e.x + 40, y1: e.y + BOX_H, x2: mid(boxAt('finalized', true)), y2: boxAt('finalized', true).y },
  }
}

/** Token centre: on the top edge of the state's box (a badge riding the box). */
export function tokenAt(s: State, narrow = false): { x: number; y: number } {
  const b = boxAt(s, narrow)
  return { x: b.x + b.w / 2, y: b.y }
}

/** What the reader sees after asking for a change: the token moves (next state) or the box wobbles (rejected). */
export const reaction = (from: State, next: State | null): { at: State; wobble: boolean } =>
  next ? { at: next, wobble: false } : { at: from, wobble: true }

/** Which drawn error edge the last accepted transition took (LifecycleChapter's 3 lines): into ErrorProcessing (only
 *  from active, lifecycle.raiseError), back to unconfigured (onError ok) or to finalized (onError failed); null otherwise. */
export type ErrEdge = 'in' | 'reset' | 'final'
export const errEdge = (from: State | null, to: State): ErrEdge | null =>
  from === 'active' && to === 'errorprocessing' ? 'in' : from === 'errorprocessing' ? (to === 'unconfigured' ? 'reset' : to === 'finalized' ? 'final' : null) : null
