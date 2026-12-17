import type { ComponentType } from 'react'
import type { ChapterMeta } from '../anim/contract'
import { ActChapter, LEVEL0_CHAPTERS, LoopChapter, MeetChapter, MoveChapter, PipeChapter, RosChapter, ScopeChapter, SenseChapter, SimpickChapter, SimwhatChapter, ThinkChapter, ToolsChapter } from '../chapters/l0'
import { CallbackChapter, ClosestChapter, CppChapter, DecideChapter, LEVEL1_CHAPTERS, ShellChapter } from '../chapters/l1'
import { TFLAB_META, TfLabChapter, WALL_META, WallChapter } from '../chapters/l3'
import { PATROL_META, PatrolChapter } from '../chapters/l4'
import { AMCL_META, AmclChapter, CALIB_META, CalibChapter, ODOM_META, OdomChapter } from '../chapters/l4loc'
import { KEEPOUT_META, KeepoutChapter, PATHPLAN_META, PathplanChapter, BT_META, BtChapter } from '../chapters/l4new'
import { BfsChapter, EP_CHAPTERS, LateChapter } from '../chapters/ep'
import { CiChapter, DebugChapter, LEVEL5_CHAPTERS, PortChapter } from '../chapters/l5'
import { ActionsChapter, DriveChapter, LEVEL2_CHAPTERS, MsgTypesChapter, NodesChapter, ParamsChapter, TopicsChapter, WsChapter } from '../chapters/l2'
import { ArmChapter, LEVEL6_CHAPTERS, MoveitChapter, PidChapter } from '../chapters/l6'
import { FieldfailChapter, LEVEL5B_CHAPTERS, LifecycleChapter, QosChapter } from '../chapters/l5b'
import { STRINGS, type Strings } from '../i18n'
import { CHAPTER_ICON } from '../icons'
import { type ChapterId } from '../lib/route'

const existing = (level: number, ids: ChapterId[]): ChapterMeta[] =>
  ids.map((id) => ({ id, level, titleEn: STRINGS.en.chapters[id], titleJa: STRINGS.ja.chapters[id], icon: CHAPTER_ICON[id] }))

/** Levels 0-6 in reading order (research curriculum, zero experience → robotics software engineer). */
export const LEVELS: ChapterMeta[][] = [
  LEVEL0_CHAPTERS,
  LEVEL1_CHAPTERS,
  LEVEL2_CHAPTERS,
  [...existing(3, ['scan']), { ...WALL_META }, ...existing(3, ['tf']), { ...TFLAB_META }, ...existing(3, ['detect']), { ...CALIB_META }],
  [...existing(4, ['grid']), { ...ODOM_META }, { ...AMCL_META }, ...existing(4, ['costmap']), { ...KEEPOUT_META }, { ...PATHPLAN_META }, { ...BT_META }, ...existing(4, ['goal']), { ...PATROL_META }, ...existing(4, ['bringup'])],
  [...LEVEL5_CHAPTERS, ...LEVEL5B_CHAPTERS],
  LEVEL6_CHAPTERS,
]

/** Bodies of the new-level chapters (the 7 patrol chapters keep their own routes in App). */
export const LEVEL_BODY: Record<string, ComponentType<{ t: Strings }>> = {
  meet: MeetChapter, move: MoveChapter, sense: SenseChapter, think: ThinkChapter, act: ActChapter, simwhat: SimwhatChapter, simpick: SimpickChapter,
  loop: LoopChapter, pipe: PipeChapter, tools: ToolsChapter, ros: RosChapter, scope: ScopeChapter, decide: DecideChapter, closest: ClosestChapter, callback: CallbackChapter, cpp: CppChapter, shell: ShellChapter,
  bfs: BfsChapter, late: LateChapter, tflab: TfLabChapter, wall: WallChapter, patrol: PatrolChapter, odom: OdomChapter, amcl: AmclChapter, calib: CalibChapter, keepout: KeepoutChapter, pathplan: PathplanChapter, bt: BtChapter,
  nodes: NodesChapter, topics: TopicsChapter, msgtypes: MsgTypesChapter, actions: ActionsChapter, params: ParamsChapter, ws: WsChapter, drive: DriveChapter,
  port: PortChapter, ci: CiChapter, debug: DebugChapter,
  qos: QosChapter, lifecycle: LifecycleChapter, fieldfail: FieldfailChapter,
  pid: PidChapter, arm: ArmChapter, moveit: MoveitChapter,
}

/** Curriculum counts shown on the home page: counted from the chapter lists, never typed in. */
export function courseStats() {
  const inLevels = LEVELS.flat().length, optional = EP_CHAPTERS.length
  return { chapters: inLevels + optional, inLevels, optional, levels: LEVELS.length }
}

