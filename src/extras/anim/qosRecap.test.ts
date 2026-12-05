import { describe, expect, it } from 'vitest'
import { qosRecap } from './qosRecap'

describe('qosRecap', () => {
  it('collapses a setting repeated back to back, marks each try', () => {
    const r = qosRecap([{ label: 'a', ok: false }, { label: 'a', ok: false }, { label: 'b', ok: true }, { label: 'a', ok: false }], 'ok', 'no')
    expect(r.steps.map((s) => s.label)).toEqual(['a', 'b', 'a'])
    expect(r.steps.map((s) => r.answers[s.id])).toEqual(['no ✗', 'ok ✓', 'no ✗'])
  })
  it('keeps the last `max` tries with unique ids', () => {
    const log = Array.from({ length: 9 }, (_, k) => ({ label: `d${k}`, ok: k === 8 }))
    const r = qosRecap(log, 'ok', 'no')
    expect(r.steps.map((s) => s.id)).toEqual(['3', '4', '5', '6', '7', '8'])
    expect(r.answers['8']).toBe('ok ✓')
  })
})
