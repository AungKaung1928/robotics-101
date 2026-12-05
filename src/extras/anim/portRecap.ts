// 3B host adapter for chapter 5.1 "Port" (src/chapters/l5/PortChapter.tsx): the learner's predictions on the broken C++ port, in the order made.
import { markAnswer, type RecapStep } from './recap'

export type PortPrediction = { deg: number; half: boolean; agree: boolean; same: boolean }

/** Last `max` predictions as steps (bearing + scan layout); answer = the prediction marked against what the two ports really read. */
export function portRecap(log: readonly PortPrediction[], say: (agree: boolean) => string, max = 6) {
  const tail = log.slice(-max), first = log.length - tail.length
  const steps: RecapStep[] = tail.map((p, k) => ({ id: String(first + k), label: `${p.deg}° · ${p.half ? 'HALF' : 'LDS'}` }))
  const answers: Record<string, string> = Object.fromEntries(tail.map((p, k) => [String(first + k), markAnswer(say(p.agree), say(p.same))]))
  return { steps, answers }
}
