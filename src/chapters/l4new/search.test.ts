import { describe, expect, it } from 'vitest'
import type { Grid } from '../l4/pathplan'
import { search } from './search'

const open: Grid = { w: 10, h: 10, blocked: () => false }
const s = { x: 0, y: 5 }
const t = { x: 9, y: 5 }

describe('grid search', () => {
  it('A* visits fewer cells than Dijkstra on an open grid, same path length', () => {
    const d = search(open, s, t, 'dijkstra')
    const a = search(open, s, t, 'astar')
    expect(a.order.length).toBeLessThan(d.order.length)
    expect(a.path!.length).toBe(d.path!.length)
    expect(a.path!.length).toBe(10)
  })
  it('lethal cells are walls; no path when the goal is sealed off', () => {
    const wall: Grid = { w: 10, h: 10, blocked: (c) => c.x === 5 }
    expect(search(wall, s, t, 'astar').path).toBeNull()
  })
  it('costmap cost pushes Dijkstra off the cheap-looking straight line, BFS ignores it', () => {
    const extra = (c: { x: number; y: number }) => (c.y === 5 && c.x > 0 && c.x < 9 ? 50 : 0)
    const d = search(open, s, t, 'dijkstra', extra)
    const b = search(open, s, t, 'bfs', extra)
    expect(d.path!.some((c) => c.y !== 5)).toBe(true)
    expect(b.path!.length).toBe(10)
    expect(d.cost).toBeLessThan(9 + 8 * 50)
  })
})
