import MapRobot from './MapRobot'
import { useState } from 'react'
import { reducedMotion, useClock } from '../anim/useClock'
import { MEASURED, NAV2, SOURCE_REPO } from '../content/world'
import type { Strings } from '../i18n'
import { driveDistance, minTime, minTimeAccel, ticksToGoal } from '../lib/goal'
import Arena from './Arena'
import { routeParam } from '../lib/route'
import Slider from './Slider'

const START: [number, number] = [-3.5, -0.8]
const { goalTolerance: TOL, maxVelX: V, controllerHz: HZ } = NAV2
const STEP = V / HZ
const HOLD_S = 1.5 // pause at the goal before the drive starts again

export default function GoalChapter({ t }: { t: Strings }) {
  const s = t.goal
  const [d, setD] = useState(() => routeParam(location.hash, 'd', 4, 0, 8))
  const drive = driveDistance(d, TOL)
  const ticks = ticksToGoal(d, TOL, V, HZ)
  const [sx, sy] = START
  const dots = Array.from({ length: Math.floor(ticks / 10) }, (_, i) => sx + (i + 1) * 10 * STEP)
  // the robot drives to the goal at max_vel_x in real time, leaving a dot every 10 controller ticks, then waits and starts over; reduced motion = parked at the goal
  const [calm] = useState(reducedMotion)
  const sec = useClock(!calm)
  const runS = drive / V
  const tS = calm ? runS : sec % (runS + HOLD_S)
  const at = Math.min(drive, tS * V)
  const arrived = at >= drive
  return (
    <>
      <div className="figure">
        <Arena label={t.chapters.goal}>
          <path className="route-ahead" d={`M${sx + at} ${sy}H${sx + d}`} />
          <g transform={`translate(${sx + d} ${sy + .28}) scale(.014 -.014)`} aria-hidden="true">
            <path d="M0 0 Q-19-18-19-31a19 19 0 1 1 38 0Q19-18 0 0Z" fill={arrived ? 'var(--free)' : 'url(#body-blue)'} stroke="#173359" strokeWidth="2" />
            <circle cy="-31" r="9" fill="white" />
            {arrived && <path d="M-5-31l4 4 7-9" stroke="#056946" strokeWidth="3" fill="none" />}
          </g>
          <circle className={arrived ? 'tol tol-in' : 'tol'} cx={sx + d} cy={sy} r={TOL} />
          <path className="track" d={`M${sx} ${sy}H${sx + at}`} />
          {dots.filter((x) => x <= sx + at + 1e-9).map((x) => <circle key={x} className="tickdot" cx={x} cy={sy} r="0.025" />)}
          <MapRobot x={sx + at} y={sy} r={NAV2.robotRadius} />
          <path className="goal-x" d={`M${sx + d - 0.1} ${sy - 0.1}l0.2 0.2M${sx + d - 0.1} ${sy + 0.1}l0.2 -0.2`} />
        </Arena>
      </div>
      <div className="panel">
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <Slider hint={t.drag} label={s.d} value={d} min={0} max={8} step={0.05} mark={TOL} onChange={setD} fmt={(v) => v.toFixed(2)} />
        <p className="group-h">{s.gDrive}</p>
        <dl className="readout">
          <div><dt>{s.tick}</dt><dd data-k="tick">{(STEP * 100).toFixed(1)} cm</dd></div>
          <div><dt>{s.drive}</dt><dd data-k="drive">{drive.toFixed(2)} m</dd></div>
          <div><dt>{s.time}</dt><dd data-k="time">{minTime(d, TOL, V).toFixed(1)} s</dd></div>
          <div><dt>{s.timeAccel}</dt><dd data-k="timeaccel">{minTimeAccel(d, TOL, V, NAV2.accLimX, NAV2.decelLimX).toFixed(1)} s</dd></div>
          <div><dt>{s.ticks}</dt><dd data-k="ticks">{ticks}</dd></div>
          <div><dt>{s.measured} <b className="kind">{t.kind.measured}</b></dt><dd data-k="cmdhz">{MEASURED.cmdVelHz.toFixed(1)} Hz</dd></div>
        </dl>
        <p className="group-h">{s.gChecks}</p>
        <dl className="readout">
          <div><dt>{s.yaw}</dt><dd data-k="yaw">{NAV2.yawGoalTolerance} rad = {((NAV2.yawGoalTolerance * 180) / Math.PI).toFixed(1)}°</dd></div>
          <div><dt>{s.planner}</dt><dd data-k="planner">{NAV2.planner} · {NAV2.useAstar ? 'A*' : 'Dijkstra'}</dd></div>
          <div><dt>{s.recover}</dt><dd data-k="recover">{NAV2.recoveries.join(' · ')}</dd></div>
          <div><dt>{s.progress}</dt><dd data-k="progress">{(NAV2.progressRadius / V).toFixed(1)} s</dd></div>
        </dl>
        <p className="note">{s.every}</p>
        <p className="src">{t.source}: <a href={`${SOURCE_REPO}/blob/main/config/nav2_params.yaml#L18-L165`}>nav2_params.yaml:18-48, 153-165</a>, <a href={`${SOURCE_REPO}/blob/main/README.md`}>README (patrol result)</a></p>
      </div>
    </>
  )
}
