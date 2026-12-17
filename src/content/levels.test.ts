import { describe, expect, it } from 'vitest'
import { LEVEL_BODY, LEVELS, TOPICS, courseNeighbour, courseNum, courseStats, isTyping, keyPage, levelPage, readingChain, readingIndex } from './levels'
import { EP_CHAPTERS } from '../chapters/ep'
import { CHAPTERS, parseRoute } from '../lib/route'
import INDEX from '../../index.html?raw'
import README from '../../README.md?raw'

describe('levelPage', () => {
  it('opens a Level 1 chapter with its number and neighbours', () => {
    const p = levelPage('#/1/closest')
    expect(p?.num).toBe('1.2')
    expect(p?.prev?.id).toBe('decide')
    expect(p?.next?.id).toBe('callback')
  })
  it('neighbours cross levels; first chapter has no prev; wrong level, unknown id, patrol chapters → null', () => {
    expect(levelPage('#/0/meet')?.prev).toBeNull()
    expect(levelPage('#/1/decide')?.prev).toBe(LEVELS[0].at(-1))
    expect(levelPage('#/1/shell')?.next?.id).toBe('nodes')
    expect(levelPage('#/2/drive')?.next?.id).toBe('scan')
    expect(levelPage('#/2/decide')).toBeNull()
    expect(levelPage('#/1/nope')).toBeNull()
    expect(levelPage('#/4/grid')).toBeNull()
  })
  it('every listed new-level chapter has a body', () => {
    for (const c of LEVELS.slice(0, 3).flat()) expect(LEVEL_BODY[c.id], c.id).toBeDefined()
  })
})

describe('readingIndex', () => {
  it('orders pages across levels; plain and level routes agree; overview is -1', () => {
    expect(readingIndex('#/1/closest')).toBe(LEVELS[0].length + 1)
    expect(readingIndex('#/scan')).toBe(readingIndex('#/3/scan'))
    expect(readingIndex('#/4/grid/7')).toBeGreaterThan(readingIndex('#/3/scan?t=0.1'))
    expect(readingIndex('#/')).toBe(-1)
  })
})

describe('Engineering Practice track', () => {
  it('#/ep/<id> opens EP chapters numbered EP1, EP2 with neighbours inside the track only', () => {
    const a = levelPage('#/ep/bfs'), b = levelPage('#/ep/late')
    expect([a?.num, a?.prev, a?.next?.id]).toEqual(['EP1', null, 'late'])
    expect([b?.num, b?.prev?.id, b?.next]).toEqual(['EP2', 'bfs', null])
    expect(levelPage('#/ep/nope')).toBeNull()
  })
  it('stays outside the numbered levels (never a prerequisite in reading order)', () => {
    expect(LEVELS.flat().some((c) => c.id === 'bfs' || c.id === 'late')).toBe(false)
    expect(readingIndex('#/ep/bfs')).toBe(-1)
  })
})

describe('courseNeighbour', () => {
  /** The page App renders for a Next link: a level chapter, or one of the 7 patrol chapters. */
  const opens = (hash: string) => levelPage(hash)?.meta.id ?? (parseRoute(hash) as { id?: string }).id

  it('Next from 0.1 visits every chapter once in course order, reaches Level 6, and Back walks it home', () => {
    const all = LEVELS.flat()
    const seen = [all[0].id]
    for (let c = courseNeighbour(all[0].id, 1); c; c = courseNeighbour(c.id, 1)) {
      expect(opens(`#/${c.level}/${c.id}`)).toBe(c.id)
      seen.push(c.id)
    }
    expect(seen).toEqual(all.map((c) => c.id))
    expect(all[all.length - 1].level).toBe(6)
    const back = [all[all.length - 1].id]
    for (let c = courseNeighbour(back[0], -1); c; c = courseNeighbour(c.id, -1)) back.push(c.id)
    expect(back.reverse()).toEqual(seen)
  })
  it('patrol chapters follow the course, not the old waypoint order', () => {
    expect(courseNeighbour('scan', 1)?.id).toBe('wall')
    expect(courseNeighbour('goal', 1)?.id).toBe('patrol')
    expect(courseNeighbour('bringup', 1)?.level).toBe(5)
    expect(courseNeighbour('nope', 1)).toBeNull()
  })
})

