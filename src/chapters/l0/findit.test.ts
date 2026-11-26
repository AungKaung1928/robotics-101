import { describe, expect, it } from 'vitest'
import { findChapter } from '../../content/path'
import { BASE_TO_SCAN } from '../../content/world'
import { PARTS, QUESTIONS, credit, part, score, solved, type Event, type PartId } from './findit'

const q1 = QUESTIONS[0]
const pick = (p: PartId): Event => ({ kind: 'pick', part: p })

describe('findit model', () => {
  it('three parts, three questions, every answer is a part', () => {
    expect(PARTS.map((p) => p.id)).toEqual(['lidar', 'chassis', 'wheels'])
    for (const q of QUESTIONS) expect(PARTS.some((p) => p.id === q.answer)).toBe(true)
  })
  it('LiDAR publishes /scan in frame base_scan (course robot values)', () => {
    expect(q1.answer).toBe('lidar')
    expect(part('lidar')).toMatchObject({ topic: '/scan', frame: 'base_scan' })
    expect(BASE_TO_SCAN.x).toBeCloseTo(-0.032)
  })
})

it('every question links to an existing chapter', () => {
  for (const q of QUESTIONS) expect(findChapter(q.chapter), q.chapter).not.toBeNull()
})

describe('findit scoring', () => {
  it('unaided first correct pick earns 1', () => expect(credit(q1, [pick('lidar')])).toBe(1))
  it('wrong then right: solved, no credit', () => {
    const ev = [pick('wheels'), pick('lidar')]
    expect(solved(q1, ev)).toBe(true)
    expect(credit(q1, ev)).toBe(0)
  })
  it('hint first: no credit', () => expect(credit(q1, [{ kind: 'hint' }, pick('lidar')])).toBe(0))
  it('skip: no credit, not solved', () => {
    expect(credit(q1, [{ kind: 'skip' }])).toBe(0)
    expect(solved(q1, [{ kind: 'skip' }])).toBe(false)
  })
  it('no events: 0', () => expect(credit(q1, [])).toBe(0))
  it('repeat correct picks never add above 1 per question; total max 3', () => {
    const log = Object.fromEntries(QUESTIONS.map((q) => [q.id, [pick(q.answer), pick(q.answer)]]))
    expect(score(log)).toBe(3)
    expect(score({})).toBe(0)
  })
})
