import VerdictMascot from './extras/mascot/VerdictMascot'
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { chapterDir, swap } from './anim/transition'
import './anim/transition.css'
import BringupChapter from './components/BringupChapter'
import CostmapChapter from './components/CostmapChapter'
import DetectChapter from './components/DetectChapter'
import GoalChapter from './components/GoalChapter'
import GridChapter from './components/GridChapter'
import MiniPlan from './components/MiniPlan'
import PathLine from './components/PathLine'
import { waypointValues } from './content/waypoints'
import Overview from './components/Overview'
import ScanChapter from './components/ScanChapter'
import TfChapter from './components/TfChapter'
import { LANG_LABEL, STRINGS, initialLang, titleOf, type Lang, type Strings } from './i18n'
import { CHAPTER_ICON, Finishes, Icon } from './icons'
import type { ChapterMeta } from './anim/contract'
import { LEVEL_BODY, courseNeighbour, courseNum, isTyping, keyPage, levelPage, readingIndex, type LevelPage } from './content/levels'
import { markCompleted, markVisited } from './lib/progress'
import { parseRoute, type ChapterId } from './lib/route'
import { store } from './lib/store'
import { completesChapter } from './lib/completion'

const BODY: Record<ChapterId, typeof ScanChapter> = { bringup: BringupChapter, tf: TfChapter, scan: ScanChapter, detect: DetectChapter, grid: GridChapter, costmap: CostmapChapter, goal: GoalChapter }

