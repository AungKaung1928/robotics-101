// Decorative layer for both part pickers. The paths lie inside meet.ts's hit
// regions, which remain the only focusable/clickable shapes.
export default function BurgerDetails() {
  return <g className="burger-details" aria-hidden="true" pointerEvents="none">
    <path d="M114 90h72v22c0 15-72 15-72 0Z" fill="url(#body-visor)" />
    <ellipse cx="150" cy="88" rx="36" ry="8" fill="url(#body-blue)" stroke="#193458" strokeWidth="2" />
    <ellipse cx="150" cy="87" rx="18" ry="4" fill="#1a428c" />
    <path className="burger-lens" d="M143 108h14" stroke="#62ffcb" strokeWidth="6" strokeLinecap="round" />
    <path d="M74 164q76 14 152 0v9H74Z" fill="#6292da" />
    <rect x="91" y="138" width="118" height="34" rx="16" fill="url(#body-visor)" stroke="#f2faff" strokeWidth="2" />
    <g className="burger-eyes" fill="#5affd0">
      {[127,173].map(x => <rect key={x} x={x-5} y="146" width="10" height="17" rx="5" />)}
    </g>
    <path d="M144 158q6 7 12 0" fill="none" stroke="#6bffdc" strokeWidth="3" strokeLinecap="round" />
    <path d="M108 161h6m72 0h6" stroke="#ffac81" strokeWidth="3" strokeLinecap="round" />
    <rect x="110" y="192" width="80" height="22" rx="5" fill="#102748" />
    {[0,1,2,3,4].map(i => <rect key={i} x={115+15*i} y="196" width="10" height="14" rx="2" fill="#64efce" />)}
    {[78,222].map(cx => <g key={cx}>
      <circle cx={cx} cy="256" r="21" stroke="#779ac8" strokeWidth="5" strokeDasharray="4 4.24" fill="#112441" />
      <circle cx={cx} cy="256" r="14" fill="url(#body-blue)" stroke="#cbebff" strokeWidth="2" />
      <circle cx={cx} cy="256" r="6" fill="#112441" />
    </g>)}
  </g>
}
