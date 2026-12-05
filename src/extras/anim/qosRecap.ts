// 3B host adapter for chapter 5.4 "QoS" (src/chapters/l5b/QosChapter.tsx): the settings the learner tried, in order.
import type { RecapStep } from './recap'

export type QosTry = { label: string; ok: boolean }

/** Last `max` tries, a setting repeated back to back counted once; answer = the chapter's solved / not-yet text, marked. */
export function qosRecap(log: readonly QosTry[], solved: string, notYet: string, max = 6) {
  const runs = log.filter((x, k) => k === 0 || x.label !== log[k - 1].label)
  const tail = runs.slice(-max), first = runs.length - tail.length
  const steps: RecapStep[] = tail.map((x, k) => ({ id: String(first + k), label: x.label }))
  const answers: Record<string, string> = Object.fromEntries(tail.map((x, k) => [String(first + k), x.ok ? `${solved} ✓` : `${notYet} ✗`]))
  return { steps, answers }
}
