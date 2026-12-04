// Timeline for 1B: the robot drives a waypoint list; at each stop one LiDAR scan updates the map.
import { scanInto, type Occ } from './raycast';

export type Pose = { x: number; y: number };
export type Frame = { pose: Pose; map: Occ[][] };

export function buildTimeline(grid: boolean[][], path: Pose[], rays: number, range: number): Frame[] {
  let map: Occ[][] = grid.map((row) => row.map(() => -1 as Occ));
  return path.map((pose) => {
    map = scanInto(map, grid, pose.x, pose.y, rays, range);
    return { pose, map };
  });
}

export const known = (m: Occ[][]) => m.flat().filter((v) => v !== -1).length;
