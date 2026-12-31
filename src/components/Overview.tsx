import { useEffect, useLayoutEffect, useState } from 'react'
import { waypointValues } from '../content/waypoints'
import { SOURCE_REPO, STACK, WAYPOINTS } from '../content/world'
import { LANG_LABEL, titleOf, type Strings } from '../i18n'
import { CHAPTERS, type ChapterId } from '../lib/route'
import { CHAPTER_ICON, Icon } from '../icons'
import { EP_CHAPTERS } from '../chapters/ep'
import { courseNum } from '../content/levels'
import { LEVEL0_GROUPS } from '../chapters/l0'
import { LEVELS, TOPICS, courseStats } from '../content/levels'
import { stopXY, TOUR, tourPose } from '../content/homeTour'
import { reducedMotion, useClock } from '../anim/useClock'
import { readProgress } from '../lib/progress'
import TourFloor, { floorPoint, floorProjection } from './TourFloor'
import { MascotFigure } from '../anim/Mascot'
import { REST } from '../anim/mascot'
import { store } from '../lib/store'

// Left/right caption lanes keep the course names clear of the moving robot.
const captions: Record<ChapterId, [number, number]> = {
  bringup: [-5.34, 2.45], tf: [-5.34, 4.37], scan: [5.34, 4.37], detect: [5.34, 2.45],
  grid: [5.34, -3.51], costmap: [-5.34, -4.46], goal: [-5.34, -2.75],
}

