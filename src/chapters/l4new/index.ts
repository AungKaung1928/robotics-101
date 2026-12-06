import { KEEPOUT_STRINGS } from './keepout.strings'

export const KEEPOUT_META = { id: 'keepout', level: 4, titleEn: KEEPOUT_STRINGS.en.title, titleJa: KEEPOUT_STRINGS.ja.title, icon: 'goal' } as const
export { default as KeepoutChapter } from './KeepoutChapter'
import { PATHPLAN_STRINGS } from './pathplan.strings'
export const PATHPLAN_META = { id: 'pathplan', level: 4, titleEn: PATHPLAN_STRINGS.en.title, titleJa: PATHPLAN_STRINGS.ja.title, icon: 'goal' } as const
export { default as PathplanChapter } from './PathplanChapter'
