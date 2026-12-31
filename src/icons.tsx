import { memo, useId } from 'react'
import type { ChapterId } from './lib/route'

// The miniature scenes use the same finishes as the guide. IDs are local to the SVG,
// including when a chapter embeds several icons in the same figure.
export function Finishes({ id }: { id: string }) {
  return <defs>
    <linearGradient id={id + '-shell'} x2="94%" y2="28%">
      <stop stopColor="#ffffff" /><stop offset=".52" stopColor="#d9edff" /><stop offset="1" stopColor="#83a6de" />
    </linearGradient>
    <linearGradient id={id + '-blue'} x2="75%" y2="90%">
      <stop stopColor="#68dfff" /><stop offset=".5" stopColor="#337eff" /><stop offset="1" stopColor="#1643af" />
    </linearGradient>
    <linearGradient id={id + '-visor'} x2="55%" y2="100%">
      <stop stopColor="#355779" /><stop offset="1" stopColor="#081a35" />
    </linearGradient>
  </defs>
}

export const ICON_NAMES = [
  'robot', 'lidar', 'goal', 'map', 'costmap', 'frame', 'clock', 'warning', 'launch',
  'arm', 'code', 'nodes', 'settings', 'message', 'chip', 'wheel', 'path',
] as const
export type IconName = typeof ICON_NAMES[number]

