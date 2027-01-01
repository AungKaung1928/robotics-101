import { useEffect, useRef, useState } from 'react'
import Mascot from '../../anim/Mascot'
import { stringsFor, type Strings } from '../../i18n'
import { MASCOT_STRINGS } from '../../chapters/ep/mascot.strings'
import { bounceDelays, changedVerdicts, moodFor, type Verdict } from './mood'
import { mascotHidden, setMascotHidden } from './prefs'
import './mascot.css'

/** Guide robot for a chapter margin: reads the chapter's `.verdict` elements (read-only, like App.tsx's completion observer). */
export default function VerdictMascot({ t }: { t: Strings }) {
  const s = stringsFor(MASCOT_STRINGS, t, 'ep.mascot.MASCOT_STRINGS')
  const [hidden, setHidden] = useState(mascotHidden)
  const [cheer, setCheer] = useState(0)
  const [oops, setOops] = useState(0)
  const [think, setThink] = useState(false) // learner touched the chapter, no new verdict yet
  const [own, setOwn] = useState(false) // the chapter already shows its own robot: stay out of the way
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const main = ref.current?.closest('main')
    if (!main) return
    const list = (): (readonly [Element, Verdict])[] => [...main.querySelectorAll('.verdict')].map((el) => [el, { ok: el.classList.contains('ok'), k: el.getAttribute('data-k') }] as const)
    const snap = (vs: (readonly [Element, Verdict])[]) => new Map(vs.map(([el, v]) => [el, `${v.ok}${v.k}`]))
    const timers: ReturnType<typeof setTimeout>[] = []
    let prev = snap(list()) // verdicts already on the page at mount (e.g. "not yet") are the baseline, not a learner answer
    // A vehicle in the distance graph illustrates motion, not the quiz verdict.
    const hasOwn = () => [...main.querySelectorAll('svg.mascot')].some((el) => !el.closest('.verdict-mascot, .drive-vehicle'))
    setOwn(hasOwn())
    const read = () => {
      setOwn(hasOwn())
      const vs = list()
      const ch = changedVerdicts(prev, vs) // react to the verdict that changed, not the last one in the DOM
      prev = snap(vs)
      if (!ch.length) return
      setThink(false)
      const m = moodFor(ch)
      if (m === 'oops') setOops((n) => n + 1)
      for (const ms of bounceDelays(m)) {
        if (ms === 0) setCheer((n) => n + 1)
        else timers.push(setTimeout(() => setCheer((n) => n + 1), ms))
      }
    }
    const obs = new MutationObserver(read)
    obs.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
    const touch = (e: Event) => { const el = e.target as Element; if (main.contains(el) && !el.closest('.verdict-mascot')) setThink(true) }
    // On window, after React's own handler: a state change before it could redraw a slider with its old value and lose the first key press.
    window.addEventListener('input', touch)
    main.addEventListener('pointerdown', touch)
    const away = () => setThink(false) // a new chapter starts idle
    window.addEventListener('hashchange', away)
    return () => { timers.forEach(clearTimeout); obs.disconnect(); window.removeEventListener('input', touch); main.removeEventListener('pointerdown', touch); window.removeEventListener('hashchange', away) }
  }, [])
  const toggle = () => { setMascotHidden(!hidden); setHidden(!hidden) }
  if (own) return <div className="verdict-mascot" ref={ref} hidden />
  return (
    <div className="verdict-mascot" ref={ref}>
      {!hidden && <Mascot cheer={cheer} oops={oops} thinking={think} label={s.label} />}
      <button type="button" onClick={toggle}>{hidden ? s.show : s.hide}</button>
    </div>
  )
}
