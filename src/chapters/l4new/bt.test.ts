import { describe, expect, it } from 'vitest'
import { tick, type BtNode, type Status } from './bt'

const act = (id: string, run: () => Status): BtNode => ({ kind: 'action', id, run })

describe('behavior tree tick', () => {
  it('FollowPath fails once: recovery runs, then the main branch is tried again and succeeds', () => {
    let blocked = true
    const tree: BtNode = {
      kind: 'recovery', id: 'NavigateRecovery', retries: 6,
      main: { kind: 'sequence', id: 'Nav', children: [act('ComputePathToPose', () => 'SUCCESS'), act('FollowPath', () => (blocked ? 'FAILURE' : 'SUCCESS'))] },
      recovery: act('ClearEntireCostmap', () => { blocked = false; return 'SUCCESS' }),
    }
    const trace: [string, Status][] = []
    expect(tick(tree, trace)).toBe('SUCCESS')
    expect(trace.map((t) => t[0])).toEqual(['ComputePathToPose', 'FollowPath', 'Nav', 'ClearEntireCostmap', 'ComputePathToPose', 'FollowPath', 'Nav', 'NavigateRecovery'])
  })
  it('sequence stops at the first failure, fallback stops at the first success', () => {
    const seen: string[] = []
    const a = (id: string, s: Status) => act(id, () => { seen.push(id); return s })
    expect(tick({ kind: 'sequence', id: 's', children: [a('x', 'FAILURE'), a('y', 'SUCCESS')] })).toBe('FAILURE')
    expect(tick({ kind: 'fallback', id: 'f', children: [a('p', 'SUCCESS'), a('q', 'SUCCESS')] })).toBe('SUCCESS')
    expect(seen).toEqual(['x', 'p'])
  })
  it('gives up after the retries are used', () => {
    const tree: BtNode = { kind: 'recovery', id: 'r', retries: 2, main: act('FollowPath', () => 'FAILURE'), recovery: act('Spin', () => 'SUCCESS') }
    const trace: [string, Status][] = []
    expect(tick(tree, trace)).toBe('FAILURE')
    expect(trace.filter((t) => t[0] === 'Spin').length).toBe(2)
  })
})
