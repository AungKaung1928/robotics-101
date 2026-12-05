/** Grid path planner for the "robot follows a path" view: 4-connected A* with a Manhattan heuristic. */
export type Cell = { x: number; y: number };
export type Grid = { w: number; h: number; blocked: (c: Cell) => boolean };

const key = (c: Cell) => c.y * 1e6 + c.x;

export function planPath(g: Grid, start: Cell, goal: Cell): Cell[] | null {
  const free = (c: Cell) => c.x >= 0 && c.y >= 0 && c.x < g.w && c.y < g.h && !g.blocked(c);
  if (!free(start) || !free(goal)) return null;
  const h = (c: Cell) => Math.abs(c.x - goal.x) + Math.abs(c.y - goal.y);
  const cost = new Map<number, number>([[key(start), 0]]);
  const from = new Map<number, Cell>();
  const open: Cell[] = [start];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) {
      if (cost.get(key(open[i]))! + h(open[i]) < cost.get(key(open[bi]))! + h(open[bi])) bi = i;
    }
    const cur = open.splice(bi, 1)[0];
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = [cur];
      for (let c = from.get(key(cur)); c; c = from.get(key(c))) path.unshift(c);
      return path;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: cur.x + dx, y: cur.y + dy };
      if (!free(n)) continue;
      const c = cost.get(key(cur))! + 1;
      if (c < (cost.get(key(n)) ?? Infinity)) {
        cost.set(key(n), c);
        from.set(key(n), cur);
        if (!open.some((o) => o.x === n.x && o.y === n.y)) open.push(n);
      }
    }
  }
  return null;
}
