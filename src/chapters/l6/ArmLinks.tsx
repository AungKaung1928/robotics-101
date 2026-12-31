type Point = { x: number; y: number }

// Both lessons use the very same computed joint centres. Keep the collision and
// reach overlays in the parent so the drawing cannot change either model.
export default function ArmLinks({ base, elbow, tip }: { base: Point; elbow: Point; tip: Point }) {
  const points = [base, elbow, tip].map(p => `${p.x},${p.y}`).join(' ')
  return <g aria-hidden="true" pointerEvents="none">
    <polyline className="arm-shell" points={points} />
    <line x1={base.x} y1={base.y} x2={elbow.x} y2={elbow.y} className="arm-link" />
    <line x1={elbow.x} y1={elbow.y} x2={tip.x} y2={tip.y} className="arm-link" />
    <polyline className="arm-shine" points={points} />
    {[base, elbow].map((p,i) => <g key={i}>
      <circle cx={p.x} cy={p.y} r={6} className="arm-joint" />
      <circle cx={p.x} cy={p.y} r={2.6} fill="#4ffbca" />
    </g>)}
    <circle cx={tip.x} cy={tip.y} r={3.2} fill="#66ffcb" stroke="#132e52" strokeWidth="1.2" />
  </g>
}
