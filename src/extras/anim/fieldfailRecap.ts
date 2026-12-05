// 3B host adapter for chapter 5.6 "Field failures" (src/chapters/l5b/fieldfail.ts): the learner's first cause per case -> recap steps + answers.
import { FAILS, type FailId } from '../../chapters/l5b/fieldfail'
import { markAnswer, type RecapStep } from './recap'

/** Steps = the cases in chapter order; answer = the cause the learner picked FIRST for that case (later picks never replace it), marked ✓/✗, a wrong one followed by the right cause. */
export function fieldfailRecap(firstPick: Readonly<Partial<Record<FailId, FailId>>>, caseLabel: (id: FailId, n: number) => string, causeName: (id: FailId) => string) {
  const steps: RecapStep[] = FAILS.map((f, k) => ({ id: f.id, label: caseLabel(f.id, k + 1) }))
  const answers: Record<string, string> = {}
  for (const f of FAILS) {
    const p = firstPick[f.id]
    if (p) answers[f.id] = markAnswer(causeName(p), causeName(f.id))
  }
  return { steps, answers }
}

/** Recap shows once every case has a first pick (the chapter's own check has been answered through). */
export const fieldfailDone = (firstPick: Readonly<Partial<Record<FailId, FailId>>>) => FAILS.every((f) => f.id in firstPick)
