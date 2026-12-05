import { useMemo, useState } from 'react'
import Player from '../../anim/Player'
import { stringsFor, type Strings } from '../../i18n'
import { castRay } from './raycast'
import { buildTimeline } from './scantimeline'
import { WORLDMAP_STRINGS } from '../../chapters/l3/worldmap.strings'

// Room: '#' = wall. Waypoints in cell units (cell centres). Range 4 cells so the map fills over several stops.
export const ROOM = ['##########', '#....#...#', '#....#...#', '#........#', '#..##....#', '##########']
export const PATH = [{ x: 1.5, y: 1.5 }, { x: 2.5, y: 3.5 }, { x: 6.5, y: 3.5 }, { x: 7.5, y: 2.5 }, { x: 7.5, y: 4.5 }]
const RAYS = 36, RANGE = 4, CELL = 24
export const ROBOT_R = 0.35 // drawn radius in cells; the route keeps this clearance from every wall (WorldMap.test.ts)
// Map fills stay the same in both themes (map_server / RViz convention: free white, occupied black, unknown grey);
// every pair >= 3:1 (WCAG 1.4.11), checked in WorldMap.test.ts.
export const FILL = { occupied: '#15191a', free: '#ffffff', unknown: '#767676' }

const grid = ROOM.map((s) => [...s].map((ch) => ch === '#'))
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function WorldMap({ t }: { t: Strings }) {
  const w = stringsFor(WORLDMAP_STRINGS, t, 'l3.worldmap.WORLDMAP_STRINGS')
  const frames = useMemo(() => buildTimeline(grid, PATH, RAYS, RANGE), [])
  const end = frames.length - 1
  const [now, setNow] = useState(() => (still() ? end : 0))
  const i = Math.min(end, Math.max(0, Math.floor(now)))
  const { map } = frames[i] // the map changes only at a stop (one scan per stop)
  const pose = poseAt(PATH, now) // the robot and its rays move between stops
  const rays = Array.from({ length: RAYS }, (_, k) => {
    const a = (2 * Math.PI * k) / RAYS
    const { hit } = castRay(grid, pose.x, pose.y, a, RANGE)
    const d = hit ? Math.min(RANGE, rayLen(pose, a, hit)) : RANGE
    return { x2: pose.x + d * Math.cos(a), y2: pose.y + d * Math.sin(a), hit: !!hit }
  })
  const caption = w.caption.replace('{n}', String(i + 1)).replace('{total}', String(frames.length))
  return (
    <figure className="worldmap" aria-label={w.title}>
      <svg viewBox={`0 0 ${grid[0].length * CELL} ${grid.length * CELL}`} role="img" aria-label={w.figure} style={{ width: '100%', maxWidth: 480, height: 'auto' }}>
        {/* unknown-grey backing: the 1 px gaps between cells become grid lines, so free (white) cells keep an edge on a light page */}
        <rect width={grid[0].length * CELL} height={grid.length * CELL} fill={FILL.unknown} />
        {map.map((row, r) => row.map((v, c) => (
          <rect key={`${r}-${c}`} x={c * CELL} y={r * CELL} width={CELL - 1} height={CELL - 1} rx={3}
            fill={v === 1 ? FILL.occupied : v === 0 ? FILL.free : FILL.unknown} />
        )))}
        {rays.map((ry, k) => (
          <line key={k} x1={pose.x * CELL} y1={pose.y * CELL} x2={ry.x2 * CELL} y2={ry.y2 * CELL}
            stroke="var(--ray)" strokeOpacity={ry.hit ? 0.7 : 0.25} strokeWidth={1} />
        ))}
        <circle cx={pose.x * CELL} cy={pose.y * CELL} r={CELL * ROBOT_R} fill="var(--robot)" stroke="#ffffff" strokeWidth={2} />
      </svg>
      <p className="worldmap-legend">{w.legend}</p>
      <Player t={now} setT={setNow} end={end} events={frames.map((_, k) => k)} speed={1} pauseAtSteps caption={caption} s={t} />
    </figure>
  )
}

// Distance from the pose to where the ray enters the hit cell (slab entry), so the line ends on the wall face.
export function rayLen(p: { x: number; y: number }, a: number, hit: { c: number; r: number }): number {
  const dx = Math.cos(a), dy = Math.sin(a)
  const tx = dx === 0 ? -Infinity : ((dx > 0 ? hit.c : hit.c + 1) - p.x) / dx
  const ty = dy === 0 ? -Infinity : ((dy > 0 ? hit.r : hit.r + 1) - p.y) / dy
  return Math.max(tx, ty)
}

/** Robot position at Player time `now` (1 s per stop): straight line from stop floor(now) toward the next one. */
export function poseAt(path: { x: number; y: number }[], now: number): { x: number; y: number } {
  const i = Math.min(path.length - 1, Math.max(0, Math.floor(now)))
  if (i === path.length - 1) return path[i]
  const f = Math.min(1, Math.max(0, now - i)), a = path[i], b = path[i + 1]
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }
}
