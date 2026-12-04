// A chapter is completed only by its own check or challenge verdict. Per-step verdicts
// (fieldfail 'verdict', debug 'named', port 'same', ci 'predict') and side quizzes
// (find-it, spin) also render .verdict.ok and must not complete it.
export const COMPLETING_KINDS = ['check', 'challenge'] as const

export function completesChapter(dataK: string | null): boolean {
  return dataK !== null && (COMPLETING_KINDS as readonly string[]).includes(dataK)
}
