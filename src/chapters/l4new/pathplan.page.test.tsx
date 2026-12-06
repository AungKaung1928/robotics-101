import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import PathplanChapter, { GOAL, ROOM, START, inflation } from './PathplanChapter'
import { PATHPLAN_STRINGS } from './pathplan.strings'
import { search } from './search'

describe('pathplan page', () => {
  it('EN and JA have the same keys and lists', () => {
    const { en, ja } = PATHPLAN_STRINGS
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort())
    expect([ja.lines.length, ja.choices.length]).toEqual([en.lines.length, en.choices.length])
  })
  it('in the room A* visits fewer cells than Dijkstra, and all three find a path', () => {
    const v = (a: 'bfs' | 'dijkstra' | 'astar') => search(ROOM, START, GOAL, a, inflation)
    expect(v('astar').order.length).toBeLessThan(v('dijkstra').order.length)
    for (const a of ['bfs', 'dijkstra', 'astar'] as const) expect(v(a).path).not.toBeNull()
    expect(v('dijkstra').path!.some((c) => ROOM.blocked(c))).toBe(false)
  })
  it('renders in en and ja with readout and source', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = renderToStaticMarkup(<PathplanChapter t={STRINGS[lang]} />)
      expect(html).toContain('data-k="visited"')
      expect(html).toContain('nav2_params.yaml:153-156')
    }
  })
})
