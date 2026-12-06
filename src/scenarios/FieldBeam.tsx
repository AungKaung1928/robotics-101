import { reducedMotion, useClock } from '../anim/useClock'
import { D0, beamScene, paramsScene } from './fieldbeam'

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
