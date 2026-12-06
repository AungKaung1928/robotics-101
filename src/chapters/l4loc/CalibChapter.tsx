import { useState } from 'react'
import { reducedMotion, useClock } from '../../anim/useClock'
import Slider from '../../components/Slider'
import { stringsFor, type Strings } from '../../i18n'
import { BOX_HITS, CHECK, GOOD_PX, TRUE_EXT, error, gridLine, project } from './calib'
import { CALIB_STRINGS } from './calib.strings'
import '../l1/l1.css'
import './l4loc.css'

const IW = 640, IH = 200

/** 3.6: laser hits projected into a camera row with the guessed extrinsic; the dots drift in by themselves until touched. */
export default function CalibChapter({ t }: { t: Strings }) {
  const s = stringsFor(CALIB_STRINGS, t, 'l4loc.calib.CALIB_STRINGS')
  const still = reducedMotion()
  const [user, setUser] = useState<{ y: number; yawDeg: number } | null>(null)
  const [pick, setPick] = useState<string | null>(null)
  const [fixed, setFixed] = useState(false)
  const sec = useClock(!still && user === null)
  // idle motion: the guess sweeps around the true pose until the learner moves a slider
  const auto = still ? { y: TRUE_EXT.y + 0.1, yawDeg: 0 } : { y: TRUE_EXT.y + 0.1 * Math.cos(sec * 0.8), yawDeg: 1.5 * Math.sin(sec * 0.5) }
  const g = user ?? auto
  const ext = { y: g.y, yaw: (g.yawDeg * Math.PI) / 180 }
  const e = error(ext)
  const boxL = project(BOX_HITS[4], TRUE_EXT), boxR = project(BOX_HITS[0], TRUE_EXT)
  return (
    <>
      <div className="figure">
        <svg className="side graph calib" viewBox={`0 0 ${IW} ${IH}`} role="img" aria-label={s.title}>
          <rect className="img" x={0} y={0} width={IW} height={IH} />
          <rect className="box" x={boxL} y={60} width={boxR - boxL} height={100} />
          {BOX_HITS.map((p, i) => <circle key={i} className="dot" cx={project(p, ext)} cy={110} r={6} />)}
          <text className="cap" x={8} y={IH - 10}>{e.px <= GOOD_PX ? s.good : s.off(e.cm.toFixed(1), e.px.toFixed(0))}</text>
        </svg>
        <svg className="side graph calib grid" viewBox="-1.1 -0.85 2.2 1.7" role="img" aria-label={s.gridAlt}>
          {[-0.75, -0.375, 0, 0.375, 0.75].map((v) => <polyline key={`x${v}`} points={gridLine(v, null, fixed).map((q) => q.join(',')).join(' ')} />)}
          {[-0.56, -0.28, 0, 0.28, 0.56].map((v) => <polyline key={`y${v}`} points={gridLine(null, v, fixed).map((q) => q.join(',')).join(' ')} />)}
        </svg>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(!fixed)}>{s.applyIntr}</button>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <Slider hint={t.drag} label={s.offset} value={g.y} min={-0.15} max={0.25} step={0.005} onChange={(y) => setUser({ ...g, y })} fmt={(x) => x.toFixed(3)} />
        <Slider label={s.yaw} value={g.yawDeg} min={-3} max={3} step={0.1} onChange={(yawDeg) => setUser({ ...g, yawDeg })} fmt={(x) => x.toFixed(1)} />
        <p className={`verdict ${e.px <= GOOD_PX ? 'ok' : 'no'}`} data-k="calib">{e.px <= GOOD_PX ? '✓ ' + s.good : s.off(e.cm.toFixed(1), e.px.toFixed(0))}</p>
        <p><strong>{s.question}</strong></p>
        <p role="group" aria-label={s.question}>
          {CHECK.options.map((o) => (
            <button key={o} type="button" className="break" aria-pressed={pick === o} onClick={() => setPick(o)}>{s.options[o]}</button>
          ))}
        </p>
        {pick && <p className={`verdict ${pick === CHECK.answer ? 'ok' : 'no'}`} data-k="check" aria-live="polite">{pick === CHECK.answer ? '✓ ' + s.right : s.wrong}</p>}
        <p className="src">{t.source}: <a href="https://docs.ros.org/en/jazzy/p/camera_calibration/doc/index.html">ROS 2 (Jazzy docs): camera_calibration</a> · <a href="https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html">OpenCV: camera calibration</a> · <a href="https://docs.ros.org/en/humble/Tutorials/Intermediate/Tf2/Writing-A-Tf2-Static-Broadcaster-Py.html">static transforms</a></p>
      </div>
    </>
  )
}
