import { describe, expect, it } from 'vitest';
import { buildTimeline, known } from './scantimeline';

// 4x8 room with one inner wall cell at (c4, r1).
const rows = ['########', '#...#..#', '#......#', '########'];
const grid = rows.map((s) => [...s].map((ch) => ch === '#'));

describe('buildTimeline', () => {
  const tl = buildTimeline(grid, [{ x: 1.5, y: 1.5 }, { x: 3.5, y: 2.5 }, { x: 6.5, y: 1.5 }], 72, 3);
  it('one frame per stop', () => expect(tl).toHaveLength(3));
  it('known cells never shrink', () => {
    for (let i = 1; i < tl.length; i++) expect(known(tl[i].map)).toBeGreaterThanOrEqual(known(tl[i - 1].map));
  });
  it('far cells stay unknown until the robot drives near them', () => {
    expect(tl[0].map[1][6]).toBe(-1);
    expect(tl[2].map[1][6]).toBe(0);
  });
  it('the inner wall is mapped as occupied', () => expect(tl[0].map[1][4]).toBe(1));
});
