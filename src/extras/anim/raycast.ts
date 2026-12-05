// Grid ray casting for the "Robot in the world" extra (1B).
// Grid: grid[row][col], true = wall. Coordinates in cell units, cell (c, r) spans [c, c+1) x [r, r+1).
export type Cell = { c: number; r: number };
export type RayResult = { free: Cell[]; hit: Cell | null };

/** Amanatides-Woo DDA: cells a ray crosses from (x, y) at angle `a` until a wall or `maxRange`. */
export function castRay(grid: boolean[][], x: number, y: number, a: number, maxRange: number): RayResult {
  const dx = Math.cos(a), dy = Math.sin(a);
  let c = Math.floor(x), r = Math.floor(y);
  const stepC = dx > 0 ? 1 : -1, stepR = dy > 0 ? 1 : -1;
  const tDeltaC = dx === 0 ? Infinity : Math.abs(1 / dx);
  const tDeltaR = dy === 0 ? Infinity : Math.abs(1 / dy);
  let tMaxC = dx === 0 ? Infinity : (dx > 0 ? c + 1 - x : x - c) * tDeltaC;
  let tMaxR = dy === 0 ? Infinity : (dy > 0 ? r + 1 - y : y - r) * tDeltaR;
  const free: Cell[] = [];
  let t = 0;
  while (t <= maxRange) {
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return { free, hit: null };
    if (grid[r][c]) return { free, hit: { c, r } };
    free.push({ c, r });
    if (tMaxC < tMaxR) { t = tMaxC; tMaxC += tDeltaC; c += stepC; }
    else { t = tMaxR; tMaxR += tDeltaR; r += stepR; }
  }
  return { free, hit: null };
}

export type Occ = -1 | 0 | 1; // unknown, free, occupied

/** Mark one scan (n rays over 360 deg) into an occupancy map; occupied wins over free. */
export function scanInto(map: Occ[][], grid: boolean[][], x: number, y: number, n: number, maxRange: number): Occ[][] {
  const out = map.map((row) => row.slice());
  for (let i = 0; i < n; i++) {
    const { free, hit } = castRay(grid, x, y, (2 * Math.PI * i) / n, maxRange);
    for (const f of free) if (out[f.r][f.c] !== 1) out[f.r][f.c] = 0;
    if (hit) out[hit.r][hit.c] = 1;
  }
  return out;
}
