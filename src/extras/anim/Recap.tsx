import { useEffect, useMemo, useState } from 'react'
import { beatAt, recapBeats, RECAP_MS, type RecapStep } from './recap'
import type { RECAP_STRINGS } from './recap.strings'

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// r = RECAP_STRINGS resolved by the hosting chapter (i18n.ids.test.ts rule); answers come from the chapter's check state.
export default function Recap({ steps, answers, nextHref, r }: {
  steps: RecapStep[]; answers: Record<string, string>; nextHref: string; r: typeof RECAP_STRINGS.en
}) {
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
