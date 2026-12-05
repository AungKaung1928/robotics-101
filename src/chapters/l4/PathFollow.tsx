import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { chooseView } from '../l0/findit3d'
import { stringsFor, type Strings } from '../../i18n'
import { planPath, type Cell } from './pathplan'
import { pathDuration, poseAt } from './pathfollow'
import { PATHFOLLOW_STRINGS } from './pathfollow.strings'

export const ROOM = { w: 8, h: 6, cell: 0.5, speed: 0.2 }
export const BOX: Cell[] = [{ x: 3, y: 1 }, { x: 4, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 3 }, { x: 4, y: 3 }]
export const START: Cell = { x: 1, y: 2 }
export const GOAL: Cell = { x: 6, y: 2 }
const blocked = (c: Cell) => BOX.some((b) => b.x === c.x && b.y === c.y)
// three.js lives only in the lazy chunk; the flat SVG is the Suspense fallback and the failure view.
const PathFollow3D = lazy(() => import('./PathFollow3D'))
class Guard extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.bad ? null : this.props.children }
}
const hasWebGL = () => chooseView(() => {
  const gl = document.createElement('canvas').getContext('webgl2') ?? document.createElement('canvas').getContext('webgl')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return gl
})
const U = 30 // px per cell
const fill = (s: string, n: number) => s.replace('{n}', String(n))

/** Flat top-down view of the path-following lesson; the 3D view reuses the same path and pose. */
export default function PathFollow({ t }: { t: Strings }) {
  const s = stringsFor(PATHFOLLOW_STRINGS, t, 'l4.pathfollow.PATHFOLLOW_STRINGS')
  const path = useMemo(() => planPath({ w: ROOM.w, h: ROOM.h, blocked }, START, GOAL)!, [])
  const total = pathDuration(path, ROOM.speed, ROOM.cell)
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [tSec, setT] = useState(reduced ? total : 0)
  const [playing, setPlaying] = useState(false)
  const [view3d, setView3d] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!playing) return
    let id = 0, last = performance.now()
    const tick = (now: number) => {
      setT((v) => { const n = Math.min(v + (now - last) / 1000, total); if (n >= total) setPlaying(false); return n })
      last = now
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, total])
  const p = poseAt(path, tSec, ROOM.speed, ROOM.cell)
  const seg = ROOM.cell / ROOM.speed
  const px = (m: number) => (m / ROOM.cell) * U
  const deg = Math.round((p.yaw * 180) / Math.PI)
  return (
    <section className="pathfollow" aria-labelledby="pathfollow-h">
      <p className="group-h" id="pathfollow-h">{s.head}</p>
      <p>{s.intro}</p>
      {view3d && !failed && <Guard onFail={() => setFailed(true)}><Suspense fallback={null}><PathFollow3D w={ROOM.w} h={ROOM.h} cell={ROOM.cell} box={BOX} path={path} goal={GOAL} pose={p} onFail={() => setFailed(true)} /></Suspense></Guard>}
      <div className="figure" hidden={view3d && !failed}>
        {/* y grows up in the map (REP 103), so the SVG is flipped vertically. */}
        <svg viewBox={`0 0 ${ROOM.w * U} ${ROOM.h * U}`} role="img" aria-label={s.fig} style={{ maxWidth: '100%' }}>
          <g transform={`translate(0 ${ROOM.h * U}) scale(1 -1)`}>
            <rect className="arena" width={ROOM.w * U} height={ROOM.h * U} rx={6} />
            {BOX.map((b) => <rect key={`${b.x},${b.y}`} className="box" x={b.x * U} y={b.y * U} width={U} height={U} />)}
            <polyline className="route" fill="none" points={path.map((c) => `${(c.x + 0.5) * U},${(c.y + 0.5) * U}`).join(' ')} />
            <circle className="goal" cx={(GOAL.x + 0.5) * U} cy={(GOAL.y + 0.5) * U} r={6} />
            <g transform={`translate(${px(p.x)} ${px(p.y)}) rotate(${deg})`}>
              <circle className="robot" r={10} />
              <path className="heading" d="M0,0L12,0" />
            </g>
          </g>
        </svg>
      </div>
      <div className="stepper" role="group" aria-label={s.head}>
        <button type="button" data-k="pathfollow-play" onClick={() => { if (tSec >= total) setT(0); setPlaying(!playing) }}>{playing ? s.pause : s.play}</button>
        <button type="button" data-k="pathfollow-step" onClick={() => { setPlaying(false); setT(Math.min((Math.floor(tSec / seg + 1e-9) + 1) * seg, total)) }}>{s.step}</button>
        <button type="button" onClick={() => { setPlaying(false); setT(0) }}>{s.reset}</button>
        <button type="button" data-k="pathfollow-3d-toggle" aria-pressed={view3d && !failed} aria-disabled={failed} onClick={() => { if (failed) return; if (!view3d && hasWebGL() !== '3d') setFailed(true); setView3d(!view3d) }}>{view3d && !failed ? s.view2d : s.view3d}</button>
      </div>
      {failed && <p className="note" data-k="pathfollow-no3d">{s.no3d}</p>}
      <p data-k="pathfollow-readout">
        {s.goal}: ({((GOAL.x + 0.5) * ROOM.cell).toFixed(2)}, {((GOAL.y + 0.5) * ROOM.cell).toFixed(2)}) · {s.path}: {fill(s.cells, path.length)} · {s.pose}: x {p.x.toFixed(2)} m, y {p.y.toFixed(2)} m, yaw {deg}°
      </p>
    </section>
  )
}
