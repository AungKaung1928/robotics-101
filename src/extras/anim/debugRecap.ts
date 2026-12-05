// 3B host adapter for chapter 5.3 "Debug" (src/chapters/l5/debug.ts): the tools the learner ran, in the order run -> recap steps + the clue each one gave.
import { look, remaining, type Fault, type Tool } from '../../chapters/l5/debug'
import type { RecapStep } from './recap'

/** Steps = the learner's own tool order (a repeated tool counts once, as in the chapter's log); answer = that tool's clue for the hidden fault. */
export function debugRecap(fault: Fault, used: readonly Tool[], toolLabel: (t: Tool) => string, clueText: (key: string) => string) {
  const order = [...new Set(used)]
  const steps: RecapStep[] = order.map((t) => ({ id: t, label: toolLabel(t) }))
  const answers: Record<string, string> = Object.fromEntries(order.map((t) => [t, clueText(look(fault, t).key)]))
  return { steps, answers }
}

/** Recap shows once the clues leave exactly one fault (the learner has named it). */
export const debugDone = (fault: Fault, used: readonly Tool[]) => used.length > 0 && remaining(used.map((tool) => ({ tool, clue: look(fault, tool) }))).length === 1
