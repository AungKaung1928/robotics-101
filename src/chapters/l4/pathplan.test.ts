import { describe, expect, it } from 'vitest';
import { planPath, type Cell } from './pathplan';

const room = (box: Cell[]) => ({ w: 6, h: 5, blocked: (c: Cell) => box.some((b) => b.x === c.x && b.y === c.y) });

describe('planPath', () => {
  it('finds the shortest path on an empty grid', () => {
    const p = planPath(room([]), { x: 0, y: 0 }, { x: 5, y: 4 });
    expect(p).not.toBeNull();
    expect(p!.length).toBe(10); // 9 moves = Manhattan distance
  });
  it('goes around the box and never enters it', () => {
    const box = [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }];
    const p = planPath(room(box), { x: 0, y: 2 }, { x: 4, y: 2 })!;
    expect(p.some((c) => box.some((b) => b.x === c.x && b.y === c.y))).toBe(false);
    expect(p.length).toBe(9); // detour of 2 rows up/down: 4 + 2*2 moves
    for (let i = 1; i < p.length; i++) {
      expect(Math.abs(p[i].x - p[i - 1].x) + Math.abs(p[i].y - p[i - 1].y)).toBe(1);
    }
  });
  it('returns null when the goal is walled off or blocked', () => {
    const wall = [0, 1, 2, 3, 4].map((y) => ({ x: 3, y }));
    expect(planPath(room(wall), { x: 0, y: 0 }, { x: 5, y: 0 })).toBeNull();
    expect(planPath(room([{ x: 1, y: 1 }]), { x: 0, y: 0 }, { x: 1, y: 1 })).toBeNull();
  });
});
