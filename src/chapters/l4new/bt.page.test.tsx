import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import BtChapter, { runTree } from './BtChapter'
import { BT_STRINGS } from './bt.strings'

describe('bt page', () => {
  it('EN and JA have the same keys and lists', () => {
    const { en, ja } = BT_STRINGS
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort())
    expect([ja.lines.length, ja.choices.length]).toEqual([en.lines.length, en.choices.length])
  })
  it('blocked path: FollowPath fails, ClearEntireCostmap runs, the retry succeeds', () => {
    const tr = runTree(true)
    expect(tr.map(([id]) => id)).toEqual(['ComputePathToPose', 'FollowPath', 'NavigateWithReplanning', 'ClearEntireCostmap', 'ComputePathToPose', 'FollowPath', 'NavigateWithReplanning', 'NavigateRecovery'])
    expect(tr[1][1]).toBe('FAILURE')
    expect(tr[tr.length - 1][1]).toBe('SUCCESS')
    expect(runTree(false).map(([id]) => id)).not.toContain('ClearEntireCostmap')
  })
  it('renders a focusable tree with source links in en and ja', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = renderToStaticMarkup(<BtChapter t={STRINGS[lang]} />)
      expect(html).toContain('tabindex="0"')
      expect(html).toContain('data-k="btresult"')
      expect(html).toContain('nav2_params.yaml:11-13')
    }
  })
})
