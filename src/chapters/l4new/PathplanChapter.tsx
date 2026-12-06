import { useEffect, useMemo, useState } from 'react'
import { stringsFor, type Strings } from '../../i18n'
import { reducedMotion, useClock } from '../../anim/useClock'
import type { Cell, Grid } from '../l4/pathplan'
import { search, type Algo } from './search'
import { PATHPLAN_STRINGS } from './pathplan.strings'
import '../l1/l1.css'
import '../l4/l4.css'
import './l4new.css'

const W = 12, H = 8, C = 24, PAD = 10
export const START: Cell = { x: 1, y: 6 }
export const GOAL: Cell = { x: 10, y: 1 }
const wall = (c: Cell) => (c.x === 6 && c.y >= 2) || (c.y === 4 && c.x >= 2 && c.x <= 4)
export const ROOM: Grid = { w: W, h: H, blocked: wall }
/** Inflation-like cost: 5 next to a wall cell, else 0. */
export const inflation = (c: Cell) => ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => wall({ x: c.x + dx, y: c.y + dy })) ? 5 : 0)
const ALGOS: Algo[] = ['bfs', 'dijkstra', 'astar']
const NAME: Record<Algo, string> = { bfs: 'BFS', dijkstra: 'Dijkstra', astar: 'A*' }
const RATE = 12 // cells expanded per second
const SRC = 'https://github.com/AungKaung1928/TF-Transform-Explorer/blob/main/config/nav2_params.yaml#L153-L156'
const SMAC = 'https://docs.nav2.org/rolling/configuration_and_development/configuration_guide/planners_plugins/smac/smac_2d/configuring_smac_2d/'

/** 4.6: watch BFS / Dijkstra / A* expand the frontier on the same room; the path appears when the goal is reached. */
export default function PathplanChapter({ t }: { t: Strings }) {
  const s = stringsFor(PATHPLAN_STRINGS, t, 'l4new.pathplan.PATHPLAN_STRINGS')
  const [algo, setAlgo] = useState<Algo>('astar')
  const [run, setRun] = useState(() => !reducedMotion())
  const [base, setBase] = useState(0) // clock value at the last restart
  const [steps, setSteps] = useState(0) // manual steps added
  const [pick, setPick] = useState<number | null>(null)
  const sec = useClock(run)
  const r = useMemo(() => search(ROOM, START, GOAL, algo, inflation), [algo])
  const total = r.order.length
  const k = reducedMotion() ? total : Math.min(total, Math.floor((sec - base) * RATE) + steps)
  useEffect(() => { if (k >= total && run) setRun(false) }, [k, total, run])
  const restart = () => { setBase(sec); setSteps(0); setRun(!reducedMotion()) }
  const seen = new Set(r.order.slice(0, k).map((c) => `${c.x},${c.y}`))
  const done = k >= total
  const ok = pick === 0
  const cx = (x: number) => PAD + x * C + C / 2
  return (
    <>
      <div className="figure">
        <svg className="side graph ppmap" viewBox={`0 0 ${W * C + 2 * PAD} ${H * C + 2 * PAD}`} role="img" aria-label={`${s.title}: ${NAME[algo]}, ${s.visited} ${k}`}>
          {Array.from({ length: W * H }, (_, i) => {
            const c = { x: i % W, y: Math.floor(i / W) }
            const cls = wall(c) ? ' lethal' : seen.has(`${c.x},${c.y}`) ? ' seen' : inflation(c) ? ' inflated' : ''
            return <rect key={i} className={`kocell${cls}`} x={PAD + c.x * C} y={PAD + c.y * C} width={C - 2} height={C - 2} rx={3} />
          })}
          {done && r.path && <polyline className="route" points={r.path.map((c) => `${cx(c.x)},${cx(c.y)}`).join(' ')} />}
          <text className="legend" x={cx(START.x)} y={cx(START.y) + 5} textAnchor="middle">A</text>
          <text className="legend" x={cx(GOAL.x)} y={cx(GOAL.y) + 5} textAnchor="middle">B</text>
        </svg>
        <p>
          <button type="button" onClick={() => (done ? restart() : setRun(!run))}>{done ? s.again : run ? s.pause : s.play}</button>{' '}
          <button type="button" disabled={done} onClick={() => { setRun(false); setSteps((n) => n + 1) }}>{s.step}</button>
        </p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <div className="stepper" role="group" aria-label={s.algo}>
          <span>{s.algo}</span>
          {ALGOS.map((a) => <button key={a} type="button" aria-pressed={algo === a} onClick={() => { setAlgo(a); restart() }}>{NAME[a]}</button>)}
        </div>
        <dl className="readout">
          <div><dt>{s.visited}</dt><dd data-k="visited">{k} / {total}</dd></div>
          <div><dt>{s.pathLen}</dt><dd data-k="pathlen">{done && r.path ? r.path.length : '…'}</dd></div>
        </dl>
        <p><strong>{s.challenge}</strong></p>
        <div className="stepper" role="group" aria-label={s.challenge}>
          {s.choices.map((c, i) => <button key={c} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>{c}</button>)}
        </div>
        <p className={`verdict ${ok ? 'ok' : 'no'}`} data-k="challenge">{ok ? '✓ ' + s.solved : s.notYet} {pick === null ? '?' : s.choices[pick]}</p>
        <p className="note">{s.modelNote}</p>
        <p className="src">{t.source}: <a href={SRC}>nav2_params.yaml:153-156</a>, <a href={SMAC}>Nav2: Smac 2D Planner</a></p>
      </div>
    </>
  )
}
