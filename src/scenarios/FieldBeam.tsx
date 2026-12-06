import { reducedMotion, useClock } from '../anim/useClock'
import { BALL_R, D0, ENTER, LEAVE, LINK7_X, attachScene, beamScene, chatterScene, indexScene, paramsScene, wedgeScene } from './fieldbeam'

const WALL_Y = 20

/** 5.6 case 1, looping: robot turns toward the wall, the side beam stretches, "wall lost" flashes. Reduced motion = the lost frame. */
export default function FieldBeam() {
  const still = reducedMotion()
  const sec = useClock(!still)
  const s = beamScene(still ? 2.9 : sec)
  const ry = WALL_Y + D0
  const bx = s.x - s.reading * Math.sin(s.yaw), by = WALL_Y // beam hits the wall along the robot's left side
  return (
    <svg className="side graph ff-scene" viewBox="0 0 320 110" aria-hidden="true" data-lost={s.lost ? '' : undefined}>
      <line x1={0} y1={WALL_Y} x2={320} y2={WALL_Y} className="ff-wall" />
      <line x1={s.x} y1={ry} x2={bx} y2={by} className={`ff-beam${s.lost ? ' lost' : ''}`} />
      <g transform={`translate(${s.x} ${ry}) rotate(${(-s.yaw * 180) / Math.PI})`}>
        <circle r={12} className="ff-bot" /><line x1={0} y1={0} x2={16} y2={0} className="ff-head" />
      </g>
      <text x={316} y={100} textAnchor="end" className="ff-read">{`${(s.reading / D0).toFixed(2)} × d`}</text>
      {s.lost && <text x={4} y={100} className="ff-lost">"wall lost"</text>}
    </svg>
  )
}

/** 5.6 case 2, looping: the YAML speed keeps changing, the robot keeps the same pace (file path = ""). Reduced motion = first frame. */
export function FieldParams() {
  const still = reducedMotion()
  const sec = useClock(!still)
  const s = paramsScene(still ? 0 : sec)
  return (
    <svg className="side graph ff-scene" viewBox="0 0 320 110" aria-hidden="true">
      <text x={4} y={18} className="ff-read">params.yaml</text>
      <text key={s.yaml} x={4} y={38} className="ff-read ff-yaml">{`speed: ${s.yaml}`}</text>
      <text x={316} y={18} textAnchor="end" className="ff-lost">params_file: ""</text>
      <text x={316} y={38} textAnchor="end" className="ff-read">{`node speed: ${s.used}`}</text>
      <line x1={0} y1={90} x2={320} y2={90} className="ff-wall" />
      <circle cx={s.x} cy={76} r={12} className="ff-bot" />
    </svg>
  )
}

/** 5.6 case 3, looping: the asked angle sweeps over the right side; the clamped index stays on the front ray. Reduced motion = asked -90. */
export function FieldIndex() {
  const still = reducedMotion()
  const sec = useClock(!still)
  const s = indexScene(still ? 0 : sec)
  const ray = (deg: number) => { const r = (deg * Math.PI) / 180; return { x2: 160 + 45 * Math.cos(r), y2: 55 - 45 * Math.sin(r) } } // up = front, y down in SVG
  const up = (deg: number) => ray(deg + 90)
  return (
    <svg className="side graph ff-scene" viewBox="0 0 320 110" aria-hidden="true" data-lost={s.wrong ? '' : undefined}>
      <line x1={160} y1={55} {...up(s.asked)} className="ff-beam" strokeDasharray="4 4" />
      <line x1={160} y1={55} {...up(s.clamped)} className={`ff-beam${s.wrong ? ' lost' : ''}`} />
      <circle cx={160} cy={55} r={12} className="ff-bot" /><line x1={160} y1={55} x2={160} y2={39} className="ff-head" />
      <text x={4} y={18} className="ff-read">{`asked ${Math.round(s.asked)}°`}</text>
      <text x={4} y={100} className="ff-read">{`wrap: ray ${s.wrapped}`}</text>
      <text x={316} y={100} textAnchor="end" className={s.wrong ? 'ff-lost' : 'ff-read'}>{`clamp: ray ${s.clamped}`}</text>
    </svg>
  )
}

/** 5.6 case 4, looping: wedged in a corner, the robot only rotates; the spin timer grows. Reduced motion = a frame 7 s in. */
export function FieldWedge() {
  const still = reducedMotion()
  const sec = useClock(!still)
  const s = wedgeScene(still ? 7 : sec)
  return (
    <svg className="side graph ff-scene" viewBox="0 0 320 110" aria-hidden="true">
      <polyline points="120,8 200,8 200,88" className="ff-wall" fill="none" />
      <g transform={`translate(176 32) rotate(${(-s.yaw * 180) / Math.PI})`}>
        <circle r={12} className="ff-bot" /><line x1={0} y1={0} x2={16} y2={0} className="ff-head" />
      </g>
      <text x={4} y={100} className="ff-read">rotate only: x, y fixed</text>
      <text x={316} y={100} textAnchor="end" className="ff-lost">{`spinning ${s.spun.toFixed(1)} s`}</text>
    </svg>
  )
}

/** 5.6 case 5, looping: the same wobbling distance drives two state machines; one threshold chatters, the 1.3x margin holds. Reduced motion = 5.9 s frame. */
export function FieldChatter() {
  const still = reducedMotion()
  const sec = useClock(!still)
  const s = chatterScene(still ? 5.9 : sec)
  const y = (d: number) => 100 - (d - 0.7) * 120 // d 0.7..1.4 -> y 100..16
  return (
    <svg className="side graph ff-scene" viewBox="0 0 320 110" aria-hidden="true">
      <line x1={0} y1={y(ENTER)} x2={320} y2={y(ENTER)} className="ff-wall" />
      <line x1={0} y1={y(LEAVE)} x2={320} y2={y(LEAVE)} className="ff-wall" strokeDasharray="4 4" />
      <circle cx={160} cy={y(s.d)} r={6} className="ff-bot" />
      <text x={4} y={106} className={s.one ? 'ff-lost' : 'ff-read'}>{`1 threshold: ${s.flipsOne} flips`}</text>
      <text x={4} y={12} className="ff-read">{`1.3x margin: ${s.flipsHyst} flip`}</text>
    </svg>
  )
}

/** 5.6 case 6, looping: the gripper reaches the ball; once attached, the planner flags self-collision at panda_link7. Reduced motion = 3 s frame. */
export function FieldAttach() {
  const still = reducedMotion()
  const sec = useClock(!still)
  const s = attachScene(still ? 3 : sec)
  return (
    <svg className="side graph ff-scene" viewBox="0 0 320 110" aria-hidden="true" data-lost={s.collide ? '' : undefined}>
      <line x1={20} y1={90} x2={60} y2={40} className="ff-head" /><line x1={60} y1={40} x2={s.gx} y2={50} className="ff-head" />
      <rect x={LINK7_X - 6} y={64} width={12} height={20} rx={3} className="ff-wall" fill="none" />
      <text x={LINK7_X} y={100} textAnchor="middle" className="ff-read">panda_link7</text>
      <circle cx={s.gx} cy={50} r={6} className="ff-bot" />
      <circle cx={s.ballX} cy={s.attached ? 62 : 74} r={BALL_R} className={s.attached ? 'ff-beam lost' : 'ff-beam'} fill="none" />
      <text x={4} y={14} className="ff-read">{s.attached ? 'AttachedCollisionObject' : 'ball in the world'}</text>
      {s.collide && <text x={316} y={14} textAnchor="end" className="ff-lost">plan failed: self-collision</text>}
    </svg>
  )
}
