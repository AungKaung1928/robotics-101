import { describe, expect, it } from 'vitest'
import { TRANSITIONS, onError, raiseError, step, type State } from '../chapters/l5b/lifecycle'
import { BOX_H, EP, NARROW_H, boxAt, edgeLines, errEdge, reaction, tokenAt } from './lctoken'

const ALL: State[] = ['unconfigured', 'inactive', 'active', 'finalized', 'errorprocessing']
describe('lifecycle token', () => {
  it('every legal transition moves the token to a different box; every rejected one wobbles in place', () => {
    for (const s of ALL) for (const tr of TRANSITIONS) {
      const r = reaction(s, step(s, tr))
      if (step(s, tr)) { expect(r.wobble).toBe(false); expect(tokenAt(r.at)).not.toEqual(tokenAt(s)) } else expect(r).toEqual({ at: s, wobble: true })
    }
  })
  it('the error path goes down to ErrorProcessing and back to unconfigured or finalized', () => {
    expect(tokenAt(reaction('active', raiseError('active')).at)).toEqual({ x: EP.x + EP.w / 2, y: EP.y })
    expect(reaction('inactive', raiseError('inactive')).wobble).toBe(true)
    expect(reaction('errorprocessing', onError('errorprocessing', true)).at).toBe('unconfigured')
    expect(reaction('errorprocessing', onError('errorprocessing', false)).at).toBe('finalized')
  })
  it('five distinct positions', () => {
    expect(new Set(ALL.map((s) => JSON.stringify(tokenAt(s)))).size).toBe(5)
  })
})

describe('5.5 error edge lights the path the node just took', () => {
  it('follows raiseError / onError, and no other transition lights an error edge', () => {
    expect(errEdge('active', raiseError('active')!)).toBe('in')
    expect(errEdge('errorprocessing', onError('errorprocessing', true)!)).toBe('reset')
    expect(errEdge('errorprocessing', onError('errorprocessing', false)!)).toBe('final')
    for (const s of ALL) for (const tr of TRANSITIONS) { const n = step(s, tr); if (n) expect(errEdge(s, n)).toBeNull() }
    expect(errEdge(null, 'unconfigured')).toBeNull()
  })
})

describe('phone layout (2 x 2)', () => {
  const S = ['unconfigured', 'inactive', 'active', 'finalized', 'errorprocessing'] as const
  it('keeps 5 distinct token spots, every box inside the 640 x viewH figure, none overlapping', () => {
    expect(new Set(S.map((s) => JSON.stringify(tokenAt(s, true)))).size).toBe(5)
    const bs = S.map((s) => boxAt(s, true))
    for (const b of bs) { expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.w).toBeLessThanOrEqual(640); expect(b.y + BOX_H).toBeLessThanOrEqual(NARROW_H) }
    for (const a of bs) for (const b of bs) if (a !== b) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + BOX_H <= b.y || b.y + BOX_H <= a.y).toBe(true)
  })
  it('wide edges = the coordinates the chapter drew before (X0 20, pitch 155)', () => {
    expect(edgeLines()).toEqual({
      in: { x1: 20 + 2 * 155 + 70, y1: 64, x2: EP.x + EP.w - 40, y2: EP.y },
      reset: { x1: EP.x + 10, y1: EP.y, x2: 20 + 70, y2: 64 },
      final: { x1: EP.x + EP.w, y1: EP.y + 22, x2: 20 + 3 * 155 + 70, y2: 64 },
    })
  })
  it('narrow edges run only in the gaps between rows (no box crossed)', () => {
    for (const l of Object.values(edgeLines(true))) for (const y of [l.y1, l.y2]) expect([64, 102, 146, 184]).toContain(y)
  })
  it('wide layout unchanged by default', () => {
    expect(tokenAt('errorprocessing')).toEqual({ x: EP.x + EP.w / 2, y: EP.y })
    expect(boxAt('active')).toEqual({ x: 330, y: 20, w: 140 })
  })
})
