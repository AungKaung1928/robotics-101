import { describe, expect, it } from 'vitest'
import { LEVEL_BODY, LEVELS, courseNeighbour, courseNum, isTyping, keyPage, levelPage, readingChain, readingIndex } from './levels'
import { parseRoute } from '../lib/route'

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

  it('Next from 0.1 visits every chapter once in course order, reaches Level 5, and Back walks it home', () => {
    const all = LEVELS.flat()
    const seen = [all[0].id]
    for (let c = courseNeighbour(all[0].id, 1); c; c = courseNeighbour(c.id, 1)) {
      expect(opens(`#/${c.level}/${c.id}`)).toBe(c.id)
      seen.push(c.id)
    }
    expect(seen).toEqual(all.map((c) => c.id))
    expect(all[all.length - 1].level).toBe(5)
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
  it('his rule: a number opens its level, then → walks into it: 1 → 1.1, 3 → → → 3.3, and Level N last → Level N+1', () => {
    const walk = (start: string, keys: string[]) => keys.reduce((h, k) => `#/${keyPage(k, h)}`, start)
    expect(keyPage('1', '#/0/act')).toBe('?lv=1')
    expect(walk('#/', ['1', 'ArrowRight'])).toBe(`#/1/${LEVELS[1][0].id}`)
    expect(walk('#/', ['0', 'ArrowRight'])).toBe(`#/0/${LEVELS[0][0].id}`)
    expect(walk('#/', ['3', 'ArrowRight', 'ArrowRight', 'ArrowRight'])).toBe('#/3/tf') // 3.3 The TF tree
    expect(courseNum('tf')).toEqual({ level: 3, num: '3.3' })
    const l1 = LEVELS[1], last = l1[l1.length - 1]
    expect(keyPage('ArrowRight', `#/1/${last.id}`)).toBe('?lv=2')
    expect(keyPage('ArrowLeft', `#/1/${l1[0].id}`)).toBe('?lv=1')
    expect(keyPage('ArrowRight', '#/')).toBe('?lv=0')
    expect(keyPage('6', '#/')).toBeNull()
  })
  it('the chain covers every chapter once, in course order, then Engineering Practice; ends do nothing', () => {
    const chain = readingChain(), ch = chain.filter((c) => !c.startsWith('?'))
    expect(ch.slice(0, LEVELS.flat().length)).toEqual(LEVELS.flat().map((c) => `${c.level}/${c.id}`))
    expect(chain.at(-3)).toBe('?lv=ep')
    expect(keyPage('ArrowRight', `#/${chain.at(-1)}`)).toBeNull()
    expect(keyPage('ArrowLeft', '#/?lv=0')).toBeNull()
    for (let k = 1; k < chain.length - 1; k++) {
      const h = chain[k].startsWith('?') ? `#/${chain[k]}` : `#/${chain[k]}`
      expect(keyPage('ArrowRight', h)).toBe(chain[k + 1])
      expect(keyPage('ArrowLeft', h)).toBe(chain[k - 1])
    }
  })
  it('letters a–g / A–G open map stop A–G (the 7 patrol chapters); → from a stop = the next course chapter', () => {
    expect(keyPage('a', '#/')).toBe('4/bringup')
    expect(keyPage('B', '#/0/act')).toBe('3/tf')
    expect(keyPage('ArrowRight', '#/4/bringup')).toBe('?lv=5') // 4.5 is the last of Level 4: → opens Level 5, → again 5.1
    expect(keyPage('ArrowRight', '#/3/tf')).toBe('3/tflab')
    expect(keyPage('x', '#/')).toBeNull()
    expect(keyPage('Enter', '#/')).toBeNull()
  })
})
