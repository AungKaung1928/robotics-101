import BurgerDetails from './BurgerDetails'
import { useState } from 'react'
import Mascot from '../../anim/Mascot'
import { SOURCE_REPO } from '../../content/world'
import { stringsFor, type Strings } from '../../i18n'
import FindIt from './FindIt'
import { FIG, FRAME, PARTS, isRobot, rcCar, type PartId } from './meet'
import { MEET_STRINGS } from './meet.strings'
import './l0.css'
import './meet.css'

type Answer = 'robot' | 'notRobot'
const ANSWERS: Answer[] = ['robot', 'notRobot']

/** Level 0 "meet": tap the Burger's parts (side-view drawing); the remote-control car test of what a robot is. */
export default function MeetChapter({ t }: { t: Strings }) {
  const s = stringsFor(MEET_STRINGS, t, 'l0.meet.MEET_STRINGS')
  const [part, setPart] = useState<PartId | null>(null)
  const [sensor, setSensor] = useState(false)
  const [rule, setRule] = useState(false)
  const [picked, setPicked] = useState<Answer | null>(null)
  const [cheer, setCheer] = useState(0)
  const [oops, setOops] = useState(0)
  const car = rcCar({ sensor, rule })
  const robot = isRobot(car)
  const yn = (b: boolean) => (b ? s.yes : s.no)
  const answer = (a: Answer) => { setPicked(a); if (a === 'notRobot') setCheer(cheer + 1); else setOops(oops + 1) }
  return (
    <>
      <div className="figure">
        <svg className="meet" viewBox={`0 0 ${FIG.w} ${FIG.h}`} role="group" aria-label={`${s.title}: ${s.tapHint}`}>
          <rect className="meet-frame" x={FRAME[0]} y={FRAME[1]} width={FRAME[2]} height={FRAME[3]} rx="8" />
          <line className="meet-post" x1="150" x2="150" y1="126" y2="130" />
          {PARTS.map((p) => (
            <g key={p.id} className={`meet-part is-${p.id}${part === p.id ? ' is-on' : ''}`} role="button" tabIndex={0} aria-label={s.parts[p.id]} aria-pressed={part === p.id}
              onClick={() => setPart(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPart(p.id) } }}>
              {p.rects.map(([x, y, w, h], i) => p.id === 'wheels'
                ? <circle key={i} cx={x + w / 2} cy={y + h / 2} r={w / 2 - 2} />
                : <rect key={i} x={x} y={y} width={w} height={h} rx="6" />)}
            </g>
          ))}
          <BurgerDetails />
          <g className="meet-idle" aria-hidden="true">{/* idle: the sensor pings, the wheels turn; reduced motion: still frame (meet.css) */}
            <circle className="meet-ping" cx="150" cy="103" r="44" />
            <circle className="meet-ping is-late" cx="150" cy="103" r="44" />
            {[78, 222].map((cx) => <path key={cx} className="meet-spoke" d={`M${cx - 18} 256H${cx + 18}M${cx} 238V274`} style={{ transformOrigin: `${cx}px 256px` }} />)}
          </g>
          <text className="meet-hint" x={FIG.w / 2} y="40" textAnchor="middle">{part ? '' : s.tapHint}</text>
        </svg>
        <p className="note" data-k="part">{part ? s.parts[part] : s.drawing}</p>
      </div>
      <div className="panel">
        <p className="learn">{s.learn}</p>
        {s.steps.map((l) => <p key={l}>{l}</p>)}
        <p><strong>{s.car}</strong></p>
        <p className="meet-add">
          <button type="button" className="add is-sensor" aria-pressed={sensor} onClick={() => setSensor(!sensor)}>{s.addSensor}</button>
          <button type="button" className="add is-rule" aria-pressed={rule} onClick={() => setRule(!rule)}>{s.addRule}</button>
        </p>
        <dl className="readout">
          <div><dt>{s.moves}</dt><dd>{yn(car.moves)}</dd></div>
          <div><dt>{s.senses}</dt><dd data-k="senses">{yn(car.senses)}</dd></div>
          <div><dt>{s.decides}</dt><dd data-k="decides">{car.decidesItself ? s.itself : s.person}</dd></div>
          <div><dt>{s.robot}</dt><dd data-k="robot">{yn(robot)}</dd></div>
        </dl>
        {sensor !== rule && <p className="note" data-k="half">{sensor ? s.sensorOnly : s.ruleOnly}</p>}
        <div className="meet-check">
          <Mascot cheer={cheer} oops={oops} label={s.mascot} />
          <div>
            <p><strong>{s.check}</strong></p>
            <p>{ANSWERS.map((a) => <button type="button" key={a} className="pick" aria-pressed={picked === a} onClick={() => answer(a)}>{s.answers[a]}</button>)}</p>
            {picked && <p className={`verdict ${picked === 'notRobot' ? 'ok' : 'no'}`} data-k="check">{picked === 'notRobot' ? '✓ ' + s.right : s.wrong}</p>}
          </div>
        </div>
        <FindIt t={t} />
        <p className="group-h">{s.words}</p>
        <dl className="gloss">{s.glossary.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="src">{t.source}: <a href="https://emanual.robotis.com/docs/en/platform/turtlebot3/features/">ROBOTIS e-Manual, TurtleBot3 Features</a> ({s.srcGloss.size}), <a href={`${SOURCE_REPO}/blob/main/description/turtlebot3_burger.urdf.xacro#L16`}>turtlebot3_burger.urdf.xacro:16</a> + <a href={`${SOURCE_REPO}/blob/main/description/turtlebot3_burger.urdf.xacro#L118`}>:118</a> ({s.srcGloss.height}).</p>
      </div>
    </>
  )
}