const mint = '#54f5c5', ink = '#122d54'
function Miniature({ name, id }: { name: IconName; id: string }) {
  const shell = `url(#${id}-shell)`, blue = `url(#${id}-blue)`, visor = `url(#${id}-visor)`
  const base = <>
    <path d="M4 36 32 23 60 36v9L32 59 4 45Z" fill={blue} />
    <path d="M4 36 32 23 60 36 32 50Z" fill={shell} />
  </>
  const sensor = <>
    <path d="M18 11v9c0 8 28 8 28 0v-9" fill={visor} />
    <ellipse cx="32" cy="11" rx="14" ry="6" fill={blue} />
    <path d="M25 19l8 1" stroke={mint} strokeWidth="3" />
  </>
  switch (name) {
    case 'robot': return <>
      <path d="M9 35v11c0 13 46 13 46 0V35" fill={shell} />
      <ellipse cx="32" cy="37" rx="21" ry="8" fill={blue} />
      {[11, 53].map(x => <ellipse key={x} cx={x} cy="48" rx="6" ry="9" fill={visor} />)}
      <rect x="6" y="16" width="52" height="26" rx="11" fill={shell} />
      {sensor}
      <rect x="12" y="24" width="40" height="16" rx="8" fill={visor} />
      <path d="M23 30v4m18-4v4M30 34q2 3 4 0" stroke={mint} strokeWidth="3.4" />
    </>
    case 'lidar': return <>
      <path d="M6 36v9c0 16 52 16 52 0v-9" fill={visor} />
      <ellipse cx="32" cy="36" rx="26" ry="12" fill={shell} />
      <g transform="translate(-8 12) scale(1.25)">{sensor}</g>
      <path d="M32 26 10 5 56 12Z" fill={mint} />
      <path d="M32 26 34 9" />
      {[10,34,56].map((x,i) => <circle key={x} cx={x} cy={5+i*3.5} r="2.5" fill={mint} />)}
    </>
    case 'goal': return <>
      {base}
      <path d="m13 36 12 -5 5 9 12-5" stroke="#007958" strokeWidth="4" />
      <path d="M39 38Q22 23 24 15C26-2 54 0 54 16Q54 25 39 38Z" fill={blue} />
      <circle cx="39" cy="16" r="7" fill={mint} />
    </>
    case 'map': return <>{base}<path d="m10 32 14-17 9 10 10-15 10 19-21 10Z" fill={blue} /><path d="m24 15 2 16 7-6 6 10 4-25" fill={mint} /></>
    case 'costmap': return <>{base}<ellipse cx="32" cy="32" rx="22" ry="11" fill={mint} /><ellipse cx="32" cy="30" rx="15" ry="8" fill="#ffb55c" /><path d="M24 12v14c0 6 16 6 16 0V12" fill={blue} /><ellipse cx="32" cy="12" rx="8" ry="4" fill={shell} /></>
    case 'frame': return <>{base}<path d="M30 34V7m-6 7 6-7 6 7M30 34 6 22l8-1M30 34l25-13-2 8" stroke={blue} strokeWidth="6" /><circle cx="30" cy="34" r="6" fill={mint} /></>
    case 'warning': return <><path d="M29 8h8l24 40-6 7H8l-4-6Z" fill={blue} /><path d="M30 8 55 49H4Z" fill="#ffbc64" /><path d="M30 23v10m0 8v.3" strokeWidth="5" /></>
    case 'wheel':
    case 'clock': return <>
      <rect x="6" y="7" width="52" height="50" rx="24" fill={blue} />
      <circle cx="29" cy="32" r="23" fill={name==='wheel'?visor:shell} />
      {name==='clock' ? <path d="M29 18v14l10 7" strokeWidth="5" /> :
        <><circle cx="29" cy="32" r="15" fill={shell} /><path d="M29 32V18m0 14-12 7m12-7 12 7" strokeWidth="4" /></>}
      <circle cx="29" cy="32" r="5" fill={mint} />
    </>
    case 'arm': return <>{base}<path d="M26 36 14 17 39 11 49 24" stroke={ink} strokeWidth="13" /><path d="M26 36 14 17 39 11 49 24" stroke={blue} strokeWidth="9" /><circle cx="14" cy="17" r="7" fill={mint} /><path d="m40 30 3-7 11-3 5 6" strokeWidth="4" /></>
    case 'nodes': return <>{base}
      <path d="M15 36 32 12 49 36Z" strokeWidth="5" />
      {[[15,36],[32,12],[49,36]].map(([cx,cy],i) => <circle key={cx} cx={cx} cy={cy} r="9" fill={i === 1 ? mint : blue} />)}
    </>
    case 'path': return <>
      <rect x="5" y="10" width="54" height="46" rx="10" fill={blue} />
      <rect x="5" y="6" width="54" height="44" rx="10" fill={shell} />
      <path d="M16 38h20a5 5 0 0 0 0-10h-9a5 5 0 0 1 0-10h20" strokeWidth="5" />
      <circle cx="16" cy="38" r="6" fill={mint} />
      <path d="m43 11 9 7-9 7Z" fill={ink} />
    </>
    case 'message': return <><rect x="10" y="10" width="49" height="38" rx="6" fill={blue} /><rect x="5" y="16" width="49" height="38" rx="6" fill={shell} /><path d="M7 20 30 39 53 20" fill={mint} /></>
    case 'settings': return <><rect x="9" y="6" width="48" height="50" rx="8" fill={blue} /><rect x="6" y="9" width="47" height="49" rx="8" fill={shell} />{[21,33,45].map((y,i)=><g key={y}><path d={`M14 ${y}h31`} strokeWidth="3" /><circle cx={i===1?37:23} cy={y} r="5" fill={mint} /></g>)}</>
    case 'chip': return <><path d="M20 4v56M32 4v56M44 4v56M4 20h56M4 32h56M4 44h56" strokeWidth="4" /><rect x="11" y="11" width="42" height="42" rx="7" fill={blue} /><rect x="20" y="20" width="24" height="24" rx="5" fill={mint} /></>
    case 'code':
    case 'launch': return <>
      <rect x="9" y="7" width="51" height="46" rx="8" fill={blue} />
      <rect x="4" y="12" width="51" height="44" rx="8" fill={visor} />
      {name==='code' ? <path d="m15 25 9 9-9 9m15 0h13" stroke={mint} strokeWidth="5" /> : <path d="M23 21v26l20-13Z" fill={mint} />}
    </>
  }
}

export const Icon = memo(function Icon({ name, title, size = 20 }: { name: IconName; title?: string; size?: number }) {
  const id = useId()
  return <svg className="icon" width={size} height={size} viewBox="0 0 64 64"
    fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
    role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
    {title && <title>{title}</title>}
    <Finishes id={id} />
    <Miniature name={name} id={id} />
  </svg>
})

export const CHAPTER_ICON = {
  bringup: 'launch', tf: 'frame', scan: 'lidar', detect: 'warning', grid: 'map', costmap: 'costmap', goal: 'goal',
} as const satisfies Record<ChapterId, IconName>
