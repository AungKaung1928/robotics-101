import { useEffect, useState } from 'react'
import Mascot from '../../anim/Mascot'
import { reducedMotion, useClock } from '../../anim/useClock'
import { exReaction, lcReaction } from '../../scenarios/lcmood'
import { NARROW_H, boxAt, edgeLines, errEdge, tokenAt } from '../../scenarios/lctoken'
import '../../scenarios/lifecycle.css'
import { stringsFor, type Strings } from '../../i18n'
import { HORIZON, SLOW_AT, SLOW_MS, TRANSITIONS, late, onError, processes, raiseError, starts, step, ticks, worstDelay, type Exec, type State } from './lifecycle'
import { LIFECYCLE_STRINGS } from './lifecycle.strings'
import LazyRecap from '../../extras/anim/LazyRecap'
import { lifecycleRecap } from '../../extras/anim/lifecycleRecap'
import { nextChapterHref } from '../../extras/anim/nextChapter'
import '../l1/l1.css'
import '../l2/l2.css'
import Gloss from '../l1/Gloss'

const W = 640, H = 120, X0 = 20, PX = (W - 2 * X0) / (HORIZON + 100)
const STATES: State[] = ['unconfigured', 'inactive', 'active', 'finalized', 'errorprocessing']
const PHONE = '(max-width: 480px)'
const DESIGN = 'https://design.ros2.org/articles/node_lifecycle.html'
const EXEC = 'https://docs.ros.org/en/jazzy/Concepts/Intermediate/About-Executors.html'
const GROUPS = 'https://docs.ros.org/en/jazzy/How-To-Guides/Using-callback-groups.html'
const AUTOWARE = 'https://github.com/AungKaung1928/Autoware-Simulation-Demo/blob/main/src/main.cpp#L16'

