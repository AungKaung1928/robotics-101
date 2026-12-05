// 3B host adapter for chapter 3.x "TF lab" (src/chapters/l3/tflab.ts): the learner's first prediction + first fix -> recap steps + marked answers.
import { BROKEN, PAIRS, diagnose, pairKey, type Choice } from '../../chapters/l3/tflab'
import { markAnswer, type RecapStep } from './recap'

export type TflabFirst = { guess: readonly string[] | null; choice: Choice | null }
const MISSING = PAIRS.map(pairKey).filter((k) => diagnose(BROKEN)[k] === 'MISSING') // the true answer, computed from the model
const list = (keys: readonly string[]) => (keys.length ? PAIRS.map(pairKey).filter((k) => keys.includes(k)).join(', ') : '∅')

/** Steps = the chapter's predict step then its fix step; answers = the FIRST checked prediction and the FIRST fix, marked, the right one named after a wrong one. */
export function tflabRecap(first: TflabFirst, label: { predict: string; fix: string }, choiceName: (c: Choice) => string) {
  const steps: RecapStep[] = [{ id: 'predict', label: label.predict }, { id: 'fix', label: label.fix }]
  const answers: Record<string, string> = {}
  if (first.guess) answers.predict = markAnswer(list(first.guess), list(MISSING))
  if (first.choice) answers.fix = markAnswer(choiceName(first.choice), choiceName('odom'))
  return { steps, answers }
}
