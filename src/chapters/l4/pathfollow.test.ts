import { describe, expect, it } from 'vitest';
import { ORBIT, orbitPos, orbitStep, pathDuration, poseAt } from './pathfollow';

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

describe('orbitStep / orbitPos', () => {
  it('clamps pitch so the camera never goes under the floor or flips over the top', () => {
    expect(orbitStep({ yaw: 0, pitch: 0.8 }, 0, 10_000).pitch).toBe(ORBIT.pitchMax)
    expect(orbitStep({ yaw: 0, pitch: 0.8 }, 0, -10_000).pitch).toBe(ORBIT.pitchMin)
  })
  it('turns yaw against the drag and keeps the camera at distance r', () => {
    const o = orbitStep({ yaw: 0, pitch: 0.8 }, 100, 0)
    expect(o.yaw).toBeCloseTo(-0.8)
    const [x, y, z] = orbitPos(o, 3)
    expect(Math.hypot(x, y, z)).toBeCloseTo(3)
    expect(y).toBeGreaterThan(0)
  })
})
