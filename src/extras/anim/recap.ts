// 3B chapter recap clip: replays the chapter's steps in chapter order with the learner's own answers.
export type RecapStep = { id: string; label: string }
export type RecapBeat = RecapStep & { answer: string | null; startMs: number; endMs: number }

export const RECAP_MS = 6000

/** Equal beats over `totalMs`, in chapter step order (never answer order); unanswered steps show answer null. */
export function recapBeats(steps: RecapStep[], answers: Record<string, string>, totalMs = RECAP_MS): RecapBeat[] {
  if (steps.length === 0) return []
  const beat = totalMs / steps.length
  return steps.map((s, i) => ({
    ...s,
    answer: Object.prototype.hasOwnProperty.call(answers, s.id) ? answers[s.id] : null,
    startMs: Math.round(i * beat),
    endMs: Math.round((i + 1) * beat),
  }))
}

/** Beat shown at time `ms`; the last beat holds after the end (reduced motion = end frame). */
export function beatAt(beats: RecapBeat[], ms: number): number {
  if (beats.length === 0) return -1
  const i = beats.findIndex((b) => ms < b.endMs)
  return i === -1 ? beats.length - 1 : Math.max(0, i)
}

/** Learner's first pick with its mark; a wrong pick also names the right one (symbols only: same in EN/JA/MY, no new strings). */
export const markAnswer = (pick: string, right: string) => (pick === right ? `${pick} ✓` : `${pick} ✗ → ${right} ✓`)
