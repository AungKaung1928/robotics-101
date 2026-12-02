import type { CSSProperties } from 'react'
import type { Fault } from '../chapters/l5/debug'
import type { Mark } from './dbgsuspects'

/** 5.3: the robot's sense -> think -> act chain, one link per suspect fault (sensor = the LiDAR's /scan output,
 *  remap = /scan into the node, tf = odom -> base_link into the node). Each link's look comes from marks():
 *  still in = dashed (suspect), ruled out = solid (healthy; the link the newest clue cleared draws in), found = red with a gap (the break). */
export type LinkLook = 'suspect' | 'clear' | 'broken'
export const linkLook = (m: Mark): LinkLook => (m === 'found' ? 'broken' : m === 'in' ? 'suspect' : 'clear')

/** Where a scan stops on its way LiDAR -> node -> base once the break is found: the middle of a broken link, or the
 *  node itself for tf (the scan arrives but cannot be put in base_link). null while no break is found. */
const STOP: Record<Fault, number> = { sensor: 63, remap: 118, tf: 170 }
export const flowStop = (mk: Record<Fault, Mark>): number | null => {
  const f = (Object.keys(STOP) as Fault[]).find((k) => mk[k] === 'found')
  return f ? STOP[f] : null
}

const LINKS: { f: Fault; d: string; label: string; lx: number; ly: number }[] = [
  { f: 'sensor', d: 'M44 30h38', label: 'LiDAR', lx: 22, ly: 34 },
  { f: 'remap', d: 'M98 30h40', label: '/scan', lx: 118, ly: 22 },
  { f: 'tf', d: 'M170 66v-22', label: 'odom→base_link', lx: 170, ly: 78 },
]

export default function DbgChain({ mk }: { mk: Record<Fault, Mark> }) {
  return (
    <svg className="dbg-chain" viewBox="0 0 300 84" aria-hidden="true">
      <rect className="dbg-box" x="4" y="20" width="40" height="20" rx="6" />
      <circle className="dbg-port" cx="90" cy="30" r="8" />
      <rect className="dbg-box" x="140" y="20" width="60" height="20" rx="6" /><text x="170" y="34" textAnchor="middle">node</text>
      <path className="dbg-link clear" d="M200 30h46" /><text x="223" y="16" textAnchor="middle">/cmd_vel</text>
      <rect className="dbg-box" x="248" y="20" width="48" height="20" rx="6" /><text x="272" y="34" textAnchor="middle">base</text>
      {LINKS.map((l) => <g key={l.f} data-fault={l.f} data-look={linkLook(mk[l.f])}>
        <path className={`dbg-link ${linkLook(mk[l.f])}${mk[l.f] === 'struck' ? ' heal' : ''}`} d={l.d} />
        <text x={l.lx} y={l.ly} textAnchor="middle">{l.label}</text>
      </g>)}
      {flowStop(mk) !== null && <circle className="dbg-flow" cx="44" cy="30" r="3.5" style={{ '--stop': `${flowStop(mk)! - 44}px` } as CSSProperties} />}
    </svg>
  )
}
