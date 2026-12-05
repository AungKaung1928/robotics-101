import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../../chapters/l0/findit'
import { finditRecap } from './finditRecap'

const [q1, q2, q3] = QUESTIONS
describe('finditRecap', () => {
  it('question order, first pick shown with its mark (wrong first pick names the right part), skipped question has no answer', () => {
    const { steps, answers } = finditRecap(
      { [q3.id]: [{ kind: 'skip' }], [q1.id]: [{ kind: 'hint' }, { kind: 'pick', part: 'chassis' }, { kind: 'pick', part: 'lidar' }], [q2.id]: [{ kind: 'pick', part: 'chassis' }] },
      (id) => `Q:${id}`, (p) => p.toUpperCase())
    expect(steps.map((s) => s.id)).toEqual(QUESTIONS.map((q) => q.id))
    expect(answers).toEqual({ [q1.id]: `CHASSIS ✗ → ${q1.answer.toUpperCase()} ✓`, [q2.id]: 'CHASSIS ✓' })
  })
  it('skip, come back, pick: the recap shows that pick (FindIt Skip wraps around)', () => {
    const { answers } = finditRecap({ [q3.id]: [{ kind: 'skip' }, { kind: 'pick', part: 'wheels' }] }, (id) => id, (p) => p)
    expect(answers).toEqual({ [q3.id]: 'wheels ✓' })
  })
})
