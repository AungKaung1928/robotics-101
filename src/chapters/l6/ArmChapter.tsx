import { useState } from 'react'
import { reducedMotion, useClock } from '../../anim/useClock'
import { stringsFor, type Strings } from '../../i18n'
import { fk, ik, type Pt } from './arm'
import { ARM_STRINGS } from './arm.strings'
import './l6.css'

const L = 1, S = 70 // link length (m-like units), px per unit
const P = (p: Pt) => ({ x: 160 + p.x * S, y: 160 - p.y * S })
const deg = (r: number) => Math.round((r * 180) / Math.PI)

/** 6.2: the target drifts on a slow circle until the reader moves it; IK puts the hand there or reports out of reach. */
export default function ArmChapter({ t }: { t: Strings }) {
  const s = stringsFor(ARM_STRINGS, t, 'l6.arm.ARM_STRINGS')
  const [own, setOwn] = useState<Pt | null>(null)
  const [up, setUp] = useState(false)
  const [ans, setAns] = useState<'two' | 'one' | 'none' | null>(null)
  const still = reducedMotion()
  const sec = useClock(!still && own === null)
  const target = own ?? { x: 1.2 + 0.6 * Math.cos(sec * 0.6), y: 0.6 + 0.6 * Math.sin(sec * 0.6) }
  const j = ik(L, L, target, up)
  // out of reach: point the stretched arm at the target
  const q = j ?? { q1: Math.atan2(target.y, target.x), q2: 0 }
  const { elbow, hand } = fk(L, L, q)
  const [o, e, h, g] = [P({ x: 0, y: 0 }), P(elbow), P(hand), P(target)]
  const nudge = (dx: number, dy: number) => setOwn({ x: target.x + dx, y: target.y + dy })
  return (
    <>
      <div className="figure">
        <svg viewBox="0 0 320 240" role="img" aria-label={s.fig} className="arm-fig">
          <circle cx={o.x} cy={o.y} r={2 * L * S} className="arm-reach" />
          <line x1={o.x} y1={o.y} x2={e.x} y2={e.y} className="arm-link" />
          <line x1={e.x} y1={e.y} x2={h.x} y2={h.y} className="arm-link" />
          {[o, e].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6} className="arm-joint" />)}
          <circle cx={g.x} cy={g.y} r={7} className={j ? 'arm-target' : 'arm-target out'} data-k="target" />
        </svg>
        <p data-k="angles">{s.angles}: q1 = {deg(q.q1)}°, q2 = {deg(q.q2)}°</p>
        {!j && <p className="verdict no" data-k="out" aria-live="polite">{s.out}</p>}
        <p className="note">{s.simplified}</p>
        <p>{s.real}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        <p>{s.point}</p>
        <h2>{s.move}</h2>
        <p className="choices">
          <button type="button" data-act="left" onClick={() => nudge(-0.1, 0)}>{s.dirs.left}</button>
          <button type="button" data-act="right" onClick={() => nudge(0.1, 0)}>{s.dirs.right}</button>
          <button type="button" data-act="up" onClick={() => nudge(0, 0.1)}>{s.dirs.up}</button>
          <button type="button" data-act="down" onClick={() => nudge(0, -0.1)}>{s.dirs.down}</button>
        </p>
        <p><label className="pick"><input type="checkbox" checked={up} data-act="elbow" onChange={(ev) => setUp(ev.target.checked)} /> {s.elbow}</label></p>
        <h2>{s.q}</h2>
        <p className="choices">{(['two', 'one', 'none'] as const).map((k) => <label key={k} className="pick"><input type="radio" name="arm-q" checked={ans === k} onChange={() => setAns(k)} /> {s.opts[k]}</label>)}</p>
        {ans && <p className={`verdict ${ans === 'none' ? 'ok' : 'no'}`} data-k="verdict" aria-live="polite">{ans === 'none' ? '✓ ' + s.right : s.wrong}</p>}
      </div>
    </>
  )
}
