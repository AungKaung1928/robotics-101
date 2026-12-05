import { useEffect, useMemo, useState } from 'react'
import { treadPhase } from '../../anim/TreadWheel'
import Mascot from '../../anim/Mascot'
import Slider from '../../components/Slider'
import { SOURCE_REPO } from '../../content/world'
import { stringsFor, type Strings } from '../../i18n'
import { TURN_MAX, VIEW, rollOnM, rollOnS, tooFast, wheels } from './act'
import { ACT_STRINGS } from './act.strings'
import { SECONDS, TOP_SPEED, path } from './move'
import './l0.css'
import './move.css'
import './act.css'
import Face from './Face'
import { mood } from './robotmood'
import './face.css'

const { px: PX, ox: OX, oy: OY } = VIEW
const sx = (x: number) => OX + x * PX
const sy = (y: number) => OY - y * PX
type Answer = 'atOnce' | 'later' | 'never'
const DT = 0.02 // path() sample step, s
const HOLD = 0.8 // s the robot rests at the end of the drawn path before it drives it again (page choice)
const PITCH = 5 // tread stripe spacing, svg units
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Seconds of driving so far: counts while `run`, keeps its value while paused (stop), so "Go again" carries on. */
function useDriveClock(run: boolean) {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (!run) return
    let id = 0, last = -1
    const tick = (n: number) => { if (last >= 0) { const d = Math.min(0.1, (n - last) / 1000); setSec((x) => x + d) } last = n; id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [run])
  return sec
}

/** One wheel seen from above, running along x; its tread stripes slide by the distance it has rolled (svg units). */
function Wheel({ y, rolled, slip }: { y: number; rolled: number; slip: boolean }) {
  const off = treadPhase(rolled, PITCH)
  return (
    <g className={`act-wheel${slip ? ' is-slip' : ''}`}>
      <rect className="move-wheel" x="-10" y={y} width="20" height="8" rx="2" />
      {[0, 1, 2, 3, 4].map((j) => { const x = -10 + ((j * PITCH + off) % 20); return <line key={j} className="act-tread" x1={x} y1={y + 1} x2={x} y2={y + 7} /> })}
    </g>
  )
}
const ANSWERS: Answer[] = ['atOnce', 'later', 'never']

