import type { Cell } from './pathplan';

/** Robot pose on the planned path: cell centres in metres, yaw in radians (REP 103: x forward, counter-clockwise positive). */
export type Pose = { x: number; y: number; yaw: number; step: number };

/** Pose after tSec of driving at speed m/s along `path` (cells of size `cell` m). Clamps at the goal. */
export function poseAt(path: Cell[], tSec: number, speed: number, cell: number): Pose {
  if (path.length === 0) throw new Error('empty path');
  const at = (i: number) => ({ x: (path[i].x + 0.5) * cell, y: (path[i].y + 0.5) * cell });
  const yawOf = (i: number) => Math.atan2(path[i + 1].y - path[i].y, path[i + 1].x - path[i].x);
  if (path.length === 1) return { ...at(0), yaw: 0, step: 0 };
  const segs = path.length - 1;
  const s = Math.min(Math.max(tSec * speed / cell, 0), segs);
  const i = Math.min(Math.floor(s), segs - 1);
  const f = s - i;
  const a = at(i), b = at(i + 1);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, yaw: yawOf(i), step: Math.round(s) };
}

/** Seconds to drive the whole path. */
export const pathDuration = (path: Cell[], speed: number, cell: number) => Math.max(path.length - 1, 0) * cell / speed;
