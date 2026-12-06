import type { ChapterMeta } from '../../anim/contract'
import { ARM_STRINGS } from './arm.strings'
import { MOVEIT_STRINGS } from './moveit.strings'
import { PID_STRINGS } from './pid.strings'

/** Level 6 (control and robot arms), built under l6/. */
export const LEVEL6_CHAPTERS: ChapterMeta[] = [
  { id: 'pid', level: 6, titleEn: PID_STRINGS.en.title, titleJa: PID_STRINGS.ja.title, icon: 'clock' },
  { id: 'arm', level: 6, titleEn: ARM_STRINGS.en.title, titleJa: ARM_STRINGS.ja.title, icon: 'robot' },
  { id: 'moveit', level: 6, titleEn: MOVEIT_STRINGS.en.title, titleJa: MOVEIT_STRINGS.ja.title, icon: 'goal' },
]
export { default as PidChapter } from './PidChapter'
export { default as ArmChapter } from './ArmChapter'
export { default as MoveitChapter } from './MoveitChapter'
