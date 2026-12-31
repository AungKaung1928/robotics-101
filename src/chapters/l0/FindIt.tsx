import BurgerDetails from './BurgerDetails'
import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import '../../anim/findit-motion.css'
import { findChapter } from '../../content/path'
import { stringsFor, titleOf, type Strings } from '../../i18n'
import { PARTS, QUESTIONS, part, score, solved, type Event, type PartId } from './findit'
import { FINDIT_STRINGS } from './findit.strings'
import LazyRecap from '../../extras/anim/LazyRecap'
import { finditRecap } from '../../extras/anim/finditRecap'
import { nextChapterHref } from '../../extras/anim/nextChapter'
import { chooseView, SCAN_HEIGHT } from './findit3d'
import { FIG, FRAME, PARTS as MEET_PARTS } from './meet'

// Hit areas = the meet figure's own shapes (meet.ts), so the two drawings cannot drift apart.
const rectsOf = (id: 'sensor' | 'wheels') => MEET_PARTS.find((p) => p.id === id)!.rects
const SHAPES: Record<PartId, [number, number, number, number][]> = { lidar: rectsOf('sensor'), chassis: [FRAME], wheels: rectsOf('wheels') }
const fill = (s: string, v: Record<string, string | number | null>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))

// three.js lives only in this lazy chunk; the SVG figure is the Suspense fallback and the failure view.
const FindIt3D = lazy(() => import('./FindIt3D'))
class Guard extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.bad ? null : this.props.children }
}
const hasWebGL = () => chooseView(() => {
  const gl = document.createElement('canvas').getContext('webgl2') ?? document.createElement('canvas').getContext('webgl')
  gl?.getExtension('WEBGL_lose_context')?.loseContext() // release the probe now; browsers cap live contexts (~16)
  return gl
})

/** Pick the part on the figure or in the list; the model decides credit and what is revealed. */
export default function FindIt({ t }: { t: Strings }) {
  const s = stringsFor(FINDIT_STRINGS, t, 'l0.findit.FINDIT_STRINGS')
  const [i, setI] = useState(0)
  const [log, setLog] = useState<Record<string, Event[]>>({})
  const q = QUESTIONS[i]
  const ev = log[q.id] ?? []
  const done = solved(q, ev)
  const last = ev.at(-1)
  const add = (e: Event) => { if (!done) setLog({ ...log, [q.id]: [...ev, e] }) }
  const pick = (id: PartId) => add({ kind: 'pick', part: id })
  const ans = part(q.answer)
  const ch = findChapter(q.chapter)
  const [view3d, setView3d] = useState(false)
  const [failed, setFailed] = useState(false)
  const fail = () => setFailed(true)
  const mark = (id: PartId) => (last?.kind === 'pick' && last.part === id ? (id === q.answer ? 'right' : 'wrong') : undefined)
  const order: PartId[] = ['chassis', 'wheels', 'lidar'] // chassis drawn first so the sensor and wheels stay clickable on top
  const flat = (
  <svg className="meet findit-fig" viewBox={`0 0 ${FIG.w} ${FIG.h}`} aria-hidden="true">
    {order.map((id) => (
      <g key={id} className={`findit-part is-${id}${last?.kind === 'pick' && last.part === id ? (id === q.answer ? ' is-right' : ' is-wrong') : ''}`} onClick={() => pick(id)}>
        {SHAPES[id].map(([x, y, w, h], k) => id === 'wheels'
          ? <circle key={k} cx={x + w / 2} cy={y + h / 2} r={w / 2 - 2} />
          : <rect key={k} x={x} y={y} width={w} height={h} rx="8" />)}
      </g>
    ))}
    <BurgerDetails />
  </svg>
  )
  return (
    <section className="findit fi-motion" aria-labelledby="findit-h">
      <p className="group-h" id="findit-h">{s.head} ({i + 1}/{QUESTIONS.length})</p>
      <p><strong>{s.q[q.id as keyof typeof s.q]}</strong></p>
      {view3d && !failed
        ? <Guard onFail={fail}><Suspense fallback={flat}><FindIt3D mark={mark} showScan={done && q.answer === 'lidar'} onPick={pick} onFail={fail} /></Suspense></Guard>
        : flat}
      <p>
        <button type="button" className="pick" data-k="findit-3d-toggle" aria-pressed={view3d && !failed} aria-disabled={failed} onClick={() => { if (failed) return; if (!view3d && !hasWebGL()) setFailed(true); setView3d(!view3d) }}>{view3d && !failed ? s.view2d : s.view3d}</button>
      </p>
      {failed && <p className="note" data-k="findit-no3d">{s.no3d}</p>}
      <p className="findit-list" role="group" aria-label={s.list}>
        {PARTS.map((p) => (
          <button type="button" key={p.id} className="pick" aria-disabled={done} aria-pressed={last?.kind === 'pick' && last.part === p.id} onClick={() => pick(p.id)}>{s.parts[p.id]}</button>
        ))}
      </p>
      <div aria-live="polite">
        {ev.some((e) => e.kind === 'hint') && !done && <p className="note">{s.hints[q.id as keyof typeof s.hints]}</p>}
        {last?.kind === 'pick' && !done && <p className="verdict no" data-k="findit">{s.tryAgain}</p>}
        {done && <p className="verdict ok" data-k="findit">✓ {s.right} <span className="findit-later">{s.later}</span> {fill(s.why[q.id as keyof typeof s.why], { topic: ans.topic, frame: ans.frame })}</p>}
        {done && q.answer === 'lidar' && view3d && !failed && <p data-k="findit-scan">{fill(s.scanPlane, { h: SCAN_HEIGHT.toFixed(3) })}</p>}
        {done && ch && <p data-k="findit-more">{s.more} <a href={ch.href}>{ch.num} {titleOf(ch.meta, t)}</a></p>}
      </div>
      <p>
        {!done && <button type="button" className="pick" onClick={() => add({ kind: 'hint' })}>{s.hint}</button>}
        {/* one element for skip and next, so keyboard focus survives the switch */}
        <button type="button" className="pick" onClick={() => { if (!done) add({ kind: 'skip' }); setI((i + 1) % QUESTIONS.length) }}>{done ? s.next : s.skip}</button>
      </p>
      <p className="note" data-k="findit-score">{fill(s.score, { n: score(log), max: QUESTIONS.length })}</p>
      {QUESTIONS.every((x) => solved(x, log[x.id] ?? [])) && <LazyRecap t={t} nextHref={nextChapterHref('meet')} {...finditRecap(log, (id) => s.q[id as keyof typeof s.q], (p) => s.parts[p])} />}
    </section>
  )
}
