// 3B host adapter for chapter 5.5 "Lifecycle" (src/chapters/l5b/LifecycleChapter.tsx): the executors the learner tried, in the order tried.
import type { RecapStep } from './recap'

/** Each distinct executor once, in first-tried order; answer = the chapter's own caption for its late ticks, ✓ when none is late. */
export function lifecycleRecap<E extends string>(tried: readonly E[], late: (e: E) => number, label: (e: E) => string, caption: (n: number) => string) {
  const order = [...new Set(tried)]
  const steps: RecapStep[] = order.map((e) => ({ id: e, label: label(e) }))
  const answers: Record<string, string> = Object.fromEntries(order.map((e) => [e, `${caption(late(e))} ${late(e) === 0 ? '✓' : '✗'}`]))
  return { steps, answers }
}
