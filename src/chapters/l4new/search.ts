import type { Cell, Grid } from '../l4/pathplan'

export type Algo = 'bfs' | 'dijkstra' | 'astar'
/** order = cells in the order they were expanded (the moving frontier); path = start..goal or null. */
export type SearchResult = { order: Cell[]; path: Cell[] | null; cost: number }

const key = (c: Cell) => `${c.x},${c.y}`
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

/**
 * Grid search on 4 neighbours. Step cost = 1 + extra(cell) (costmap cost, 0 on free floor).
 * BFS ignores cost; Dijkstra expands the cheapest so far; A* adds the Manhattan distance to the goal.
 */
export function search(g: Grid, start: Cell, goal: Cell, algo: Algo, extra: (c: Cell) => number = () => 0): SearchResult {
  const h = (c: Cell) => (algo === 'astar' ? Math.abs(c.x - goal.x) + Math.abs(c.y - goal.y) : 0)
  const dist = new Map<string, number>([[key(start), 0]])
  const prev = new Map<string, Cell>()
  const done = new Set<string>()
  const open: Cell[] = [start]
  const order: Cell[] = []
  while (open.length) {
    let i = 0
    if (algo !== 'bfs') {
      for (let j = 1; j < open.length; j++) {
        const fj = dist.get(key(open[j]))! + h(open[j])
        const fi = dist.get(key(open[i]))! + h(open[i])
        if (fj < fi) i = j
      }
    }
    const cur = open.splice(i, 1)[0]
    if (done.has(key(cur))) continue
    done.add(key(cur))
    order.push(cur)
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = [cur]
      for (let p = prev.get(key(cur)); p; p = prev.get(key(p))) path.unshift(p)
      return { order, path, cost: dist.get(key(cur))! }
    }
    for (const [dx, dy] of STEPS) {
      const n = { x: cur.x + dx, y: cur.y + dy }
      if (n.x < 0 || n.y < 0 || n.x >= g.w || n.y >= g.h || g.blocked(n) || done.has(key(n))) continue
      const d = dist.get(key(cur))! + (algo === 'bfs' ? 1 : 1 + extra(n))
      const old = dist.get(key(n))
      if (algo === 'bfs' ? old === undefined : old === undefined || d < old) {
        dist.set(key(n), d)
        prev.set(key(n), cur)
        open.push(n)
      }
    }
  }
  return { order, path: null, cost: Infinity }
}
