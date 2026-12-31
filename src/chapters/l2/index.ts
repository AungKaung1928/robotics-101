import type { ChapterMeta } from '../../anim/contract'
import { ACTIONS_STRINGS } from './actions.strings'
import { DRIVE_STRINGS } from './drive.strings'
import { MSGTYPES_STRINGS } from './msgtypes.strings'
import { NODES_STRINGS } from './nodes.strings'
import { PARAMS_STRINGS } from './params.strings'
import { TOPICS_STRINGS } from './topics.strings'
import { WS_STRINGS } from './ws.strings'

/** Level 2 chapters, in reading order. Lane app2 fills this on branch 'levels'. */
export const LEVEL2_CHAPTERS: ChapterMeta[] = [
  { id: 'nodes', level: 2, titleEn: NODES_STRINGS.en.title, titleJa: NODES_STRINGS.ja.title, icon: 'nodes' },
  { id: 'topics', level: 2, titleEn: TOPICS_STRINGS.en.title, titleJa: TOPICS_STRINGS.ja.title, icon: 'message' },
  { id: 'msgtypes', level: 2, titleEn: MSGTYPES_STRINGS.en.title, titleJa: MSGTYPES_STRINGS.ja.title, icon: 'message' },
  { id: 'actions', level: 2, titleEn: ACTIONS_STRINGS.en.title, titleJa: ACTIONS_STRINGS.ja.title, icon: 'goal' },
  { id: 'params', level: 2, titleEn: PARAMS_STRINGS.en.title, titleJa: PARAMS_STRINGS.ja.title, icon: 'settings' },
  { id: 'ws', level: 2, titleEn: WS_STRINGS.en.title, titleJa: WS_STRINGS.ja.title, icon: 'map' },
  { id: 'drive', level: 2, titleEn: DRIVE_STRINGS.en.title, titleJa: DRIVE_STRINGS.ja.title, icon: 'wheel' },
]

/** Chapter bodies by id; same props as the existing chapters ({ t: Strings }). */
export { default as NodesChapter } from './NodesChapter'
export { default as TopicsChapter } from './TopicsChapter'
export { default as MsgTypesChapter } from './MsgTypesChapter'
export { default as ActionsChapter } from './ActionsChapter'
export { default as ParamsChapter } from './ParamsChapter'
export { default as WsChapter } from './WsChapter'
export { default as DriveChapter } from './DriveChapter'
