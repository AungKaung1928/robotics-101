// The outer circle is the actual footprint. Keep the sensor, heading, drag targets
// and error overlays separate, in the owning chapter's coordinate frame.
export default function MapRobot({ x, y, r, yaw = 0 }: { x: number; y: number; r: number; yaw?: number }) {
  return <g pointerEvents="none" aria-hidden="true">
    <circle className="robot" cx={x} cy={y} r={r} />
    <g transform={`translate(${x} ${y}) rotate(${yaw * 180 / Math.PI}) scale(${r})`}>
      <circle r=".78" fill="url(#body-shell)" stroke="#19345b" strokeWidth=".075" />
      {[-1,1].map(side => <rect key={side} x="-.42" y={side * .72 - .105} width=".84" height=".21" rx=".07" fill="#142947" />)}
      <circle r=".5" fill="url(#body-blue)" />
      <circle r=".33" fill="#102846" />
      <path d="M.03-.18 .24 0 .03.18Z" fill="#62ffd3" />
    </g>
  </g>
}
