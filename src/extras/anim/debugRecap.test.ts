import { describe, expect, it } from 'vitest'
import { debugDone, debugRecap } from './debugRecap'
import { recapBeats } from './recap'

describe('debugRecap', () => {
  it("replay order = the learner's tool order, repeats once, each with its own clue", () => {
    const r = debugRecap('remap', ['echo', 'graph', 'echo'], (t) => `ros2 ${t}`, (k) => k)
    expect(recapBeats(r.steps, r.answers).map((b) => [b.id, b.answer])).toEqual([['echo', 'echoNone'], ['graph', 'graphSplit']])
    expect(r.steps[0].label).toBe('ros2 echo')
  })
  it('done only when one fault is left', () => {
    expect(debugDone('remap', [])).toBe(false)
    expect(debugDone('remap', ['echo'])).toBe(false) // echo is silent for every fault
    expect(debugDone('remap', ['graph'])).toBe(true) // graphSplit only for remap
    expect(debugDone('tf', ['hz'])).toBe(false) // hzRate for remap and tf
    expect(debugDone('tf', ['hz', 'tf'])).toBe(true)
  })
})
