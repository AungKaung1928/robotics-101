import { completesChapter } from '../../lib/completion'
import type { Mood as GuideMood } from '../../anim/Mascot'

// The existing guide robot's moods (anim/Mascot) plus 'cheering' = chapter completed (shown as happy, stronger reaction).
export type Mood = Extract<GuideMood, 'idle' | 'think' | 'happy' | 'oops'> | 'cheering'

// One observed verdict in DOM order: ok = `.verdict.ok`, k = its data-k.
export type Verdict = { ok: boolean; k: string | null }

// The latest verdict decides the mood; no verdict yet = think once the learner has interacted.
export function moodFor(verdicts: readonly Verdict[], interacted = false): Mood {
  const last = verdicts[verdicts.length - 1]
  if (!last) return interacted ? 'think' : 'idle'
  if (!last.ok) return 'oops'
  return completesChapter(last.k) ? 'cheering' : 'happy'
}
