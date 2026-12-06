import { useMemo, useState } from 'react'
import { reducedMotion, useClock } from '../../anim/useClock'
import { stringsFor, type Strings } from '../../i18n'
import { fk, type Joints } from './arm'
import { rrtConnect, type Box } from './plan'
import { MOVEIT_STRINGS } from './moveit.strings'
import './l6.css'

const START: Joints = { q1: 0, q2: 0.3 }, GOAL: Joints = { q1: 1.5, q2: 0.3 }
const BOXES: Box[] = [{ x0: 0.9, y0: 0.6, x1: 1.3, y1: 1.1 }, { x0: 0.3, y0: 1.2, x1: 0.8, y1: 1.6 }]
const S = 60, A = (x: number, y: number) => ({ x: 100 + x * S, y: 170 - y * S }) // arm panel
const J = (q: Joints) => ({ x: 330 + (q.q1 / Math.PI) * 80, y: 110 - (q.q2 / Math.PI) * 80 }) // joint panel, ±π
const GROW = 4, PER_SEC = 40 // seconds to grow the trees, then the path plays; tree points shown per second

/** 6.3: trees grow over 4 s, then the arm plays the path; loops. Reduced motion = finished plan, arm at goal. */
export default function MoveitChapter({ t }: { t: Strings }) {
  const s = stringsFor(MOVEIT_STRINGS, t, 'l6.moveit.MOVEIT_STRINGS')
  const [b, setB] = useState(0)
  const [ans, setAns] = useState<'line' | 'whole' | 'faster' | null>(null)
  const still = reducedMotion()
  const sec = useClock(!still)
  const { path, trees } = useMemo(() => rrtConnect(1, 1, START, GOAL, BOXES[b], 7), [b])
  const total = trees[0].length + trees[1].length
  const cyc = path ? GROW + path.length * 0.08 + 1 : GROW + 1
  const tt = still ? cyc : sec % cyc
  const shown = Math.min(total, Math.round(tt * PER_SEC))
  const done = shown >= total
  const k = path && done ? Math.min(path.length - 1, Math.max(0, Math.floor((tt - total / PER_SEC) / 0.08))) : 0
  const q = path && done ? path[k] : START
  const { elbow, hand } = fk(1, 1, q)
  const [o, e, h] = [A(0, 0), A(elbow.x, elbow.y), A(hand.x, hand.y)]
  const box = BOXES[b], bl = A(box.x0, box.y1)
  const edges = (tr: typeof trees[0], n: number, cls: string) => tr.slice(1, n).map((nd, i) => { const p = J(nd.q), c = J(tr[nd.parent].q); return <line key={cls + i} x1={c.x} y1={c.y} x2={p.x} y2={p.y} className={cls} /> })
  const nA = Math.min(trees[0].length, Math.ceil(shown / 2)), nB = Math.min(trees[1].length, shown - nA)
  return (
    <>
      <div className="figure">
        <svg viewBox="0 0 420 220" role="img" aria-label={s.fig} className="arm-fig mv-fig">
          <rect x={bl.x} y={bl.y} width={(box.x1 - box.x0) * S} height={(box.y1 - box.y0) * S} className="mv-box" />
          <line x1={o.x} y1={o.y} x2={e.x} y2={e.y} className="arm-link" />
          <line x1={e.x} y1={e.y} x2={h.x} y2={h.y} className="arm-link" />
          <rect x={250} y={30} width={160} height={160} className="mv-panel" />
          {edges(trees[0], nA, 'mv-a')}{edges(trees[1], nB, 'mv-b')}
          {path && done && <polyline points={path.map((p) => `${J(p).x},${J(p).y}`).join(' ')} className="mv-path" data-k="path" />}
          <circle cx={J(q).x} cy={J(q).y} r={4} className="arm-joint" />
        </svg>
        <p data-k="state" aria-live="polite">{done && path ? '✓ ' + s.found : s.searching} · {s.nodes}: {shown}</p>
        <p className="note">{s.simplified}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        <p>{s.point}</p>
        <p>{s.tree}</p>
        <p><button type="button" data-act="box" onClick={() => setB((x) => (x + 1) % BOXES.length)}>{s.moveBox}</button></p>
        <h2>{s.q}</h2>
        <p className="choices">{(['line', 'whole', 'faster'] as const).map((x) => <label key={x} className="pick"><input type="radio" name="mv-q" checked={ans === x} onChange={() => setAns(x)} /> {s.opts[x]}</label>)}</p>
        {ans && <p className={`verdict ${ans === 'whole' ? 'ok' : 'no'}`} data-k="verdict" aria-live="polite">{ans === 'whole' ? '✓ ' + s.right : s.wrong}</p>}
      </div>
    </>
  )
}
