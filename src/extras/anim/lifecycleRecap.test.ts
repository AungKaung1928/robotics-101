import { describe, expect, it } from 'vitest'
import { late, type Exec } from '../../chapters/l5b/lifecycle'
import { lifecycleRecap } from './lifecycleRecap'

describe('lifecycleRecap', () => {
  it('each executor once in first-tried order, late count from the chapter model, ✓ only at 0 late', () => {
    const tried: Exec[] = ['single', 'multi_default', 'single', 'multi_groups']
    const r = lifecycleRecap(tried, late, (e) => e, (n) => `${n} late`)
    expect(r.steps.map((s) => s.id)).toEqual(['single', 'multi_default', 'multi_groups'])
    for (const e of ['single', 'multi_default', 'multi_groups'] as const) expect(r.answers[e]).toBe(`${late(e)} late ${late(e) === 0 ? '✓' : '✗'}`)
    expect(late('single')).toBeGreaterThan(0) // the default executor starts the chapter with late ticks (the recap's first ✗)
  })
})
