// 3B host adapter for "Find it on the robot" (src/chapters/l0/findit.ts): its per-question event log -> recap steps + answers.
import { QUESTIONS, type Event, type PartId } from '../../chapters/l0/findit'
import { markAnswer, type RecapStep } from './recap'

/** Steps = the chapter's questions in order; answer = the learner's FIRST pick, marked ✓/✗, a wrong one followed by the right part; a skipped question shows the first pick made after coming back to it, none if never picked. */
export function finditRecap(log: Readonly<Record<string, readonly Event[]>>, questionLabel: (id: string) => string, partName: (p: PartId) => string) {
  const steps: RecapStep[] = QUESTIONS.map((q) => ({ id: q.id, label: questionLabel(q.id) }))
  const answers: Record<string, string> = {}
  for (const q of QUESTIONS) {
    const first = (log[q.id] ?? []).find((e) => e.kind === 'pick')
    if (first && first.kind === 'pick') answers[q.id] = markAnswer(partName(first.part), partName(q.answer))
  }
  return { steps, answers }
}
