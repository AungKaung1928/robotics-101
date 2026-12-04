import { describe, expect, it } from 'vitest'
import { beatAt, recapBeats, RECAP_MS } from './recap'

const steps = [{ id: 'a', label: 'Sense' }, { id: 'b', label: 'Think' }, { id: 'c', label: 'Act' }]

describe('recapBeats', () => {
  it('keeps chapter order even when answers came in another order', () => {
    const beats = recapBeats(steps, { c: 'motor', a: 'LiDAR' })
    expect(beats.map((b) => b.id)).toEqual(['a', 'b', 'c'])
    expect(beats.map((b) => b.answer)).toEqual(['LiDAR', null, 'motor'])
  })
  it('splits 6 s into contiguous beats that end exactly at 6000 ms', () => {
    const beats = recapBeats(steps, {})
    expect(beats[0].startMs).toBe(0)
    for (let i = 1; i < beats.length; i++) expect(beats[i].startMs).toBe(beats[i - 1].endMs)
    expect(beats.at(-1)!.endMs).toBe(RECAP_MS)
  })
  it('ignores answers for unknown steps and inherited keys', () => {
    const beats = recapBeats(steps, { zz: 'x', toString: 'y' } as Record<string, string>)
    expect(beats.every((b) => b.answer === null)).toBe(true)
  })
  it('empty chapter gives no beats', () => expect(recapBeats([], {})).toEqual([]))
})

describe('beatAt', () => {
  const beats = recapBeats(steps, {})
  it('maps time to the beat on screen and holds the last one', () => {
    expect([0, 1999, 2000, 5999, 6000, 99999].map((t) => beatAt(beats, t))).toEqual([0, 0, 1, 2, 2, 2])
  })
})
