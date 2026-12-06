import { useMemo, useState, type KeyboardEvent } from 'react'
import { stringsFor, type Strings } from '../../i18n'
import { reducedMotion, useClock } from '../../anim/useClock'
import { tick, type BtNode, type Status } from './bt'
import { BT_STRINGS } from './bt.strings'
import '../l1/l1.css'
import '../l4/l4.css'
import './l4new.css'

/** One run of the simplified Nav2 tree: plan, follow; a blocked path fails once, the costmap clear opens it, the retry succeeds. */
export function runTree(blocked: boolean): [string, Status][] {
  let jam = blocked
  const act = (id: string, run: () => Status): BtNode => ({ kind: 'action', id, run })
  const tree: BtNode = {
    kind: 'recovery', id: 'NavigateRecovery', retries: 6,
    main: { kind: 'sequence', id: 'NavigateWithReplanning', children: [act('ComputePathToPose', () => 'SUCCESS'), act('FollowPath', () => (jam ? 'FAILURE' : 'SUCCESS'))] },
    recovery: act('ClearEntireCostmap', () => { jam = false; return 'SUCCESS' }),
  }
  const trace: [string, Status][] = []
  tick(tree, trace)
  return trace
}

const BOX: { id: string; x: number; y: number }[] = [
  { id: 'NavigateRecovery', x: 200, y: 24 },
  { id: 'NavigateWithReplanning', x: 130, y: 90 },
  { id: 'ClearEntireCostmap', x: 320, y: 90 },
  { id: 'ComputePathToPose', x: 66, y: 156 },
  { id: 'FollowPath', x: 192, y: 156 },
]
const EDGES = [[0, 1], [0, 2], [1, 3], [1, 4]]
const RATE = 1.5 // trace steps per second
const SRC = 'https://github.com/AungKaung1928/TF-Transform-Explorer/blob/main/config/nav2_params.yaml#L11-L13'
const XML = 'https://github.com/ros-navigation/navigation2/blob/main/nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml'

/** 4.7: the tree lights up box by box as it is ticked; block the path to see the recovery branch run. */
export default function BtChapter({ t }: { t: Strings }) {
  const s = stringsFor(BT_STRINGS, t, 'l4new.bt.BT_STRINGS')
  const [blocked, setBlocked] = useState(true)
  const [run, setRun] = useState(() => !reducedMotion())
  const [base, setBase] = useState(0)
  const [steps, setSteps] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const sec = useClock(run)
  const trace = useMemo(() => runTree(blocked), [blocked])
  const n = trace.length
  // loops: the full trace, 2 s on the result, again; reduced motion = the final state
  const k = reducedMotion() ? n : (Math.floor((sec - base) * RATE) + steps) % (n + 3)
  const shown = trace.slice(0, Math.min(k, n))
  const last = new Map(shown)
  const cur = shown.length ? shown[shown.length - 1][0] : null
  const restart = (b: boolean) => { setBlocked(b); setBase(sec); setSteps(0) }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === ' ') { e.preventDefault(); setRun(false); setSteps((x) => x + 1) }
    else if (e.key === 'Enter') { e.preventDefault(); setRun((r) => !r) }
  }
  const ok = pick === 0
  return (
    <>
      <div className="figure">
        <svg className="side graph btmap" viewBox="0 0 400 190" role="application" tabIndex={0} onKeyDown={onKey}
          aria-label={`${s.title}: ${cur ?? '-'} ${cur ? last.get(cur) : ''}`}>
          {EDGES.map(([a, b]) => <line key={`${a}-${b}`} className="btedge" x1={BOX[a].x} y1={BOX[a].y + 12} x2={BOX[b].x} y2={BOX[b].y - 12} />)}
          {BOX.map((b) => {
            const st = last.get(b.id)
            return (
              <g key={b.id} className={`btbox ${st ? st.toLowerCase() : 'idle'}${b.id === cur ? ' now' : ''}`}>
                <rect x={b.x - 58} y={b.y - 12} width={116} height={24} rx={5} />
                <text x={b.x} y={b.y + 4} textAnchor="middle">{b.id.replace('NavigateWith', '')}</text>
              </g>
            )
          })}
        </svg>
        <p>
          <button type="button" onClick={() => setRun(!run)}>{run ? s.pause : s.play}</button>{' '}
          <button type="button" onClick={() => { setRun(false); setSteps((x) => x + 1) }}>{s.step}</button>{' '}
          <button type="button" className="break" aria-pressed={blocked} onClick={() => restart(!blocked)}>{blocked ? s.unblock : s.block}</button>
        </p>
        <p className="note">{s.keys}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.lines.map((l) => <p key={l}>{l}</p>)}
        <dl className="readout">
          <div><dt>{s.steps}</dt><dd data-k="btstep">{Math.min(k, n)} / {n}</dd></div>
          <div><dt>{s.result}</dt><dd data-k="btresult">{k >= n ? trace[n - 1][1] : 'RUNNING'}</dd></div>
        </dl>
        <p><strong>{s.challenge}</strong></p>
        <div className="stepper" role="group" aria-label={s.challenge}>
          {s.choices.map((c, i) => <button key={c} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>{c}</button>)}
        </div>
        <p className={`verdict ${ok ? 'ok' : 'no'}`} data-k="challenge">{ok ? '✓ ' + s.solved : s.notYet} {pick === null ? '?' : s.choices[pick]}</p>
        <p className="note">{s.modelNote}</p>
        <p className="src">{t.source}: <a href={SRC}>nav2_params.yaml:11-13</a>, <a href={XML}>navigate_to_pose_w_replanning_and_recovery.xml</a></p>
      </div>
    </>
  )
}
