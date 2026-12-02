// Pure 3D model for the find-it view. Same part ids as findit.ts (one model drives SVG and 3D).
// Metres, base_footprint frame (x forward, y left, z up). Sizes from the collision geometry of
// description/turtlebot3_burger.urdf.xacro (the file world.ts cites), line numbers in each comment.
import { BASE_TO_SCAN, FOOTPRINT_TO_BASE } from '../../content/world'
import { PARTS, type PartId } from './findit'

export type Shape3D =
  | { kind: 'box'; size: [number, number, number]; at: [number, number, number] }
  | { kind: 'cylinder'; radius: number; length: number; axis: 'y' | 'z'; at: [number, number, number] }

const baseZ = FOOTPRINT_TO_BASE.z // xacro:16
const wheel = (y: number): Shape3D =>
  // wheel joints xacro:41 / xacro:67 (z 0.023 on base_link), cylinder r 0.033 l 0.018 xacro:55 / xacro:81
  ({ kind: 'cylinder', radius: 0.033, length: 0.018, axis: 'y', at: [0, y, baseZ + 0.023] })

/** Height of the laser's scan plane above the floor = base_footprint->base_link z + base_link->base_scan z. */
export const SCAN_HEIGHT = baseZ + BASE_TO_SCAN.z // 0.010 (xacro:16) + 0.172 (xacro:118)

export const SHAPES: Readonly<Record<PartId, readonly Shape3D[]>> = {
  // chassis collision box xacro:28-29
  chassis: [{ kind: 'box', size: [0.14, 0.14, 0.143], at: [-0.032, 0, baseZ + 0.07] }],
  wheels: [wheel(0.08), wheel(-0.08)],
  // LiDAR collision cylinder xacro:130-131, offset from base_scan
  lidar: [{ kind: 'cylinder', radius: 0.055, length: 0.0315, axis: 'z', at: [BASE_TO_SCAN.x + 0.015, 0, SCAN_HEIGHT - 0.0065] }],
}

export const PART_IDS_3D = Object.keys(SHAPES) as PartId[]
export const sameIdsAsSvg = () => PART_IDS_3D.slice().sort().join() === PARTS.map((p) => p.id).sort().join()

/** 'svg' when WebGL is missing or the probe throws; '3d' otherwise. */
export function chooseView(getContext: () => unknown): 'svg' | '3d' {
  try {
    return getContext() ? '3d' : 'svg'
  } catch {
    return 'svg'
  }
}
