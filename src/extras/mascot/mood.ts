import { completesChapter } from '../../lib/completion'

export type Mood = 'idle' | 'thinking' | 'happy' | 'oops' | 'cheering'

// One observed verdict in DOM order: ok = `.verdict.ok`, k = its data-k.
export type Verdict = { ok: boolean; k: string | null }

// The latest verdict decides the mood; no verdict yet = thinking once the learner has interacted.
export function moodFor(verdicts: readonly Verdict[], interacted = false): Mood {
  const last = verdicts[verdicts.length - 1]
  if (!last) return interacted ? 'thinking' : 'idle'
  if (!last.ok) return 'oops'
  return completesChapter(last.k) ? 'cheering' : 'happy'
}
