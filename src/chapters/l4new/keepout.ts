import type { Cell, Grid } from '../l4/pathplan'

/** A keepout box in cells, inclusive corners. */
export type Box = { x0: number; y0: number; x1: number; y1: number }

/** Clip a box to the grid, like a costmap layer clips its rectangle to the map bounds. Null when nothing is left. */
export function clipBox(g: Grid, b: Box): Box | null {
  const x0 = Math.max(0, Math.min(b.x0, b.x1))
  const y0 = Math.max(0, Math.min(b.y0, b.y1))
  const x1 = Math.min(g.w - 1, Math.max(b.x0, b.x1))
  const y1 = Math.min(g.h - 1, Math.max(b.y0, b.y1))
  return x0 > x1 || y0 > y1 ? null : { x0, y0, x1, y1 }
}

/** The same grid with every keepout cell made lethal: free space can still be forbidden. */
export function withKeepout(g: Grid, boxes: Box[]): Grid {
  const clipped = boxes.map((b) => clipBox(g, b)).filter((b): b is Box => b !== null)
  const inside = (c: Cell) => clipped.some((b) => c.x >= b.x0 && c.x <= b.x1 && c.y >= b.y0 && c.y <= b.y1)
  return { w: g.w, h: g.h, blocked: (c) => g.blocked(c) || inside(c) }
}
