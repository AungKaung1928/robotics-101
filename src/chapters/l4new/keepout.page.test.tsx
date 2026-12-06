import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import KeepoutChapter, { EXAMPLE, plan } from './KeepoutChapter'
import { KEEPOUT_STRINGS } from './keepout.strings'

describe('keepout page', () => {
  it('EN and JA have the same keys and the same number of lines and choices', () => {
    const { en, ja } = KEEPOUT_STRINGS
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort())
    expect(ja.lines.length).toBe(en.lines.length)
    expect(ja.choices.length).toBe(en.choices.length)
  })
  it('the example zone bends the path; a full column of keepout leaves no path', () => {
    const p = plan(EXAMPLE)!
    expect(p.length).toBeGreaterThan(plan([])!.length)
    expect(plan(['3,0', '3,1', '3,2', '3,3', '3,4', '3,5'])).toBeNull()
  })
  it('renders the grid, a focusable figure and the source links in en and ja', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = renderToStaticMarkup(<KeepoutChapter t={STRINGS[lang]} />)
      expect(html).toContain('tabindex="0"')
      expect((html.match(/class="kocell lethal"/g) ?? []).length).toBe(EXAMPLE.length)
      expect(html).toContain('keepout_layer.cpp:56-87')
      expect(html).toContain(KEEPOUT_STRINGS[lang].challenge)
    }
  })
})
