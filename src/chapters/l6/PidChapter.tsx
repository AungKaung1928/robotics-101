import { useMemo, useState } from 'react'
import { reducedMotion, useClock } from '../../anim/useClock'
import { stringsFor, type Strings } from '../../i18n'
import { PRESETS, finalError, simulate, type Gains } from './pid'
import { PID_STRINGS } from './pid.strings'
import './l6.css'

const W = 320, H = 160, SEC = 5, VMAX = 1.6
const X = (t: number) => (t / SEC) * W
const Y = (v: number) => H - (Math.max(-0.2, Math.min(VMAX, v)) / VMAX) * H

/** 6.1: one wheel, target 1.0; the measured speed is drawn live, looping every 5 s. */
export default function PidChapter({ t }: { t: Strings }) {
  const s = stringsFor(PID_STRINGS, t, 'l6.pid.PID_STRINGS')
  const [g, setG] = useState<Gains>(PRESETS.ponly)
  const [slope, setSlope] = useState(true)
  const [ans, setAns] = useState<'p' | 'i' | 'd' | null>(null)
  const still = reducedMotion()
  const clock = useClock(!still)
  const run = useMemo(() => simulate(g, 1, slope ? 0.5 : 0, SEC), [g, slope])
  const shown = still ? SEC : clock % (SEC + 1) // 1 s pause at the end of each loop
  const visible = run.filter((p, i) => p.t <= shown && i % 20 === 0)
  const head = visible.at(-1)
  const pts = visible.map((p) => `${X(p.t).toFixed(1)},${Y(p.speed).toFixed(1)}`).join(' ')
  const slider = (k: keyof Gains, max: number, step: number) => (
    <label className="pid-gain">{k.toUpperCase()} {g[k].toFixed(2)}
      <input type="range" min={0} max={max} step={step} value={g[k]} data-act={`gain-${k}`} onChange={(e) => setG({ ...g, [k]: Number(e.target.value) })} />
    </label>
  )
  return (
    <>
      <div className="figure">
        <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} role="img" aria-label={s.plot} className="pid-plot">
          <line x1={0} y1={Y(1)} x2={W} y2={Y(1)} className="pid-target" />
          <line x1={0} y1={H} x2={W} y2={H} className="pid-axis" />
          {head && <g aria-hidden="true">
            <line className="pid-error" x1={X(head.t)} x2={X(head.t)} y1={Y(1)} y2={Y(head.speed)} />
            <circle className="pid-head" cx={X(head.t)} cy={Y(head.speed)} r={3} />
          </g>}
          <polyline points={pts} className="pid-speed" data-k="speed" />
        </svg>
        <p className="note">{s.plot}</p>
        <p>{s.error}: <span data-k="err">{finalError(run).toFixed(3)}</span></p>
        <p className="note">{s.simplified}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        <p>{s.point}</p>
        <h2>{s.gains}</h2>
        <p className="choices">{(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => <button key={k} type="button" data-act={`preset-${k}`} onClick={() => setG(PRESETS[k])}>{s.presets[k]}</button>)}</p>
        {slider('kp', 50, 0.5)}{slider('ki', 10, 0.1)}{slider('kd', 0.5, 0.01)}
        <p><label className="pick"><input type="checkbox" checked={slope} data-act="slope" onChange={(e) => setSlope(e.target.checked)} /> {s.load}</label></p>
        <p>{s.real}</p>
        <h2>{s.q}</h2>
        <p className="choices">{(['p', 'i', 'd'] as const).map((k) => <label key={k} className="pick"><input type="radio" name="pid-q" checked={ans === k} onChange={() => setAns(k)} /> {s.opts[k]}</label>)}</p>
        {ans && <p className={`verdict ${ans === 'i' ? 'ok' : 'no'}`} data-k="verdict" aria-live="polite">{ans === 'i' ? '✓ ' + s.right : s.wrong}</p>}
      </div>
    </>
  )
}
