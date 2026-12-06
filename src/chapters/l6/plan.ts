/** 6.3 RRT-Connect in the 2-joint space of the arm (seeded RNG, so Step/Play is repeatable). Pure TS. */
import { fk, type Joints } from './arm'

export type Box = { x0: number; y0: number; x1: number; y1: number }
type Node = { q: Joints; parent: number }

/** mulberry32: small seeded RNG. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const inBox = (b: Box, x: number, y: number) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1

/** Whole arm (both links, sampled along their length) clear of the box. */
export function armFree(l1: number, l2: number, q: Joints, b: Box): boolean {
  const { elbow, hand } = fk(l1, l2, q)
  for (let s = 0; s <= 1; s += 0.05) {
    if (inBox(b, elbow.x * s, elbow.y * s)) return false
    if (inBox(b, elbow.x + (hand.x - elbow.x) * s, elbow.y + (hand.y - elbow.y) * s)) return false
  }
  return true
}

const dist = (a: Joints, b: Joints) => Math.hypot(a.q1 - b.q1, a.q2 - b.q2)

function edgeFree(l1: number, l2: number, a: Joints, b: Joints, box: Box): boolean {
  const n = Math.max(1, Math.ceil(dist(a, b) / 0.02))
  for (let i = 0; i <= n; i++) {
    const t = i / n
    if (!armFree(l1, l2, { q1: a.q1 + (b.q1 - a.q1) * t, q2: a.q2 + (b.q2 - a.q2) * t }, box)) return false
  }
  return true
}

/** Grow one tree toward q by at most `step`; returns the new node index or -1 when blocked. */
function extend(tree: Node[], q: Joints, step: number, ok: (a: Joints, b: Joints) => boolean): number {
  let near = 0
  tree.forEach((n, i) => { if (dist(n.q, q) < dist(tree[near].q, q)) near = i })
  const a = tree[near].q, d = dist(a, q)
  const b = d <= step ? q : { q1: a.q1 + ((q.q1 - a.q1) * step) / d, q2: a.q2 + ((q.q2 - a.q2) * step) / d }
  if (!ok(a, b)) return -1
  tree.push({ q: b, parent: near })
  return tree.length - 1
}

const trace = (t: Node[], i: number) => { const p: Joints[] = []; for (; i >= 0; i = t[i].parent) p.push(t[i].q); return p }

/** Joint-space path start → goal that keeps the whole arm off the box, or null after maxIter. */
export function rrtConnect(l1: number, l2: number, start: Joints, goal: Joints, box: Box, seed = 1, maxIter = 3000, step = 0.15): { path: Joints[] | null; trees: [Node[], Node[]] } {
  const ok = (a: Joints, b: Joints) => edgeFree(l1, l2, a, b, box)
  let A: Node[] = [{ q: start, parent: -1 }], B: Node[] = [{ q: goal, parent: -1 }]
  let aIsStart = true
  const r = rng(seed)
  for (let it = 0; it < maxIter; it++) {
    const qr = { q1: (r() * 2 - 1) * Math.PI, q2: (r() * 2 - 1) * Math.PI }
    const ia = extend(A, qr, step, ok)
    if (ia >= 0) {
      let ib = -1
      for (;;) { // connect: B grows straight at A's new node until it reaches it or is blocked
        const k = extend(B, A[ia].q, step, ok)
        if (k < 0) break
        ib = k
        if (dist(B[k].q, A[ia].q) < 1e-9) {
          const pa = trace(A, ia).reverse(), pb = trace(B, ib).slice(1)
          const path = [...pa, ...pb]
          return { path: aIsStart ? path : path.reverse(), trees: aIsStart ? [A, B] : [B, A] }
        }
      }
    }
    ;[A, B] = [B, A]
    aIsStart = !aIsStart
  }
  return { path: null, trees: aIsStart ? [A, B] : [B, A] }
}
