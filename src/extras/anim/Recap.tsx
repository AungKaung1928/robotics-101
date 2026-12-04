import { useEffect, useMemo, useState } from 'react'
import { beatAt, recapBeats, RECAP_MS, type RecapStep } from './recap'
import { stringsFor, type Strings } from '../../i18n'
import { RECAP_STRINGS } from '../../chapters/ep/recap.strings'

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// answers come from the chapter's check state (src/lib/progress.ts stores no answers).
export default function Recap({ steps, answers, nextHref, t }: {
  steps: RecapStep[]; answers: Record<string, string>; nextHref: string; t: Strings
}) {
  const r = stringsFor(RECAP_STRINGS, t, 'ep.recap.RECAP_STRINGS')
  const beats = useMemo(() => recapBeats(steps, answers), [steps, answers])
  const [ms, setMs] = useState(() => (still() ? RECAP_MS : 0))
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (still()) return
    let id = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const e = now - t0
      setMs(Math.min(RECAP_MS, e))
      if (e < RECAP_MS) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [run])
  const done = ms >= RECAP_MS
  const cur = beatAt(beats, ms)
  return (
    <section className="recap" aria-label={r.title}>
      <ol>
        {beats.map((b, i) => (
          <li key={b.id} data-on={i === cur || undefined} aria-current={i === cur ? 'step' : undefined}
            style={{ opacity: i <= cur ? 1 : 0.3, transition: still() ? 'none' : 'opacity 200ms ease-out' }}>
            <strong>{b.label}</strong> — {b.answer === null ? r.none : r.yours.replace('{a}', b.answer)}
          </li>
        ))}
      </ol>
      {done && (
        <p>
          {!still() && <button type="button" onClick={() => { setMs(0); setRun((n) => n + 1) }}>{r.replay}</button>}{' '}
          <a href={nextHref}>{r.next}</a>
        </p>
      )}
    </section>
  )
}
