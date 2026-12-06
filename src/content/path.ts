import { DOTS as ONRAMP_DOTS, GROWS_FROM as ONRAMP_GROWS } from '../chapters/l0/onramp'
import { LEVELS } from './levels'
import type { ChapterMeta } from '../anim/contract'

/** Difficulty dots 1-5 for every numbered chapter with its own page: app2's on-ramp data plus the lead's chapters. EP stays outside the scale. */
export const DOTS: Record<string, number> = { ...ONRAMP_DOTS, loop: 1, pipe: 1, tools: 1, ros: 1, scope: 1, scan: 4, wall: 4, tf: 4, tflab: 4, detect: 4, calib: 4, grid: 5, odom: 5, amcl: 5, costmap: 5, keepout: 5, pathplan: 5, bt: 5, goal: 5, patrol: 5, bringup: 5, port: 5, ci: 5, debug: 5, qos: 5, lifecycle: 5, fieldfail: 5, pid: 5, arm: 5, moveit: 5 }

/** "You already know: <id>": the earlier chapter each one grows from. */
export const GROWS_FROM: Record<string, string> = { ...ONRAMP_GROWS, loop: 'act', pipe: 'loop', tools: 'pipe', ros: 'tools', scope: 'ros', tflab: 'tf',
  scan: 'sense', tf: 'simwhat', detect: 'sense', grid: 'think', costmap: 'think', goal: 'act', bringup: 'pipe', port: 'cpp', ci: 'tflab', debug: 'topics' }

/** Chapter id → its meta, display number ('0.4') and route, across all levels. */
export function findChapter(id: string): { meta: ChapterMeta; num: string; href: string } | null {
  for (const [n, chs] of LEVELS.entries()) {
    const i = chs.findIndex((c) => c.id === id)
    if (i >= 0) return { meta: chs[i], num: `${n}.${i + 1}`, href: `#/${n}/${id}` }
  }
  return null
}
