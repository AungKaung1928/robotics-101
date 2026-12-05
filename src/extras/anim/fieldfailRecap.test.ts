import { describe, expect, it } from 'vitest'
import { FAILS } from '../../chapters/l5b/fieldfail'
import { fieldfailDone, fieldfailRecap } from './fieldfailRecap'
import { recapBeats } from './recap'

describe('fieldfailRecap', () => {
  it('cases in chapter order, the first pick per case, wrong first picks stay visible', () => {
    const [a, b] = FAILS
    const { steps, answers } = fieldfailRecap({ [b.id]: a.id, [a.id]: a.id }, (id, n) => `${n}:${id}`, (p) => p.toUpperCase())
    expect(steps.map((s) => s.id)).toEqual(FAILS.map((f) => f.id))
    expect(steps[0].label).toBe(`1:${a.id}`)
    expect(answers).toEqual({ [a.id]: `${a.id.toUpperCase()} ✓`, [b.id]: `${a.id.toUpperCase()} ✗ → ${b.id.toUpperCase()} ✓` })
  })
  it('replay order = case order, one equal beat per case over 6 s, unanswered = null', () => {
    const r = fieldfailRecap({ [FAILS[5].id]: FAILS[0].id }, (id) => id, (p) => p)
    const beats = recapBeats(r.steps, r.answers)
    expect(beats.map((x) => x.id)).toEqual(FAILS.map((f) => f.id))
    expect(beats[5].answer).toBe(`${FAILS[0].id} ✗ → ${FAILS[5].id} ✓`)
    expect(beats[0].answer).toBeNull()
    expect(beats.at(-1)!.endMs).toBe(6000)
  })
  it('done only when every case has a first pick', () => {
    const all = Object.fromEntries(FAILS.map((f) => [f.id, f.id]))
    expect(fieldfailDone(all)).toBe(true)
    const { [FAILS[3].id]: _, ...missing } = all
    expect(fieldfailDone(missing)).toBe(false)
  })
})