const AUTHOR = { github: 'https://github.com/AungKaung1928', portfolio: 'https://aungkaung1928.github.io/', repo: 'https://github.com/AungKaung1928/robotics-101' }

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(location.hash))
  const [lvl, setLvl] = useState(() => levelPage(location.hash))
  const [lang, setLang] = useState<Lang>(initialLang)
  const t = STRINGS[lang]

  useEffect(() => {
    let shown = location.hash
    const on = () => {
      const to = location.hash, dir = chapterDir(readingIndex(shown), readingIndex(to))
      shown = to
      // Scroll inside the update: a View Transition runs it later, and Safari drops a scroll made before the new page exists.
      swap(() => { flushSync(() => { setRoute(parseRoute(to)); setLvl(levelPage(to)) }); if (!/[?&]lv=/.test(to)) window.scrollTo(0, 0) }, dir) // '#/?lv=N' (key 0–6, → into a level): Overview scrolls to that level's row
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    const id = route.page === 'chapter' ? route.id : lvl?.meta.id
    if (!id) return
    markVisited(store, id)
    // Completed = the chapter's own check or challenge shows a right answer (rule in lib/completion).
    const main = document.querySelector('main.chapter')
    if (!main) return
    const obs = new MutationObserver(() => { if ([...main.querySelectorAll('.verdict.ok')].some((el) => completesChapter(el.getAttribute('data-k')))) { markCompleted(store, id); obs.disconnect() } })
    obs.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [route, lvl])
  const heading = lvl ? `${lvl.num} ${titleOf(lvl.meta, t)}` : route.page === 'chapter' ? `${courseNum(route.id)?.num} ${t.chapters[route.id]}` : null
  useEffect(() => { document.title = heading ? `${heading} · ${t.title}` : `${t.title}: ${t.pitch}` }, [heading, t])
  useEffect(() => {
    document.documentElement.lang = lang
    store.setItem('r101-lang', lang)
  }, [lang])
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (isTyping(e.target as HTMLElement)) return // arrows move the slider there; letters are typed text
      if (e.ctrlKey || e.metaKey || e.altKey) return // leave browser shortcuts alone
      if (e.key.length === 1 && e.defaultPrevented) return // a Player / 3D view took the key (H, letters, digits)
      const to = keyPage(e.key, location.hash)
      if (to !== null) location.hash = `#/${to}`
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [route])

  const cn = route.page === 'chapter' ? courseNum(route.id) : null
  const spot = route.page === 'chapter' ? waypointValues(t.wv)[route.id] : null
  const Body = route.page === 'chapter' ? BODY[route.id] : null
  const prev = route.page === 'chapter' ? courseNeighbour(route.id, -1) : null
  const next = route.page === 'chapter' ? courseNeighbour(route.id, 1) : null
  return (
    <>
      <svg className="paint-bank" width="0" height="0" aria-hidden="true"><Finishes id="body" /></svg>
      <header className="console">
        <a href="#/" className="home"><Icon name="robot" size={30} />r101</a>
        {lvl && (
          <nav className="crumbs" aria-label={t.plan}>
            <span aria-hidden="true">›</span>
            <a href={`#/?lv=${lvl.meta.level}`}>{lvl.meta.level === 'ep' ? t.levels.ep : `${t.levels.one} ${lvl.meta.level}`}</a>
            <span aria-hidden="true">›</span>
            <a href={location.hash} aria-current="page" className="crumb-here">{lvl.num} {titleOf(lvl.meta, t)}</a>
          </nav>
        )}
        {!lvl && route.page === 'chapter' && (
          <nav className="crumbs" aria-label={t.plan}>
            <span aria-hidden="true">›</span>
            <a href={`#/?lv=${cn?.level ?? ''}`}>{t.levels.one} {cn?.level}</a>
            <span aria-hidden="true">›</span>
            <a href={location.hash} aria-current="page" className="crumb-here">{cn?.num} {t.chapters[route.id]}</a>
          </nav>
        )}
        <span className="langs">
          {(['en', 'ja', 'my'] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{LANG_LABEL[l]}</button>
          ))}
        </span>
      </header>
      {lvl ? <LevelChapter p={lvl} t={t} /> : route.page === 'overview' || !Body ? <Overview t={t} /> : (
        <main className="chapter">
          <div className="chead">
            <div>
              <h1><span className="num">{cn?.num}</span> <Icon name={CHAPTER_ICON[route.id]} /> {t.chapters[route.id]}</h1>
              <PathLine id={route.id} t={t} />
              {t.levels.grows[route.id] && <p className="grow" data-k="grow">{t.levels.grows[route.id]}</p>}
              <p className="spot" data-k="spot">{spot?.v} <b className="kind">{spot && t.kind[spot.kind]}</b></p>
            </div>
            <MiniPlan current={route.id} t={t} />
          </div>
          {/* key = route: a fresh mascot per chapter, so the verdict baseline and its timers never carry over */}
<VerdictMascot key={location.hash} t={t} />
          <Body t={t} />
          <nav className="steps" aria-label={t.plan}>
            {prev ? <a href={`#/${prev.level}/${prev.id}`}>← {t.back}: {titleOf(prev, t)}</a> : <a href="#/">← {t.plan}</a>}
            {next ? <a href={`#/${next.level}/${next.id}`}>{t.next}: {titleOf(next, t)} →</a> : <a href="#/">{t.plan} →</a>}
          </nav>
        </main>
      )}
      <footer className="foot">
        <span>{t.made.by} <a href={AUTHOR.github}>github.com/AungKaung1928</a></span>
        <span>{t.made.portfolio}: <a href={AUTHOR.portfolio}>aungkaung1928.github.io</a></span>
        <span><a href={AUTHOR.repo}>{t.made.code}</a> · <a href={`${AUTHOR.repo}/blob/main/LICENSE`}>{t.made.licence}</a></span>
        <span>{t.made.free}</span>
      </footer>
    </>
  )
}

function LevelChapter({ p, t }: { p: LevelPage; t: Strings }) {
  const Body = LEVEL_BODY[p.meta.id]
  const title = (c: ChapterMeta) => titleOf(c, t)
  const link = (c: ChapterMeta) => `#/${c.level}/${c.id}`
  return (
    <main className="chapter">
      <div className="chead">
        <div>
          <p className="eyebrow">{p.meta.level === 'ep' ? `${t.levels.ep} · ${t.levels.epNote}` : `${t.levels.one} ${p.meta.level} · ${t.levels.names[p.meta.level]}`}</p>
          <h1><span className="num">{p.num}</span> <Icon name={p.meta.icon} /> {title(p.meta)}</h1>
          <PathLine id={p.meta.id} t={t} />
        </div>
      </div>
      {/* key = route: a fresh mascot per chapter, so the verdict baseline and its timers never carry over */}
<VerdictMascot key={location.hash} t={t} />
      <Body t={t} />
      <nav className="steps" aria-label={t.plan}>
        {p.prev ? <a href={link(p.prev)}>← {t.back}: {title(p.prev)}</a> : <a href="#/">← {t.plan}</a>}
        {p.next ? <a href={link(p.next)}>{t.next}: {title(p.next)} →</a> : <a href="#/">{t.plan} →</a>}
      </nav>
    </main>
  )
}
