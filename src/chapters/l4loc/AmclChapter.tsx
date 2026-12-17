import { useEffect, useMemo, useState } from 'react'
import { reducedMotion, useClock } from '../../anim/useClock'
import { stringsFor, type Strings } from '../../i18n'
import { CHECK, H, MAP, W, init, rng, spread, step, type Particle } from './amcl'
import { AMCL_STRINGS } from './amcl.strings'
import '../l1/l1.css'
import './l4loc.css'

const C = 30 // px per cell (1 cell = 1 m)
const CYCLES = 40, PER_S = 2
const MOVES: [number, number][] = [...Array(8).fill([0.5, 0]), ...Array(8).fill([-0.5, 0])]
const KIDNAP_TO = { x: 9.5, y: 5.5 }

type Frame = { ps: Particle[]; robot: { x: number; y: number } }
/** All cycles up front from fixed seeds, so Play, Step and the vitest model agree. */
function frames(kidnapAt: number | null): Frame[] {
  const r = rng(101)
  let ps = init(rng(1))
  const robot = { x: 1.5, y: 3.5 }
  const out: Frame[] = [{ ps, robot: { ...robot } }]
  for (let k = 0; k < CYCLES; k++) {
    if (k === kidnapAt) Object.assign(robot, KIDNAP_TO)
    ps = step(ps, robot, ...MOVES[k % MOVES.length], r)
    out.push({ ps, robot: { ...robot } })
  }
  return out
}

/** 4.3: particle cloud converges on the map; kidnap spreads it, random particles find the robot again. */
export default function AmclChapter({ t }: { t: Strings }) {
  const s = stringsFor(AMCL_STRINGS, t, 'l4loc.amcl.AMCL_STRINGS')
  const still = reducedMotion()
  const [run, setRun] = useState(!still)
  const [pick, setPick] = useState<string | null>(null)
  const [kidnapAt, setKidnapAt] = useState<number | null>(null)
  const [base, setBase] = useState(still ? 16 : 0) // cycle shown = base + clock cycles
  const sec = useClock(run)
  const [sec0, setSec0] = useState(0)
  const fs = useMemo(() => frames(kidnapAt), [kidnapAt])
  const c = Math.min(CYCLES, base + Math.floor((sec - sec0) * PER_S))
  useEffect(() => { if (c >= CYCLES) setRun(false) }, [c])
  const hold = (next: number) => { setBase(next); setSec0(sec) }
  const f = fs[c]
  const sp = spread(f.ps)
  return (
    <>
      <div className="figure">
        <svg className="side graph amcl" viewBox={`0 0 ${W * C} ${H * C + 24}`} role="img" aria-label={s.title}>
          {MAP.flatMap((row, y) => [...row].map((ch, x) => ch === '#' ? <rect key={`${x},${y}`} className="wall" x={x * C} y={y * C} width={C} height={C} /> : null))}
          {f.ps.map((p, i) => <circle key={i} className="pt" cx={p.x * C} cy={p.y * C} r={2} />)}
          <circle className="bot" cx={f.robot.x * C} cy={f.robot.y * C} r={7} />
          <text className="cap" x={4} y={H * C + 17}>{s.caption(c)}</text>
        </svg>
        <p className="ctl">
          <button type="button" onClick={() => { if (c >= CYCLES) hold(0); else hold(c); setRun(!run || c >= CYCLES) }}>{run ? s.pause : s.play}</button>
          <button type="button" onClick={() => { setRun(false); hold(Math.min(CYCLES, c + 1)) }}>{s.step}</button>
          <button type="button" className="break" onClick={() => { setKidnapAt(c); hold(c); setRun(!still) }}>{s.kidnap}</button>
          <button type="button" onClick={() => { setKidnapAt(null); hold(0); setRun(!still) }}>{s.reset}</button>
        </p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <dl className="readout">
          <div><dt>{s.spread}</dt><dd data-k="sd">{sp.sd.toFixed(2)} m</dd></div>
          <div><dt>{s.offBy}</dt><dd data-k="off">{Math.hypot(sp.mx - f.robot.x, sp.my - f.robot.y).toFixed(2)} m</dd></div>
        </dl>
        <p><strong>{s.question}</strong></p>
        <p role="group" aria-label={s.question}>
          {CHECK.options.map((o) => (
            <button key={o} type="button" className="break" aria-pressed={pick === o} onClick={() => setPick(o)}>{s.options[o]}</button>
          ))}
        </p>
        {pick && <p className={`verdict ${pick === CHECK.answer ? 'ok' : 'no'}`} data-k="check" aria-live="polite">{pick === CHECK.answer ? '✓ ' + s.right : s.wrong}</p>}
        <p className="src">{t.source}: <a href="https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/others/configuring_amcl/">Nav2: AMCL configuration</a> · Thrun, Burgard, Fox, Probabilistic Robotics (2005), ch. 4 and 8</p>
      </div>
    </>
  )
}
