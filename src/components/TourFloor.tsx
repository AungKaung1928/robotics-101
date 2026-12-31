import { OBSTACLES, WALLS, type Shape } from '../content/world'

// An axonometric view of the home tour only. In lessons the map stays orthographic
// so the pointer and range measurements stay in the original 10 m square.
const X = .52, Y = .318
export const floorProjection = `matrix(${X} ${Y} ${X} ${-Y} 0 0)`
export const floorPoint = (x: number, y: number) => ({ x: X * (x + y), y: Y * (x - y) })

function Block({ shape }: { shape: Shape }) {
  const { x, y } = floorPoint(shape.x, shape.y)
  const rise = .46 // illustrative height, footprint comes from the course world
  if (shape.kind === 'disc') {
    const rx = shape.r * X * Math.SQRT2, ry = shape.r * Y * Math.SQRT2
    return <g transform={`translate(${x} ${y})`} className="tour-block">
      <path fill="url(#tour-drum)" d={`M${-rx} 0a${rx} ${ry} 0 0 0 ${2*rx} 0v${-rise}h${-2*rx}Z`} />
      <ellipse cx="0" cy={-rise} rx={rx} ry={ry} />
    </g>
  }
  const ca = Math.cos(shape.yaw), sa = Math.sin(shape.yaw)
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) => {
    const u = shape.w*a/2, v = shape.h*b/2
    return floorPoint(shape.x + ca*u - sa*v, shape.y + sa*u + ca*v)
  })
  return <g className="tour-block">
    {corners.map((p,i) => {
      const q = corners[(i+1)%4]
      if (p.x > q.x) return null
      return <path key={i} fill={p.y < q.y ? '#b7cff5' : '#799cd4'}
        d={`M${p.x} ${p.y} L${q.x} ${q.y}v${-rise}L${p.x} ${p.y-rise}Z`} />
    })}
    <polygon points={corners.map(p => `${p.x},${p.y-rise}`).join(' ')} />
  </g>
}

export default function TourFloor({ path }: { path: string }) {
  return <g aria-hidden="true">
    <defs>
      <linearGradient id="tour-drum"><stop stopColor="#7b9fdb" /><stop offset=".4" stopColor="#e2efff" /><stop offset="1" stopColor="#7296d3" /></linearGradient>
      <pattern id="tour-grid" width=".5" height=".5" patternUnits="userSpaceOnUse">
        <path d="M.5 0H0V.5" stroke="var(--grid)" strokeWidth=".024" fill="none" />
      </pattern>
    </defs>
    <path d="M-5.3 0 0 3.24v.26l-5.3-3.24Z" fill="#9fbae6" />
    <path d="M5.3 0 0 3.24v.26L5.3 .26Z" fill="#567dbb" />
    <g transform={floorProjection}>
      <rect x="-5" y="-5" width="10" height="10" fill="var(--surface)" />
      <rect x="-5" y="-5" width="10" height="10" fill="url(#tour-grid)" />
      {WALLS.map(s => <rect key={s.name} x={-s.w/2} y={-s.h/2} width={s.w} height={s.h}
        transform={`translate(${s.x} ${s.y}) rotate(${s.yaw*180/Math.PI})`} fill="var(--rim)" />)}
      <path className="patrol" d={path} />
    </g>
    {OBSTACLES.map(shape => <Block key={shape.name} shape={shape} />)}
  </g>
}
