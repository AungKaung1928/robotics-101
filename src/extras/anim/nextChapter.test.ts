import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../content/levels'
import { nextChapterHref } from './nextChapter'

describe('nextChapterHref', () => {
  const all = [...LEVELS.entries()].flatMap(([n, chs]) => chs.map((c) => ({ n, id: c.id })))
  it('the chapter after meet is the next one in course order', () => {
    const i = all.findIndex((c) => c.id === 'meet')
    expect(nextChapterHref('meet')).toBe(`#/${all[i + 1].n}/${all[i + 1].id}`)
  })
  it('crosses a level boundary and ends at home', () => {
    expect(nextChapterHref(all.at(-1)!.id)).toBe('#/')
    expect(nextChapterHref('no-such-chapter')).toBe('#/')
  })
})