export default function Overview({ t }: { t: Strings }) {
  const [peek, setPeek] = useState<string>(TOUR[0])
  const [held, setHeld] = useState(false) // the reader points at / focuses a stop: the card is theirs, the robot waits
  const [still] = useState(reducedMotion)
  const time = useClock(!held && !still)
  const pose = tourPose(time, TOUR.map((c) => stopXY(c, WAYPOINTS)))
  const at = TOUR[pose.stop]
  const robot = floorPoint(pose.x, pose.y)
  // Match wheel rotation to horizontal travel in the projected view, including reversals.
  const botSize = 1.22
  const rolled = robot.x * 64 / botSize
  useEffect(() => { if (!held && !still) setPeek(at) }, [at, held, still])
  const [done] = useState(() => readProgress(store).completed)
  const VALUE = waypointValues(t.wv)
  useLayoutEffect(() => { // long titles (Burmese at 390 px) would cross the map frame: shrink that label about its anchor until it fits
    const fit = () => document.querySelectorAll<SVGGElement>('.arena .wp-label').forEach((g) => {
      const base = g.dataset.base ?? ''
      g.setAttribute('transform', base)
      const w = g.getBBox().width
      if (w > 4.58) g.setAttribute('transform', `${base} scale(${4.58 / w})`)
    })
    fit()
    document.fonts?.ready.then(fit)
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [t])
  useEffect(() => { // '#/?lv=2' (top-bar level crumb, key 2, or → into a level) lands on that level's row and marks it
    const go = () => {
      const lv = new URLSearchParams(location.hash.split('?')[1] ?? '').get('lv')
      document.querySelectorAll('.is-here-lv').forEach((el) => el.classList.remove('is-here-lv'))
      const row = lv ? document.getElementById(`lv-${lv}`) : null
      if (row) { row.classList.add('is-here-lv'); requestAnimationFrame(() => row.scrollIntoView({ block: 'center' })) } // after the page swap settles
    }
    go()
    addEventListener('hashchange', go)
    return () => removeEventListener('hashchange', go)
  }, [])
  const path = TOUR.map((c) => stopXY(c, WAYPOINTS)).map(({ x, y }, i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + 'Z'
  const labels = CHAPTERS.map((c, i) => {
    const [x, y] = captions[c]
    const stop = floorPoint(WAYPOINTS[i].x, WAYPOINTS[i].y)
    const left = x > 0
    const body = (
      <>

      <circle className="tour-pin" cx={stop.x} cy={stop.y} r=".135" />
      <g className="wp" transform={`translate(${x} ${y})`}>
        <circle r="0.32" />
        <text className={(courseNum(c)?.num.length ?? 0) > 3 ? "wp-n wp-n-long" : "wp-n"} y="0.1">{courseNum(c)?.num}</text>
        <g className="wp-label" data-base={`translate(${left ? -0.5 : 0.5} 0)`} transform={`translate(${left ? -0.5 : 0.5} 0)`} textAnchor={left ? 'end' : 'start'}>
          <text className="wp-title" y="-0.08">{t.chapters[c]}</text>
          <text className="wp-value" y="0.3">
            {VALUE[c].v}
            <tspan className="wp-kind"> · {t.kind[VALUE[c].kind]}</tspan>
          </text>
        </g>
      </g>
      </>
    )
    return (
      <a key={c} href={`#/${c}`} aria-label={`${courseNum(c)?.num}. ${t.chapters[c]}`} className={c === peek ? 'is-peek' : undefined}
        onMouseEnter={() => { setHeld(true); setPeek(c) }} onFocus={() => { setHeld(true); setPeek(c) }}
        onMouseLeave={() => setHeld(false)} onBlur={() => setHeld(false)}>{body}</a>
    )
  })
  const chip = (c: (typeof LEVELS)[number][number], n: number, i: number) => (
    <a key={c.id} href={`#/${n}/${c.id}`} className={done.has(c.id) ? 'is-done' : undefined}>
      <Icon name={c.icon} /> <span>{n}.{i + 1} {titleOf(c, t)}</span>
      {done.has(c.id) && <span className="tick" aria-label={t.levels.completed}>✓</span>}
    </a>
  )
  const n = courseStats(), langs = Object.values(LANG_LABEL)
  const facts = (
    <section className="facts" aria-labelledby="facts-h">
      <h2 id="facts-h">{t.course.heading}</h2>
      <div className="facts-row">
        <dl>
          <div><dt>{t.course.chapters}</dt><dd><b data-k="chapters">{n.chapters}</b> <span className="note">{t.course.chaptersNote(n.inLevels, n.levels, n.optional)}</span></dd></div>
          <div><dt>{t.course.languages}</dt><dd><b data-k="languages">{langs.length}</b> <span className="note">{langs.join(' · ')}</span></dd></div>
        </dl>
        <div>
          <h3 id="topics-h">{t.course.topics}</h3>
          <ul className="lv-chs" aria-labelledby="topics-h">{TOPICS.map(([name, to]) => <li key={name}><a href={`#/${to}`}>{name}</a></li>)}</ul>
        </div>
        <div>
          <h3>{t.course.runs}</h3>
          <p>{t.course.runsNote} <a href={SOURCE_REPO}>TF-Transform-Explorer</a></p>
        </div>
      </div>
    </section>
  )
  const map = (
    <section className="levelmap" aria-labelledby="levels-h">
      <h2 id="levels-h">{t.levels.heading}</h2>
      <ol>
        {LEVELS.map((chs, n) => (
          <li key={n} id={`lv-${n}`}>
            <span className="lv-n">{n}</span>
            <span className="lv-name">{t.levels.names[n]}</span>
            {n === 0 ? (
              <span className="lv-groups">
                {LEVEL0_GROUPS.map((ids, g) => (
                  <span key={g} className="lv-group" role="group" aria-label={t.levels.groups[g]}>
                    <span className="lv-gname" aria-hidden="true">{t.levels.groups[g]}</span>
                    <span className="lv-chs">{chs.filter((c) => ids.includes(c.id)).map((c) => chip(c, n, chs.indexOf(c)))}</span>
                  </span>
                ))}
              </span>
            ) : <span className="lv-chs">{chs.map((c, i) => chip(c, n, i))}</span>}
          </li>
        ))}
        <li id="lv-ep" className="is-ep">
          <span className="lv-n">EP</span>
          <span className="lv-name">{t.levels.ep} <span className="note">{t.levels.epNote}</span></span>
          <span className="lv-chs">
            {EP_CHAPTERS.map((c, i) => (
              <a key={c.id} href={`#/ep/${c.id}`} className={done.has(c.id) ? 'is-done' : undefined}>
                <Icon name={c.icon} /> <span>EP{i + 1} {titleOf(c, t)}</span>
                {done.has(c.id) && <span className="tick" aria-label={t.levels.completed}>✓</span>}
              </a>
            ))}
          </span>
        </li>
      </ol>
    </section>
  )
  return (
    <>
    <main className="overview">
      <div className="ov-text">
        <p className="eyebrow">{t.stackOf} <a href={SOURCE_REPO}>{STACK.join(' · ')}</a></p>
        <h1>{t.title}</h1>
        <p className="lede pitch">{t.pitch}</p>
        <p>{t.intro}</p>
        <p className="cta"><a className="btn" href={`#/0/${LEVELS[0][0].id}`}>{t.startR101} →</a> <a className="btn btn-2" href={`#/ep/${EP_CHAPTERS[0].id}`}>{t.levels.ep} →</a></p>
        <p className="note">{t.keys}</p>
        {isMapStop(peek) ? (
          <a className="peek" href={`#/${peek}`}>
            <span className="peek-n" data-k="peek">{courseNum(peek)?.num} · {VALUE[peek].v}</span>
            <strong><Icon name={CHAPTER_ICON[peek]} /> {t.chapters[peek]}</strong>
            <span>{t[peek].lines[0]}</span>
          </a>
        ) : (() => { // tour-only stop (4.5, 4.6): number + title from its LEVELS meta
          const lv = courseNum(peek)!.level, meta = LEVELS[lv].find((m) => m.id === peek)!
          return (
            <a className="peek" href={`#/${lv}/${peek}`}>
              <span className="peek-n" data-k="peek">{courseNum(peek)?.num}</span>
              <strong><Icon name={meta.icon} /> {titleOf(meta, t)}</strong>
            </a>
          )
        })()}
        <p className="note">{t.lede} {t.pathNote}</p>
      </div>
      <svg className="arena tour" viewBox="-6 -5.35 12 10.7" role="group" aria-label={t.open}>
        <TourFloor path={path} />
        <g transform={floorProjection}>
          {TOUR.filter((c) => !isMapStop(c)).map((c) => { const { x, y } = stopXY(c, WAYPOINTS); return <circle key={c} className="tour-stop" cx={x} cy={y} r="0.14" aria-hidden="true" /> })}
          <g className="patrol-bot" transform={`translate(${pose.x} ${pose.y})`} aria-hidden="true">
            {pose.dwell && <StopSkill id={at} />}
          </g>
        </g>
        {CHAPTERS.map((c,i) => {
          const stop = floorPoint(WAYPOINTS[i].x, WAYPOINTS[i].y)
          const [x,y] = captions[c]
          return <path key={c} className={c === peek ? 'tour-leader current' : 'tour-leader'} d={`M${stop.x} ${stop.y}L${x} ${y}`} />
        })}
        {labels}
        <g className="tour-guide" transform={`translate(${robot.x-botSize/2} ${robot.y-1.106})`} pointerEvents="none">
          <MascotFigure label="" size={botSize} pose={REST} mood={pose.dwell ? 'happy' : 'idle'} roll={rolled} />
        </g>
        <g className="scalebar" transform="translate(4.15 -4.8)">
          <path d="M0 0H.736" /><text x=".85" y=".09">1 m</text>
        </g>
      </svg>
    </main>
    {facts}
    {map}
    </>
  )
}

/** ~1 s glimpse of what the stop's chapter teaches, drawn at the robot (map frame, y up). */
const isMapStop = (id: string): id is ChapterId => (CHAPTERS as readonly string[]).includes(id)

function StopSkill({ id }: { id: string }) {
  if (id === 'keepout') return <rect className="skill skill-keepout" x="-0.5" y="0.35" width="1" height="0.6" />
  if (id === 'pathplan') return <g className="skill skill-path"><polyline className="halo" points="0,0 0.5,0.4 0.9,0.3 1.3,0.8" /><polyline points="0,0 0.5,0.4 0.9,0.3 1.3,0.8" /></g>
  if (id === 'scan') return <g className="skill skill-scan">{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * Math.PI; return <line key={i} x2={1.1 * Math.cos(a)} y2={1.1 * Math.sin(a)} /> })}</g>
  if (id === 'tf') return <g className="skill skill-tf"><line className="ax-x" x2="1.2" /><line className="ax-y" y2="1.2" /></g>
  if (id === 'goal') return <g className="skill skill-goal"><line x1="0.9" y1="0.9" x2="0.25" y2="0.25" /></g>
  if (id === 'costmap' || id === 'grid') return <rect className={`skill skill-${id}`} x="-0.7" y="-0.7" width="1.4" height="1.4" />
  return <circle className="skill skill-ring" r="0.6" />
}
