import { useMemo, useState } from 'react'
import { reducedMotion, useClock } from '../../anim/useClock'
import Slider from '../../components/Slider'
import { stringsFor, type Strings } from '../../i18n'
import { CHECK, SIDE, STEPS_PER_LAP, lapErrors, simulate, type Pose } from './odom'
import { ODOM_STRINGS } from './odom.strings'
import '../l1/l1.css'
import './l4loc.css'

const LAPS = 6, W = 376, H = 300, PX = 90, O = 70
const X = (p: Pose) => O + p.x * PX, Y = (p: Pose) => H - O - p.y * PX
const STEPS_PER_S = 60
const path = (ps: Pose[]) => `M${ps.map((p) => `${X(p).toFixed(1)} ${Y(p).toFixed(1)}`).join(' L')}`

/** 4.2: a square drive, true vs wheels-only vs fused track drawn live; slip slider; check question. */
export default function OdomChapter({ t }: { t: Strings }) {
  const s = stringsFor(ODOM_STRINGS, t, 'l4loc.odom.ODOM_STRINGS')
  const [slip, setSlip] = useState(0.01)
  const [pick, setPick] = useState<string | null>(null)
  const still = reducedMotion()
  const sec = useClock(!still)
  const tr = useMemo(() => simulate(LAPS, slip, 1), [slip])
  const total = tr.truth.length
  const n = still ? total : 1 + (Math.floor(sec * STEPS_PER_S) % total)
  const lap = Math.min(LAPS, Math.floor((n - 1) / STEPS_PER_LAP))
  const ew = lapErrors(tr, 'wheels'), ef = lapErrors(tr, 'fused')
  const robot = tr.truth[n - 1]
  return (
    <>
      <div className="figure">
        <svg className="side graph odom" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.title}>
          <rect className="sq" x={O} y={H - O - SIDE * PX} width={SIDE * PX} height={SIDE * PX} />
          <path className="trk wheels" d={path(tr.wheels.slice(0, n))} />
          <path className="trk fused" d={path(tr.fused.slice(0, n))} />
          <circle className="bot" cx={X(robot)} cy={Y(robot)} r={6} />
          <g className="legend">
            <text x={262} y={70} className="l-truth">■ {s.truth}</text>
            <text x={262} y={88} className="l-wheels">■ {s.wheels}</text>
            <text x={262} y={106} className="l-fused">■ {s.fused}</text>
            <text x={10} y={H - 8}>{s.lap} {lap + 1 > LAPS ? LAPS : lap + 1} / {LAPS} · {s.caption(sec.toFixed(1))}</text>
          </g>
        </svg>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <Slider hint={t.drag} label={s.slip} value={slip} min={0} max={0.02} step={0.001} onChange={setSlip} fmt={(x) => x.toFixed(3)} />
        <dl className="readout">
          <div><dt>{s.errWheels}</dt><dd data-k="ew">{lap > 0 ? `${ew[lap - 1].toFixed(2)} m` : '–'}</dd></div>
          <div><dt>{s.errFused}</dt><dd data-k="ef">{lap > 0 ? `${ef[lap - 1].toFixed(2)} m` : '–'}</dd></div>
        </dl>
        <p className="note">{s.real}</p>
        <p><strong>{s.question}</strong></p>
        <p role="group" aria-label={s.question}>
          {CHECK.options.map((o) => (
            <button key={o} type="button" className="break" aria-pressed={pick === o} onClick={() => setPick(o)}>{s.options[o]}</button>
          ))}
        </p>
        {pick && <p className={`verdict ${pick === CHECK.answer ? 'ok' : 'no'}`} data-k="check" aria-live="polite">{pick === CHECK.answer ? '✓ ' + s.right : s.wrong}</p>}
        <p className="src">{t.source}: <a href="https://docs.nav2.org/jazzy/configuration_and_development/first_time_robot_setup_guide/odom/setup_robot_localization/">Nav2: Smoothing Odometry using Robot Localization</a> · <a href="https://docs.ros.org/en/rolling/p/robot_localization/state_estimation_nodes.html">robot_localization: state estimation nodes</a></p>
      </div>
    </>
  )
}
