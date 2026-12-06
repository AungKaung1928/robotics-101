import { KEEPOUT_STRINGS } from './keepout.strings'

export const KEEPOUT_META = { id: 'keepout', level: 4, titleEn: KEEPOUT_STRINGS.en.title, titleJa: KEEPOUT_STRINGS.ja.title, icon: 'goal' } as const
export { default as KeepoutChapter } from './KeepoutChapter'
