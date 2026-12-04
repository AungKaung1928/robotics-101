// 3B host adapter for "Find it on the robot" (src/chapters/l0/findit.ts): its per-question event log -> recap steps + answers.
import { QUESTIONS, type Event, type PartId } from '../../chapters/l0/findit'
import type { RecapStep } from './recap'

/** Steps = the chapter's questions in order; answer = the learner's FIRST pick (a wrong first try stays visible), none if skipped. */
export function finditRecap(log: Readonly<Record<string, readonly Event[]>>, questionLabel: (id: string) => string, partName: (p: PartId) => string) {
  const steps: RecapStep[] = QUESTIONS.map((q) => ({ id: q.id, label: questionLabel(q.id) }))
  const answers: Record<string, string> = {}
  for (const q of QUESTIONS) {
    const first = (log[q.id] ?? []).find((e) => e.kind === 'pick')
    if (first && first.kind === 'pick') answers[q.id] = partName(first.part)
  }
  return { steps, answers }
}
