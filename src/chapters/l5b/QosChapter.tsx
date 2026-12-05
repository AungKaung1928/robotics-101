import { useState } from 'react'
import LazyRecap from '../../extras/anim/LazyRecap'
import { nextChapterHref } from '../../extras/anim/nextChapter'
import { qosRecap, type QosTry } from '../../extras/anim/qosRecap'
import Player from '../../anim/Player'
import Mascot from '../../anim/Mascot'
import { qosReaction } from '../../scenarios/qosmood'
import { END, EVENTS, GAP, WIRE_Y, arrivedBy, flight, lostOnWire, sentBy } from '../../scenarios/qosflight'
import Slider from '../../components/Slider'
import { stringsFor, type Strings } from '../../i18n'
import { DEFAULT_DEPTH, DEFAULT_QOS, MAPS, N, challengeOk, connected, fates, lateJoinerGets, received, type Dur, type Qos, type Rel } from './qos'
import { QOS_STRINGS } from './qos.strings'
import '../../scenarios/qoslate.css'
import '../l1/l1.css'
import '../l2/l2.css'
import Gloss from '../l1/Gloss'

const W = 640, H = 150, X0 = 30, STEP = (W - 2 * X0) / (N - 1)
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const DOCS = 'https://docs.ros.org/en/jazzy/Concepts/Intermediate/About-Quality-of-Service-Settings.html'

