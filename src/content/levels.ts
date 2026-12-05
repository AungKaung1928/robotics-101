import type { ComponentType } from 'react'
import type { ChapterMeta } from '../anim/contract'
import { ActChapter, LEVEL0_CHAPTERS, LoopChapter, MeetChapter, MoveChapter, PipeChapter, RosChapter, ScopeChapter, SenseChapter, SimpickChapter, SimwhatChapter, ThinkChapter, ToolsChapter } from '../chapters/l0'
import { CallbackChapter, ClosestChapter, CppChapter, DecideChapter, LEVEL1_CHAPTERS, ShellChapter } from '../chapters/l1'
import { TFLAB_META, TfLabChapter, WALL_META, WallChapter } from '../chapters/l3'
import { PATROL_META, PatrolChapter } from '../chapters/l4'
import { BfsChapter, EP_CHAPTERS, LateChapter } from '../chapters/ep'
import { CiChapter, DebugChapter, LEVEL5_CHAPTERS, PortChapter } from '../chapters/l5'
import { ActionsChapter, DriveChapter, LEVEL2_CHAPTERS, MsgTypesChapter, NodesChapter, ParamsChapter, TopicsChapter, WsChapter } from '../chapters/l2'
import { FieldfailChapter, LEVEL5B_CHAPTERS, LifecycleChapter, QosChapter } from '../chapters/l5b'
import { STRINGS, type Strings } from '../i18n'
import { CHAPTER_ICON } from '../icons'
import { CHAPTERS, type ChapterId } from '../lib/route'

const existing = (level: number, ids: ChapterId[]): ChapterMeta[] =>
  ids.map((id) => ({ id, level, titleEn: STRINGS.en.chapters[id], titleJa: STRINGS.ja.chapters[id], icon: CHAPTER_ICON[id] }))

/**
 * Levels 0-5 in reading order (research curriculum, zero experience → robotics software engineer).
 * A level with no chapters shows as 'coming next' on the map (Overview.tsx).
 */
export const LEVELS: ChapterMeta[][] = [
  LEVEL0_CHAPTERS,
  LEVEL1_CHAPTERS,
  LEVEL2_CHAPTERS,
  [...existing(3, ['scan']), { ...WALL_META }, ...existing(3, ['tf']), { ...TFLAB_META }, ...existing(3, ['detect'])],
  [...existing(4, ['grid', 'costmap', 'goal']), { ...PATROL_META }, ...existing(4, ['bringup'])],
  [...LEVEL5_CHAPTERS, ...LEVEL5B_CHAPTERS],
]

/** Bodies of the new-level chapters (the 7 patrol chapters keep their own routes in App). */
export const LEVEL_BODY: Record<string, ComponentType<{ t: Strings }>> = {
  meet: MeetChapter, move: MoveChapter, sense: SenseChapter, think: ThinkChapter, act: ActChapter, simwhat: SimwhatChapter, simpick: SimpickChapter,
  loop: LoopChapter, pipe: PipeChapter, tools: ToolsChapter, ros: RosChapter, scope: ScopeChapter, decide: DecideChapter, closest: ClosestChapter, callback: CallbackChapter, cpp: CppChapter, shell: ShellChapter,
  bfs: BfsChapter, late: LateChapter, tflab: TfLabChapter, wall: WallChapter, patrol: PatrolChapter,
  nodes: NodesChapter, topics: TopicsChapter, msgtypes: MsgTypesChapter, actions: ActionsChapter, params: ParamsChapter, ws: WsChapter, drive: DriveChapter,
  port: PortChapter, ci: CiChapter, debug: DebugChapter,
  qos: QosChapter, lifecycle: LifecycleChapter, fieldfail: FieldfailChapter,
}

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

/** Map-stop letters: stop A..G = the 7 patrol chapters in map order (CHAPTERS). */
export const STOP_LETTERS = 'ABCDEFG'

/** One reading chain for ← / →: Level 0 place, 0.1 ... 0.last, Level 1 place, 1.1 ... Level 5 place ... 5.last, EP place, EP1, EP2.
 * Each item is the hash path after '#/': a level place is '?lv=N' (home, scrolled to that level), a chapter is 'N/id'. */
export function readingChain(): string[] {
  const out: string[] = []
  LEVELS.forEach((chs, n) => { out.push(`?lv=${n}`); for (const c of chs) out.push(`${n}/${c.id}`) })
  out.push('?lv=ep'); for (const c of EP_CHAPTERS) out.push(`ep/${c.id}`)
  return out
}

/** Where `hash` sits in readingChain(); home without a level = -1 (→ then opens Level 0), unknown = null. */
export function chainIndex(hash: string): number | null {
  const [path, q] = hash.replace(/^#\/?/, '').split('?')
  const chain = readingChain()
  const lv = new URLSearchParams(q ?? '').get('lv')
  if (!path) return lv === null ? -1 : (() => { const k = chain.indexOf(`?lv=${lv}`); return k < 0 ? -1 : k })()
  const segs = path.split('/')
  const id = segs.find((x) => x && !/^\d+$/.test(x) && x !== 'ep')
  const k = chain.findIndex((c) => !c.startsWith('?') && c.split('/')[1] === id)
  return k < 0 ? null : k
}

/** Page for a key press: H home; 0–5 a level's place; A–G a map stop; ← / → one step along readingChain(); anything else → null. */
export function keyPage(key: string, hash: string): string | null {
  if (key === 'h' || key === 'H') return '' // home page from anywhere
  if (/^[0-9]$/.test(key)) return Number(key) < LEVELS.length ? `?lv=${key}` : null
  const s = STOP_LETTERS.indexOf(key.toUpperCase())
  if (key.length === 1 && s >= 0) { const id = CHAPTERS[s]; const c = LEVELS.flat().find((m) => m.id === id); return c ? `${c.level}/${id}` : id }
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
