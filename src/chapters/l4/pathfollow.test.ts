import { describe, expect, it } from 'vitest';
import { pathDuration, poseAt } from './pathfollow';

const path = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }];

describe('poseAt', () => {
  it('starts at the first cell centre facing the first move', () => {
    expect(poseAt(path, 0, 0.2, 0.5)).toEqual({ x: 0.25, y: 0.25, yaw: 0, step: 0 });
  });
  it('turns to +90 deg on the second segment and moves in +y', () => {
    const p = poseAt(path, 3.75, 0.2, 0.5); // 1.5 cells driven
    expect(p.x).toBeCloseTo(0.75);
    expect(p.y).toBeCloseTo(0.5);
    expect(p.yaw).toBeCloseTo(Math.PI / 2);
  });
  it('stops at the goal and never overshoots', () => {
    const end = poseAt(path, 99, 0.2, 0.5);
    expect([end.x, end.y, end.step]).toEqual([0.75, 0.75, 2]);
    expect(pathDuration(path, 0.2, 0.5)).toBeCloseTo(5);
  });
  it('rejects an empty path', () => {
    expect(() => poseAt([], 0, 0.2, 0.5)).toThrow();
  });
});
