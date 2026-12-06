/** The planned path, drawn so it stands out from every cell colour: white halo under a 6 px orange line.
 * key = the points, so each re-route remounts and draws itself start -> goal (CSS; still under reduced motion). */
export function RouteLine({ pts }: { pts: string }) {
  return (
    <g className="plan" key={pts}>
      <polyline className="plan-halo" points={pts} />
      <polyline className="plan-line" points={pts} pathLength={1} />
    </g>
  )
}

/** Filled start (A) and goal (B) markers. */
export function Ends({ a, b }: { a: [number, number]; b: [number, number] }) {
  return (
    <>
      {([[a, 'A', 'start'], [b, 'B', 'goal']] as const).map(([[x, y], l, c]) => (
        <g key={l} className={`end ${c}`}>
          <circle cx={x} cy={y} r={10} />
          <text x={x} y={y + 4} textAnchor="middle">{l}</text>
        </g>
      ))}
    </>
  )
}
