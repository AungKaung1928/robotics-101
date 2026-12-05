import { useState, type CSSProperties } from 'react'
import Mascot from '../../anim/Mascot'
import { stringsFor, type Strings } from '../../i18n'
import { SOURCES, STEPS, pick, type Answers } from './simpick'
import { SIMPICK_STRINGS } from './simpick.strings'
import './l0.css'
import './simpick.css'

type Q = keyof Answers
const QS: Q[] = ['gpu', 'sensor', 'physics']
type Answer = 'mvsim' | 'gazebo' | 'isaac'
const ANSWERS: Answer[] = ['mvsim', 'gazebo', 'isaac']

/** Level 0 "simpick": the ladder of simulators; three yes/no questions light the one row to start with. */
export default function SimpickChapter({ t }: { t: Strings }) {
  const s = stringsFor(SIMPICK_STRINGS, t, 'l0.simpick.SIMPICK_STRINGS')
  const [a, setA] = useState<Answers>({ gpu: null, sensor: null, physics: null })
  const [picked, setPicked] = useState<Answer | null>(null)
  const [cheer, setCheer] = useState(0)
  const [oops, setOops] = useState(0)
  const lit = pick(a)
  const answer = (x: Answer) => { setPicked(x); if (x === 'mvsim') setCheer(cheer + 1); else setOops(oops + 1) }
  return (
    <>
      <div className="figure">
        <div className="sp-helper">
          {QS.map((q) => (
            <div key={q} className="sp-q" data-q={q}>
              <span>{s.q[q]}</span>
              <span className="sp-yn">
                {([true, false] as const).map((v) => (
                  <button type="button" key={String(v)} className="pick" aria-pressed={a[q] === v} onClick={() => setA({ ...a, [q]: v })}>{v ? s.yes : s.no}</button>
                ))}
              </span>
            </div>
          ))}
        </div>
        <ol className="sp-ladder" data-k="lit" data-lit={lit}>
          {STEPS.map((cards, i) => (
            <li key={cards[0].id} className={`sp-tier${cards.length > 1 ? ' has-alt' : ''}`} style={{ '--climb': STEPS.length - 1 - i } as CSSProperties}>
              {cards.map((r) => {
                const row = s.rows[r.id]
                return (
                  <div key={r.id} className={`sp-row${r.id === lit ? ' is-lit' : ''}${r.alt ? ' is-alt' : ''}`} data-row={r.id}>
                    <div className="sp-head">
                      <strong>{r.url ? <a href={r.url}>{row.name}</a> : row.name}</strong>
                      <span className="sp-dim">{s.dim[r.dim]}{r.alt ? ` · ${s.alt}` : ''}</span>
                      {r.id === lit && <span key={lit} className="sp-start">{s.start}</span>}
                    </div>
                    <p>{row.what}</p>
                    {r.id === 'gazebo' && <dl className="sp-runs">{s.runs.map(([os, how]) => <div key={os} style={{ display: 'contents' }}><dt>{os}</dt><dd>{how}</dd></div>)}</dl>}
                    <p className="sp-learn">{row.learn}</p>
                  </div>
                )
              })}
            </li>
          ))}
        </ol>
        <section className="sp-learnbox">
          <h3>{s.learnBox.title}</h3>
          <p>{s.learnBox.intro}</p>
          <div className="sp-lrows">
            <div className="sp-lrow"><strong><a href={SOURCES.mujoco}>MuJoCo</a></strong><p>{s.learnBox.mujoco}</p><span className="sp-need is-ok">{s.learnBox.cpu}</span></div>
            <div className="sp-lrow"><strong><a href={SOURCES.isaac}>Isaac Sim</a> + <a href={SOURCES.isaacLab}>Isaac Lab</a></strong><p>{s.learnBox.isaac}</p><span className="sp-need">{s.learnBox.gpu}</span></div>
          </div>
          <p className="sp-after">{s.learnBox.after}</p>
          <details className="sp-notladder"><summary>{s.learnBox.notLadder}</summary><p>{s.learnBox.why} <a href={SOURCES.stage}>stage_ros2</a>, <a href={SOURCES.flatland}>Flatland</a>.</p></details>
        </section>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.steps.map((l) => <p key={l}>{l}</p>)}
        <p className="note" data-k="everyday">{s.everyday}</p>
        <p className="readout-line" data-k="start">{s.start}: {s.rows[lit].name}</p>
        <div className="sp-check">
          <Mascot cheer={cheer} oops={oops} label={s.mascot} />
          <div>
            <p><strong>{s.check}</strong></p>
            <p>{ANSWERS.map((x) => <button type="button" key={x} className="pick" aria-pressed={picked === x} onClick={() => answer(x)}>{s.answers[x]}</button>)}</p>
            {picked && <p className={`verdict ${picked === 'mvsim' ? 'ok' : 'no'}`} data-k="check">{picked === 'mvsim' ? '✓ ' + s.right : s.wrong}</p>}
          </div>
        </div>
        <p className="group-h">{s.words}</p>
        <dl className="gloss">{s.glossary.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="src">{t.source}: {s.checked} <a href={SOURCES.gazeboHumble}>turtlebot3_gazebo humble</a>, <a href={SOURCES.gazeboJazzy}>jazzy</a> (package.xml), <a href={SOURCES.classicEol}>Gazebo Classic</a>, <a href={SOURCES.webots}>Webots TurtleBot3</a>; {s.srcGloss.rows}.</p>
      </div>
    </>
  )
}
