import type { ChapterMeta } from '../../anim/contract'
import { PID_STRINGS } from './pid.strings'

/** Level 6 (control and robot arms), built under l6/. */
export const LEVEL6_CHAPTERS: ChapterMeta[] = [
  { id: 'pid', level: 6, titleEn: PID_STRINGS.en.title, titleJa: PID_STRINGS.ja.title, icon: 'clock' },
]
export { default as PidChapter } from './PidChapter'