/** Level 0 "act": forward + turn speed -> wheel speeds -> the move path; "stop" shows the roll-on from the brake limit. */
export default function ActChapter({ t }: { t: Strings }) {
  const s = stringsFor(ACT_STRINGS, t, 'l0.act.ACT_STRINGS')
  const [v, setV] = useState(0.15)
  const [w, setW] = useState(0.5)
  const [stopped, setStopped] = useState(false)
  const [picked, setPicked] = useState<Answer | null>(null)
  const [cheer, setCheer] = useState(0)
  const [oops, setOops] = useState(0)
  const [calm] = useState(still)
  const k = wheels(v, w)
  const fast = tooFast(v, w)
  const poses = useMemo(() => path(k.left, k.right, SECONDS), [k.left, k.right])
  // the robot drives the drawn path, rests, drives it again; reduced motion = the end frame, as before
  const sec = useDriveClock(!calm && !stopped)
  const tau = calm ? SECONDS : Math.min(SECONDS, sec % (SECONDS + HOLD))
  const at = Math.min(poses.length - 1, Math.round(tau / DT))
  const q0 = poses[at]
  // after "stop" the robot rolls on rollOnM(v) along its heading before it stands
  const roll = stopped ? rollOnM(v) : 0
  const p = { x: q0.x + roll * Math.cos(q0.yaw), y: q0.y + roll * Math.sin(q0.yaw), yaw: q0.yaw }
  const line = (qs: typeof poses) => qs.map((q, i) => `${i ? 'L' : 'M'} ${sx(q.x).toFixed(1)} ${sy(q.y).toFixed(1)}`).join(' ')
  const d = line(poses)
  const trail = line(poses.slice(0, at + 1))
  const answer = (a: Answer) => { setPicked(a); if (a === 'later') setCheer(cheer + 1); else setOops(oops + 1) }
  const wheel = (x: number) => `${x.toFixed(2)} m/s${Math.abs(x) > TOP_SPEED + 1e-9 ? ` · ${s.tooFast}` : ''}`
  return (
    <>
      <div className="figure">
        <svg className="move" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={`${s.title}: ${s.left} ${k.left.toFixed(2)}, ${s.right} ${k.right.toFixed(2)} m/s`}>
          <path className="move-path" d={d} />
          {!calm && at > 0 && <path className="act-trail" d={trail} />}
          <circle className="move-start" cx={OX} cy={OY} r="4" />
          <g transform={`translate(${sx(p.x)} ${sy(p.y)}) rotate(${(-p.yaw * 180) / Math.PI})`}>
            {/* robot faces +x here; screen-up (-y) is the robot's left side */}
            <Wheel y={-26} rolled={k.left * tau * PX} slip={Math.abs(k.left) > TOP_SPEED + 1e-9} />
            <Wheel y={18} rolled={k.right * tau * PX} slip={Math.abs(k.right) > TOP_SPEED + 1e-9} />
            {stopped && !calm && <path key={`brake-${at}`} className="act-brake" d="M -24 -22 h -12 M -24 22 h -12 M -26 0 h -14" />}
            <circle className="move-body" r="19" />
            <Face mood={mood({ broken: fast, solved: picked === 'later' })} />
          </g>
          {stopped && <text key={`stop-${at}`} className="act-stop" x={sx(p.x)} y={sy(p.y) - 34} textAnchor="middle">+{(rollOnM(v) * 100).toFixed(1)} cm</text>}
        </svg>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.steps.map((l) => <p key={l}>{l}</p>)}
        <Slider hint={t.drag} label={s.forward} value={v} min={0} max={TOP_SPEED} step={0.01} mark={0.15} fmt={(x) => x.toFixed(2)} onChange={(x) => setV(Math.round(x * 100) / 100)} />
        <div className="act-turn"><Slider label={s.turn} value={w} min={-TURN_MAX} max={TURN_MAX} step={0.1} mark={0} fmt={(x) => x.toFixed(1)} onChange={(x) => setW(Math.round(x * 10) / 10)} /></div>
        <dl className="readout">
          <div><dt>{s.left}</dt><dd data-k="left">{wheel(k.left)}</dd></div>
          <div><dt>{s.right}</dt><dd data-k="right">{wheel(k.right)}</dd></div>
          <div><dt>{s.rolled}</dt><dd data-k="rolled">{(rollOnM(v) * 100).toFixed(1)} cm</dd></div>
        </dl>
        <p><button type="button" className="break" onClick={() => { if (!stopped) setOops(oops + 1); setStopped(!stopped) }}>{stopped ? s.fixIt : s.breakIt}</button></p>
        {stopped && <p className="note" data-k="note">{s.brokenNote((rollOnM(v) * 100).toFixed(1), rollOnS(v).toFixed(2))}</p>}
        {fast && <p className="note">{s.tooFast}</p>}
        <div className="act-check">
          <Mascot cheer={cheer} oops={oops} label={s.mascot} />
          <div>
            <p><strong>{s.check}</strong></p>
            <p>{ANSWERS.map((a) => <button type="button" key={a} className="pick" aria-pressed={picked === a} onClick={() => answer(a)}>{s.answers[a]}</button>)}</p>
            {picked && <p className={`verdict ${picked === 'later' ? 'ok' : 'no'}`} data-k="check">{picked === 'later' ? '✓ ' + s.yes : s.no}</p>}
          </div>
        </div>
        <p className="group-h">{s.words}</p>
        <dl className="gloss">{s.glossary.map(([a, b]) => <div key={a} style={{ display: 'contents' }}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        <p className="src">{t.source}: <a href={`${SOURCE_REPO}/blob/main/config/nav2_params.yaml#L45-L48`}>nav2_params.yaml:45-48</a> ({s.srcGloss.brake}), <a href={`${SOURCE_REPO}/blob/main/description/turtlebot3_burger.urdf.xacro#L146`}>turtlebot3_burger.urdf.xacro:146</a> ({s.srcGloss.gap}), <a href="https://emanual.robotis.com/docs/en/platform/turtlebot3/features/">ROBOTIS e-Manual</a> (0.22 m/s).</p>
      </div>
    </>
  )
}
