// 3B host adapter for chapter 5.2 "CI" (src/chapters/l5/CiChapter.tsx): every finished run, in the order run.
import { markAnswer, type RecapStep } from './recap'

export type CiRun<P extends string, G extends string> = { push: P; guess: G | 'none'; firstRed: G | 'none' }

/** Last `max` runs as steps (the push); answer = the learner's guess of the first red step, marked against the real one. */
export function ciRecap<P extends string, G extends string>(log: readonly CiRun<P, G>[], pushLabel: (p: P) => string, stepLabel: (g: G | 'none') => string, max = 6) {
  const tail = log.slice(-max), first = log.length - tail.length
  const steps: RecapStep[] = tail.map((r, k) => ({ id: String(first + k), label: pushLabel(r.push) }))
  const answers: Record<string, string> = Object.fromEntries(tail.map((r, k) => [String(first + k), markAnswer(stepLabel(r.guess), stepLabel(r.firstRed))]))
  return { steps, answers }
}
