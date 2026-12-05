import { describe, expect, it } from 'vitest';
import { castRay, scanInto, type Occ } from './raycast';

// 5x5 room, walls on the border.
const room = Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => r === 0 || r === 4 || c === 0 || c === 4));

describe('castRay', () => {
  it('stops at the first wall and marks crossed cells free', () => {
    const res = castRay(room, 2.5, 2.5, 0, 10);
    expect(res.hit).toEqual({ c: 4, r: 2 });
    expect(res.free).toEqual([{ c: 2, r: 2 }, { c: 3, r: 2 }]);
  });
  it('returns no hit when the wall is beyond range', () => {
    expect(castRay(room, 2.5, 2.5, Math.PI / 2, 0.4).hit).toBeNull();
  });
  it('never lists the hit cell as free', () => {
    const res = castRay(room, 1.2, 1.7, 0.7, 10);
    expect(res.hit).not.toBeNull();
    expect(res.free).not.toContainEqual(res.hit);
  });
});

describe('scanInto', () => {
  it('fills free interior and occupied walls, every interior cell free', () => {
    const empty: Occ[][] = room.map((row) => row.map(() => -1 as Occ));
    const m = scanInto(empty, room, 2.5, 2.5, 64, 10);
    expect(m[2][2]).toBe(0);
    expect(m[2][4]).toBe(1);
    expect(m[0][2]).toBe(1);
    for (let r = 1; r < 4; r++) for (let c = 1; c < 4; c++) expect(m[r][c]).toBe(0);
  });
});