/** Topics on the home page: [name, the chapter that teaches it]. Tool and method names stay in Latin script in every language. */
export const TOPICS: readonly (readonly [name: string, to: string])[] = [
  ['ROS 2', '2/nodes'], ['Gazebo', '0/simpick'], ['Python', '1/decide'], ['C++', '1/cpp'], ['LiDAR', '3/scan'], ['TF', '3/tf'],
  ['SLAM', '4/grid'], ['EKF', '4/odom'], ['AMCL', '4/amcl'], ['Nav2', '4/goal'], ['Behavior Tree', '4/bt'],
  ['QoS', '5/qos'], ['CI', '5/ci'], ['PID', '6/pid'], ['IK', '6/arm'], ['MoveIt', '6/moveit'],
]

export type LevelPage = { meta: ChapterMeta; num: string; prev: ChapterMeta | null; next: ChapterMeta | null }

/**
 * '#/1/decide' → that chapter with its number ('1.1') and its neighbours in reading order (across levels);
 * '#/ep/bfs' → 'EP1', neighbours inside Engineering Practice only; anything else → null.
 */
export function levelPage(hash: string): LevelPage | null {
  const [lv, id] = hash.replace(/^#\/?/, '').split('?')[0].split('/')
  if (lv === 'ep') {
    const j = EP_CHAPTERS.findIndex((c) => c.id === id)
    return j < 0 ? null : { meta: EP_CHAPTERS[j], num: `EP${j + 1}`, prev: EP_CHAPTERS[j - 1] ?? null, next: EP_CHAPTERS[j + 1] ?? null }
  }
  const chs = LEVELS[Number(lv)]
  const i = chs?.findIndex((c) => c.id === id && LEVEL_BODY[c.id]) ?? -1
  if (!chs || i < 0) return null
  const all = LEVELS.flat(), k = all.indexOf(chs[i])
  return { meta: chs[i], num: `${lv}.${i + 1}`, prev: all[k - 1] ?? null, next: all[k + 1] ?? null }
}

/** The chapter before (-1) or after (+1) `id` in course reading order (LEVELS.flat()), or null at either end. */
export function courseNeighbour(id: string, dir: -1 | 1): ChapterMeta | null {
  const all = LEVELS.flat(), k = all.findIndex((c) => c.id === id)
  return k < 0 ? null : all[k + dir] ?? null
}

/** Reading position of the page at `hash` across all levels (0, 1, ...); overview or unknown → -1. */
export function readingIndex(hash: string): number {
  const id = hash.replace(/^#\/?/, '').split('?')[0].split('/').find((seg) => !/^\d*$/.test(seg))
  return LEVELS.flat().findIndex((c) => c.id === id)
}

/** One reading chain for ← / →: 0.1 ... 0.last, 1.1 ... 5.last, EP1, EP2 (his rule 2026-12-05: never back to the home page in between).
 * Each item is the hash path after '#/' ('N/id', 'ep/id'). */
export function readingChain(): string[] {
  return [...LEVELS.flatMap((chs, n) => chs.map((c) => `${n}/${c.id}`)), ...EP_CHAPTERS.map((c) => `ep/${c.id}`)]
}

/** Where `hash` sits in readingChain(); the home page = -1 (→ then opens 0.1); unknown = null. */
export function chainIndex(hash: string): number | null {
  const path = hash.replace(/^#\/?/, '').split('?')[0]
  if (!path) return -1
  const id = path.split('/').find((x) => x && !/^\d+$/.test(x) && x !== 'ep')
  const k = readingChain().findIndex((c) => c.split('/')[1] === id)
  return k < 0 ? null : k
}

/** Page for a key press: H home; 0–6 that level's first chapter (2 → 2.1); ← / → one step along readingChain(); anything else → null. */
export function keyPage(key: string, hash: string): string | null {
  if (key === 'h' || key === 'H') return '' // home page from anywhere
  if (/^[0-9]$/.test(key)) { const c = LEVELS[Number(key)]?.[0]; return c ? `${key}/${c.id}` : null }
  const dir = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0
  if (!dir) return null
  const k = chainIndex(hash)
  if (k === null) return null
  return readingChain()[k + dir] ?? null
}

/** 'tf' → { level: 3, num: '3.3' }: the course number of any chapter id (patrol chapters included); unknown → null. */
export function courseNum(id: string): { level: number; num: string } | null {
  for (let n = 0; n < LEVELS.length; n++) { const i = LEVELS[n].findIndex((c) => c.id === id); if (i >= 0) return { level: n, num: `${n}.${i + 1}` } }
  return null
}

/** True while the learner types (or picks) in a form field: page keys must not fire there. */
export const isTyping = (el: { tagName?: string; isContentEditable?: boolean } | null) =>
  !!el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName ?? '') || !!el.isContentEditable)