/** 5.5: drive a lifecycle node through its transitions; then pick an executor and watch the control ticks. */
export default function LifecycleChapter({ t }: { t: Strings }) {
  const s = stringsFor(LIFECYCLE_STRINGS, t, 'l5b.lifecycle.LIFECYCLE_STRINGS')
  const [st, setSt] = useState<State>('unconfigured')
  const [msg, setMsg] = useState('')
  const [ex, setEx0] = useState<Exec>('single')
  const [tried, setTried] = useState<Exec[]>(['single']) // executors in the order tried, for the chapter recap
  const [cheer, setCheer] = useState(0), [oops, setOops] = useState(0)
  const [wob, setWob] = useState(0) // rejected transitions so far: a new key replays the wobble
  const [hops, setHops] = useState(0) // accepted transitions so far: a new key replays the hop
  const [narrow, setNarrow] = useState(() => typeof matchMedia === 'function' && matchMedia(PHONE).matches) // phone: boxes in a ring (lctoken NARROW_POS)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const m = matchMedia(PHONE), on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  const [from, setFrom] = useState<State | null>(null) // state before the last accepted transition: which error edge it took
  const apply = (n: State | null, label: string) => {
    const r = lcReaction(st, n)
    if (r === 'cheer') setCheer((c) => c + 1)
    if (r === 'oops' && n) setOops((c) => c + 1) // rejected (n null) already counts in wob
    if (n) { setFrom(st); setSt(n); setMsg(''); setHops((h) => h + 1) } else { setMsg(s.rejected(label, s.states[st])); setWob((w) => w + 1) }
  }
  const go = (tr: (typeof TRANSITIONS)[number]) => apply(step(st, tr), tr)
  const ss = starts(ex), nLate = late(ex), ok = nLate === 0
  // a playhead runs along the executor timeline (HORIZON ms in 4 s, slowed): each control tick appears when it starts, a late one's wait grows from its due time; reduced motion = the whole timeline
  const [calm] = useState(reducedMotion)
  const sec = useClock(!calm)
  const head = calm ? Infinity : ((sec % 5) / 4) * HORIZON
  const edge = errEdge(from, st), lines = edgeLines(narrow)
  const setEx = (k: Exec) => {
    const r = exReaction(nLate, late(k))
    if (r === 'cheer') setCheer((c) => c + 1); else if (r === 'oops') setOops((c) => c + 1)
    setEx0(k); setTried((l) => [...l, k])
  }
  return (
    <>
      <div className="figure">
        <svg className={`side graph${narrow ? ' lc-narrow' : ''}`} viewBox={`0 0 ${W} ${narrow ? NARROW_H : 170}`} role="img" aria-label={s.stateH}>
          {(['in', 'reset', 'final'] as const).map((k) => <line key={edge === k ? `${k}-${hops}` : k} className={edge === k ? 'lc-edge' : 'floor'} pathLength={edge === k ? 1 : undefined} {...lines[k]} />)}
          {STATES.map((name) => {
            const b = boxAt(name, narrow), on = name === st, ep = name === 'errorprocessing'
            return (
              <g key={on ? `${name}-${wob}` : name} className={`nd still ${on ? 'ok' : 'off'}${on && wob ? ' lc-wobble' : ''}`} data-state={name}>
                <rect x={b.x} y={b.y} width={b.w} height={44} strokeDasharray={ep ? '6 4' : undefined} />
                <text x={b.x + b.w / 2} y={b.y + 28} textAnchor="middle">{s.states[name]}</text>
              </g>
            )
          })}
          {!calm && [...new Set(TRANSITIONS.map((tr) => step(st, tr)).filter((n): n is State => !!n && n !== st))].map((n) => {
            // where the node may go from here: a faint token drifts to every state one legal transition reaches (the same step() the buttons use)
            const a = tokenAt(st, narrow), b = tokenAt(n, narrow), p = (sec % 2) / 2, e = p * p * (3 - 2 * p)
            return <circle key={`g-${n}`} className="lc-ghost" aria-hidden="true" r={6} cx={a.x + (b.x - a.x) * e} cy={a.y + (b.y - a.y) * e} opacity={0.5 * Math.sin(Math.PI * p)} />
          })}
          <g className="lc-token" data-at={st} aria-hidden="true" style={{ transform: `translate(${tokenAt(st, narrow).x}px, ${tokenAt(st, narrow).y}px)` }}><circle key={hops} className={hops ? 'lc-hop' : undefined} r={8} /></g>
        </svg>
        <svg className="side graph lc-fig" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.execH}>
          <rect className="qfull" x={X0 + SLOW_AT * PX} y={70} width={SLOW_MS * PX} height={24} rx={3} />
          <text className="legend" x={X0 + SLOW_AT * PX} y={112}>map save</text>
          {ticks().map((due, k) => (
            <g key={due}>
              <line className="floor" x1={X0 + due * PX} x2={X0 + due * PX} y1={14} y2={60} />
              {ss[k] > due && <line className="lc-late" pathLength={1} data-grow={calm ? undefined : ''} opacity={head > due ? 1 : 0} x1={X0 + due * PX} x2={X0 + Math.max(due * PX, Math.min(head, ss[k]) * PX - 5)} y1={29 + (k % 3) * 10} y2={29 + (k % 3) * 10} />}
              <rect opacity={head >= ss[k] ? 1 : 0} className={ss[k] > due ? 'qfull' : 'body'} x={X0 + ss[k] * PX - 5} y={24 + (ss[k] > due ? (k % 3) * 10 : 0)} width={10} height={10} rx={2} />
            </g>
          ))}
          {!calm && <line className="lc-head" x1={X0 + Math.min(head, HORIZON) * PX} x2={X0 + Math.min(head, HORIZON) * PX} y1={8} y2={100} />}
          <text className="legend" x={X0} y={H - 4}>0 ms</text>
          <text className="legend" x={X0 + HORIZON * PX} y={H - 4} textAnchor="middle">{HORIZON}</text>
        </svg>
        <p className="runs" data-k="caption">{s.caption(nLate)}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        <p className="note" data-k="everyday">{s.everyday}</p>
        <Mascot cheer={cheer} oops={wob + oops} size={56} label={s.anim.mascot} />
        <p className="group-h">{s.stateH}</p>
        <div className="stepper" role="group" aria-label={s.stateH}>
          {TRANSITIONS.map((tr) => <button key={tr} type="button" data-tr={tr} onClick={() => go(tr)}>{tr}</button>)}
          <button type="button" data-tr="error" onClick={() => apply(raiseError(st), s.anim.errBtn)}>{s.anim.errBtn}</button>
          <button type="button" data-tr="onerror-ok" onClick={() => apply(onError(st, true), s.errTr.ok)}>{s.errTr.ok}</button>
          <button type="button" data-tr="onerror-fail" onClick={() => apply(onError(st, false), s.errTr.fail)}>{s.errTr.fail}</button>
          <button type="button" onClick={() => { setSt('unconfigured'); setFrom(null); setMsg('') }}>{s.reset}</button>
        </div>
        <dl className="readout">
          <div><dt>{s.state}</dt><dd data-k="state">{s.states[st]}</dd></div>
          <div><dt>{s.processing}</dt><dd data-k="processing">{processes(st) ? s.yes : s.no}</dd></div>
        </dl>
        {msg && <p key={wob} className="verdict no lc-rej" data-k="rejected">{msg}</p>}
        <p>{s.lcNote}</p>
        <details className="note"><summary>{s.anim.more}</summary><p>{s.errNote}</p></details>
        <p className="group-h">{s.execH}</p>
        <div className="stepper" role="group" aria-label={s.execH}>
          {(['single', 'multi_default', 'multi_groups'] as Exec[]).map((k) => <button key={k} type="button" aria-pressed={ex === k} onClick={() => setEx(k)}>{s.execs[k]}</button>)}
        </div>
        <p><button type="button" className="break" onClick={() => setEx('multi_default')}>{s.breakIt}</button></p>
        <dl className="readout">
          <div><dt>{s.lateLbl}</dt><dd data-k="late">{nLate}</dd></div>
          <div><dt>{s.worst}</dt><dd data-k="worst">{worstDelay(ex)}</dd></div>
        </dl>
        <p className="runs">{s.timingNote}</p>
        <p><strong>{s.challenge}</strong></p>
        <p className={`verdict ${ok ? 'ok' : 'no'}`} data-k="challenge">{ok ? '✓ ' + s.solved : s.notYet} {s.execs[ex]}</p>
        {ok && <LazyRecap key={tried.length} t={t} nextHref={nextChapterHref('lifecycle')} {...lifecycleRecap(tried, late, (e) => s.execs[e], s.caption)} />}
        <p className="note">{s.trap}</p>
        <div className="real-project"><p>{s.real}</p></div>
        <p className="group-h">{s.words}</p>
        <Gloss items={s.glossary} />
        <p className="src">{t.source}: <a href={DESIGN}>design.ros2.org: Managed nodes</a> · <a href={EXEC}>Jazzy: Executors</a> · <a href={GROUPS}>Jazzy: Using callback groups</a> · <a href={AUTOWARE}>Autoware-Simulation-Demo src/main.cpp:16</a></p>
      </div>
    </>
  )
}