describe('keyPage (keyboard in App.tsx)', () => {
  it('h / H = the home page from any page', () => {
    for (const h of ['#/0/act', '#/scan', '#/', '#/ep/bfs']) { expect(keyPage('h', h)).toBe(''); expect(keyPage('H', h)).toBe('') }
  })
  it('page keys are ignored while typing in a form field', () => {
    for (const tagName of ['INPUT', 'TEXTAREA', 'SELECT']) expect(isTyping({ tagName })).toBe(true)
    expect(isTyping({ tagName: 'DIV', isContentEditable: true })).toBe(true)
    for (const tagName of ['BUTTON', 'A', 'BODY']) expect(isTyping({ tagName })).toBe(false)
    expect(isTyping(null)).toBe(false)
  })
  it('his rule: a number opens that level\'s first chapter, → keeps going across levels, never the home page', () => {
    const walk = (start: string, keys: string[]) => keys.reduce((h, k) => `#/${keyPage(k, h)}`, start)
    expect(keyPage('1', '#/')).toBe(`1/${LEVELS[1][0].id}`)
    expect(keyPage('0', '#/3/tf')).toBe(`0/${LEVELS[0][0].id}`)
    expect(walk('#/', ['2', 'ArrowRight'])).toBe(`#/2/${LEVELS[2][1].id}`) // 2.1 → 2.2
    expect(walk('#/', ['3', 'ArrowRight', 'ArrowRight'])).toBe('#/3/tf') // 3.1 → 3.2 → 3.3 The TF tree
    const l2 = LEVELS[2], last = l2[l2.length - 1]
    expect(keyPage('ArrowRight', `#/2/${last.id}`)).toBe(`3/${LEVELS[3][0].id}`) // 2.last → 3.1
    expect(keyPage('ArrowLeft', `#/3/${LEVELS[3][0].id}`)).toBe(`2/${last.id}`)
    expect(courseNum('tf')).toEqual({ level: 3, num: '3.3' })
    expect(keyPage('6', '#/')).toBe(`6/${LEVELS[6][0].id}`) // Level 6 = control and robot arms
    expect(keyPage('7', '#/')).toBeNull()
    expect(keyPage('a', '#/')).toBeNull()
  })
  it('the chain is every chapter once in course order, then Engineering Practice; it never contains the home page; ends do nothing', () => {
    const chain = readingChain()
    expect(chain.slice(0, LEVELS.flat().length)).toEqual(LEVELS.flat().map((c) => `${c.level}/${c.id}`))
    expect(chain.every((c) => c.includes('/'))).toBe(true)
    expect(keyPage('ArrowRight', `#/${chain.at(-1)}`)).toBeNull()
    expect(keyPage('ArrowLeft', `#/${chain[0]}`)).toBeNull()
    for (let k = 1; k < chain.length - 1; k++) {
      expect(keyPage('ArrowRight', `#/${chain[k]}`)).toBe(chain[k + 1])
      expect(keyPage('ArrowLeft', `#/${chain[k]}`)).toBe(chain[k - 1])
    }
  })
})

describe('home page course facts', () => {
  const n = courseStats()
  it('every counted chapter has a body and a unique id', () => {
    const ids = [...LEVELS.flat(), ...EP_CHAPTERS].map((c) => c.id)
    expect(new Set(ids).size).toBe(n.chapters)
    expect(LEVELS.every((l) => l.length > 0)).toBe(true)
    for (const id of ids) expect(id in LEVEL_BODY || (CHAPTERS as readonly string[]).includes(id), id).toBe(true)
  })
  it('every topic opens an existing chapter', () => {
    for (const [name, to] of TOPICS) expect(readingChain(), name).toContain(to)
  })
  it('README and the share metadata state the counted numbers', () => {
    expect(README).toContain(`${n.chapters} chapters (${n.levels} levels + ${n.optional} optional)`)
    for (const s of INDEX.match(/\d+ (?:free )?chapters/g) ?? ['none']) expect(s).toMatch(new RegExp(`^${n.chapters} `))
  })
})