/** 5.4: pick QoS on both ends; the top row is what the scanner sends, the bottom row what the subscriber gets. */
export default function QosChapter({ t }: { t: Strings }) {
  const s = stringsFor(QOS_STRINGS, t, 'l5b.qos.QOS_STRINGS')
  const [pub, setPub0] = useState<Qos>(DEFAULT_QOS)
  const [sub, setSub0] = useState<Qos>(DEFAULT_QOS)
  const [tS, setTS] = useState(() => (still() ? END : 0))
  const now = Math.min(tS, END)
  // a changed setting shows its end frame at once; Play replays the scans under it
  const [depth, setDepth0] = useState(DEFAULT_DEPTH)
  const [cheer, setCheer] = useState(0), [oops, setOops] = useState(0)
  const [log, setLog] = useState<QosTry[]>([]) // every setting tried, for the chapter recap
  const view = (p: Qos, q: Qos, d: number) => ({ ok: challengeOk(p, q, d), linked: connected(p, q) })
  const react = (p: Qos, q: Qos, d: number) => {
    const r = qosReaction(view(pub, sub, depth), view(p, q, d))
    setLog((l) => [...l, { label: `${s.dur[p.dur]} → ${s.dur[q.dur]} · ${s.depth} ${d}`, ok: challengeOk(p, q, d) }])
    if (r === 'cheer') setCheer((n) => n + 1); else if (r === 'oops') setOops((n) => n + 1)
  }
  const setPub = (q: Qos) => { react(q, sub, depth); setPub0(q); setTS(END) }
  const setSub = (q: Qos) => { react(pub, q, depth); setSub0(q); setTS(END) }
  const setDepth = (d: number) => { react(pub, sub, d); setDepth0(d) }
  const lateNow = lateJoinerGets(pub, sub, depth)
  const fs = fates(pub, sub), got = received(pub, sub), ok = challengeOk(pub, sub, depth)
  const side = (q: Qos, set: (q: Qos) => void, label: string, k: string) => (
    <div className="stepper-block" data-k={k}>
      <p className="group-h">{label}</p>
      <div className="stepper" role="group" aria-label={`${label} reliability`}>
        {(['reliable', 'best_effort'] as Rel[]).map((r) => <button key={r} type="button" aria-pressed={q.rel === r} onClick={() => set({ ...q, rel: r })}>{s.rel[r]}</button>)}
      </div>
      <div className="stepper" role="group" aria-label={`${label} durability`}>
        {(['volatile', 'transient_local'] as Dur[]).map((d) => <button key={d} type="button" aria-pressed={q.dur === d} onClick={() => set({ ...q, dur: d })}>{s.dur[d]}</button>)}
      </div>
    </div>
  )
  return (
    <>
      <div className="figure">
        <svg className="side graph qos-fig" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.title}>
          <text className="legend" x={X0 - 10} y={22}>pub</text>
          <text className="legend" x={X0 - 10} y={H - 12}>sub</text>
          {fs.map((f, k) => {
            const x = X0 + k * STEP, fl = flight(k, f, now), sent = now >= k * GAP
            const done = fl.phase === 'arrived', gone = fl.phase === 'gone' || (f === 'none' && fl.o === 0)
            return (
              <g key={k} data-phase={fl.phase}>
                <circle className="dot" cx={x} cy={45} r={7} opacity={sent ? 1 : 0.25} />
                {done && f === 'ok' && <circle className="dot qos-land" cx={x} cy={110} r={7} />}
                {done && f === 'resent' && <circle className="dot cmd qos-land" cx={x} cy={110} r={7} />}
                {gone && <circle cx={x} cy={110} r={7} fill="none" stroke="var(--rule)" strokeWidth={2} />}
                {lostOnWire(k, f, now) && <path className="qos-x" d={`M${x - 4} ${45 + WIRE_Y * 65 - 4}l8 8m0 -8l-8 8`} />}
                {done && f === 'resent' && <circle cx={x} cy={110} r={10} fill="none" stroke="var(--robot)" strokeWidth={2} />}
                {!done && fl.o > 0 && fl.phase !== 'queued' && (
                  <circle className={fl.phase === 'resend' ? 'dot cmd' : 'dot'} cx={x} cy={45 + fl.y * 65} r={fl.phase === 'drop' || fl.phase === 'blocked' ? 7 + 5 * (1 - fl.o) : 5} opacity={fl.o} />
                )}
              </g>
            )
          })}
        </svg>
        {/* the late joiner: after the last scan RViz starts and gets the kept maps (model lateJoinerGets), shown once the run is over; older kept maps are dimmed: only the newest one is the map to use */}
        <svg className="side graph qos-fig" viewBox={`0 0 ${W} 44`} aria-hidden="true" data-k="late-row" data-got={now >= END ? lateNow : -1}>
          <text className="legend" x={X0 - 10} y={28}>RViz</text>
          {[...Array(MAPS).keys()].map((i) => {
            const x = X0 + 60 + i * 36, kept = now >= END && i >= MAPS - lateNow // keep last N = the newest N maps
            return <rect key={i} x={x} y={10} width={24} height={24} rx={5} className={kept ? 'dot qos-map-in' : undefined} style={kept ? { animationDelay: `${(i - (MAPS - lateNow)) * 0.12}s` } : undefined} fill={kept ? undefined : 'none'} stroke="var(--rule)" strokeWidth={2} strokeDasharray={kept ? undefined : '4 3'} opacity={kept && i < MAPS - 1 ? 0.4 : undefined} data-kept={kept} />
          })}
        </svg>
        <Player t={now} setT={setTS} end={END} events={EVENTS} labels={s.anim.steps} speed={1} autoplay={!still()} s={t}
          caption={<span data-k="anim-caption">{s.anim.caption(arrivedBy(fs, now), sentBy(now))}</span>} />
        <p className={`runs qos-result${now >= END ? ' done' : ''}`} data-k="caption">{s.caption(got)}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <p className="note" data-k="everyday">{s.everyday}</p>
        {side(pub, setPub, s.pub, 'pub')}
        {side(sub, setSub, s.sub, 'sub')}
        <Slider hint={t.drag} label={s.depth} value={depth} min={1} max={10} step={1} mark={DEFAULT_DEPTH} fmt={(x) => String(x)} onChange={setDepth} />
        <p><button type="button" className="break" onClick={() => { setPub({ ...pub, rel: 'best_effort' }); setSub({ ...sub, rel: 'reliable' }) }}>{s.breakIt}</button></p>
        <dl className="readout">
          <div><dt>{s.link}</dt><dd key={connected(pub, sub) ? 'on' : 'off'} className={connected(pub, sub) ? undefined : 'qos-off'} data-k="link">{connected(pub, sub) ? s.yes : s.no}</dd></div>
          <div><dt>{s.got}</dt><dd data-k="got">{got}/{N}</dd></div>
          <div><dt>{s.late}</dt><dd data-k="late">{lateJoinerGets(pub, sub, depth)}/{MAPS}</dd></div>
        </dl>
        <p className="runs">{s.resentNote}</p>
        <p><strong>{s.challenge}</strong></p>
        <Mascot cheer={cheer} oops={oops} size={56} label={s.anim.mascot} />
        <p key={ok ? 'ok' : 'no'} className={`verdict qos-done ${ok ? 'ok' : 'no'}`} data-k="challenge">{ok ? '✓ ' + s.solved : s.notYet} {s.dur[pub.dur]} → {s.dur[sub.dur]} · {s.depth} {depth}</p>
        {ok && log.length > 0 && <LazyRecap key={log.length} t={t} nextHref={nextChapterHref('qos')} {...qosRecap(log, s.solved, s.notYet)} />}
        <p className="note">{s.trap}</p>
        <p className="group-h">{s.words}</p>
        <Gloss items={s.glossary} />
        <p className="src">{t.source}: <a href={DOCS}>Jazzy: Quality of Service settings</a> (compatibility tables, defaults, QoS events) · <a href="https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Topics/Understanding-ROS2-Topics.html">Jazzy: ros2 topic info --verbose</a> · <a href="https://github.com/ros2/rclcpp/blob/jazzy/rclcpp/src/rclcpp/publisher_base.cpp#L339-L341">rclcpp publisher_base.cpp:339 (incompatible QoS warning)</a> · <a href="https://github.com/ros-navigation/navigation2/blob/jazzy/nav2_map_server/src/map_server/map_server.cpp#L116-L118">Nav2 map_server.cpp:118 (transient local)</a> · <a href="https://github.com/AungKaung1928/photon-to-torque">{s.depthLink}</a></p>
      </div>
    </>
  )
}
