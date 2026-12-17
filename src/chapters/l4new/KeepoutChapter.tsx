import { useMemo, useState, type KeyboardEvent } from 'react'
import { stringsFor, type Strings } from '../../i18n'
import { reducedMotion, useClock } from '../../anim/useClock'
import { planPath, type Cell, type Grid } from '../l4/pathplan'
import { withKeepout } from './keepout'
import { KEEPOUT_STRINGS } from './keepout.strings'
import '../l1/l1.css'
import '../l4/l4.css'
import './l4new.css'
import { Ends, RouteLine } from './RouteLine'

const W = 10, H = 6, C = 28, PAD = 10
export const START: Cell = { x: 0, y: 2 }
export const GOAL: Cell = { x: 9, y: 2 }
export const EXAMPLE = ['4,1', '4,2', '4,3', '5,1', '5,2', '5,3']
const FLOOR: Grid = { w: W, h: H, blocked: () => false }
const ANSWER = 0 // around the box
const SRC = 'https://github.com/AungKaung1928/TF-Transform-Explorer/blob/main/src/keepout_layer.cpp#L56-L87'
const NAV2 = 'https://docs.nav2.org/jazzy/tutorials/general_tutorials/navigation2_with_keepout_filter/navigation2_with_keepout_filter/'

/** Painted cells (as "x,y") -> the planned path on the masked grid. */
export function plan(painted: string[]): Cell[] | null {
  const boxes = painted.map((k) => { const [x, y] = k.split(',').map(Number); return { x0: x, y0: y, x1: x, y1: y } })
  return planPath(withKeepout(FLOOR, boxes), START, GOAL)
}

/** 4.5: paint keepout cells on the map; the planned path re-routes live and the robot drives it. */
export default function KeepoutChapter({ t }: { t: Strings }) {
  const s = stringsFor(KEEPOUT_STRINGS, t, 'l4new.keepout.KEEPOUT_STRINGS')
  const [painted, setPainted] = useState<string[]>(EXAMPLE)
  const [cur, setCur] = useState<Cell>({ x: 4, y: 0 })
  const [pick, setPick] = useState<number | null>(null)
  const still = reducedMotion()
  const sec = useClock(!still)
  const path = useMemo(() => plan(painted), [painted])
  const toggle = (c: Cell) => {
    const k = `${c.x},${c.y}`
    if ((c.x === START.x && c.y === START.y) || (c.x === GOAL.x && c.y === GOAL.y)) return
    setPainted((p) => (p.includes(k) ? p.filter((q) => q !== k) : [...p, k]))
  }
  const onKey = (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    if (d[e.key]) { e.preventDefault(); e.stopPropagation() // the map's arrows move the cursor, not the chapter
      setCur((c) => ({ x: Math.max(0, Math.min(W - 1, c.x + d[e.key][0])), y: Math.max(0, Math.min(H - 1, c.y + d[e.key][1])) })) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggle(cur) }
  }
  // robot drives the path at 3 cells/s, waits 1 s at the goal, repeats; reduced motion = parked at the goal
  const n = path ? path.length : 0
  const at = path ? path[still ? n - 1 : Math.min(n - 1, Math.floor((sec * 3) % (n + 3)))] : START
  const ok = pick === ANSWER
  const cx = (x: number) => PAD + x * C + C / 2
  return (
    <>
      <div className="figure">
        <svg className="side graph komap" viewBox={`0 0 ${W * C + 2 * PAD} ${H * C + 2 * PAD}`} role="application" tabIndex={0}
          aria-label={`${s.grid} ${cur.x},${cur.y}`} onKeyDown={onKey}>
          {Array.from({ length: W * H }, (_, i) => {
            const c = { x: i % W, y: Math.floor(i / W) }
            const k = `${c.x},${c.y}`
            return <rect key={k} className={`kocell${painted.includes(k) ? ' lethal' : ''}`} x={PAD + c.x * C} y={PAD + c.y * C} width={C - 2} height={C - 2} rx={3}
              onClick={() => { setCur(c); toggle(c) }} />
          })}
          <rect className="kocursor" x={PAD + cur.x * C - 1} y={PAD + cur.y * C - 1} width={C} height={C} rx={4} />
          {path && <RouteLine pts={path.map((c) => `${cx(c.x)},${cx(c.y)}`).join(' ')} />}
          <Ends a={[cx(START.x), cx(START.y)]} b={[cx(GOAL.x), cx(GOAL.y)]} />
          <circle className="bot" cx={cx(at.x)} cy={cx(at.y)} r={8} />
        </svg>
        <p className="kolegend"><span className="swatch" aria-hidden="true" /> {s.legend}</p>
        <p className="caption" data-k="kocaption">{path ? s.captionOk : s.captionNo}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <p className="note">{s.paint}</p>
        <p>
          <button type="button" onClick={() => setPainted([])}>{s.clear}</button>{' '}
          <button type="button" onClick={() => setPainted(EXAMPLE)}>{s.reset}</button>
        </p>
        <dl className="readout">
          <div><dt>{s.zone}</dt><dd data-k="zone">{painted.length}</dd></div>
          <div><dt>{s.pathLen}</dt><dd data-k="pathlen">{path ? n : s.noPath}</dd></div>
        </dl>
        <p><strong>{s.challenge}</strong></p>
        <div className="stepper" role="group" aria-label={s.challenge}>
          {s.choices.map((c, i) => <button key={c} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>{c}</button>)}
        </div>
        <p className={`verdict ${ok ? 'ok' : 'no'}`} data-k="challenge">{ok ? '✓ ' + s.solved : s.notYet} {pick === null ? '?' : s.choices[pick]}</p>
        {ok && <p className="note">{s.why}</p>}
        <p className="note">{s.modelNote}</p>
        <p className="src">{t.source}: <a href={SRC}>keepout_layer.cpp:56-87</a>, <a href={NAV2}>Nav2: Navigating with Keepout Zones</a></p>
      </div>
    </>
  )
}
