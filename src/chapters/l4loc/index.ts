import { CALIB_STRINGS } from './calib.strings'
import { AMCL_STRINGS } from './amcl.strings'
import { ODOM_STRINGS } from './odom.strings'
export { default as OdomChapter } from './OdomChapter'
export const ODOM_META = { id: 'odom', level: 4, titleEn: ODOM_STRINGS.en.title, titleJa: ODOM_STRINGS.ja.title, icon: 'robot' } as const
export { default as AmclChapter } from './AmclChapter'
export const AMCL_META = { id: 'amcl', level: 4, titleEn: AMCL_STRINGS.en.title, titleJa: AMCL_STRINGS.ja.title, icon: 'robot' } as const
export { default as CalibChapter } from './CalibChapter'
export const CALIB_META = { id: 'calib', level: 3, titleEn: CALIB_STRINGS.en.title, titleJa: CALIB_STRINGS.ja.title, icon: 'robot' } as const
