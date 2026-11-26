import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { FAILS, correct, options } from '../chapters/l5b/fieldfail'
import { STRINGS } from '../i18n'
import FieldfailChapter from '../chapters/l5b/FieldfailChapter'
import { markerX, reaction, tileLook } from './fieldtrack'

describe('5.6 field-failure track', () => {
  it('mascot reaction follows correct() for every option of every case, one cheer per case', () => {
    FAILS.forEach((_, i) => {
      for (const p of options(i)) expect(reaction(i, p)).toBe(correct(i, p) ? 'cheer' : 'oops')
      expect(options(i).filter((p) => reaction(i, p) === 'cheer')).toHaveLength(1)
    })
  })
  it('marker x is the tile x of the current case; tiles show first-try results', () => {
    expect(FAILS.map((_, i) => markerX(i))).toEqual(FAILS.map((_, k) => 10 + k * 105))
    expect([tileLook({ a: true }, 'a'), tileLook({ a: false }, 'a'), tileLook({}, 'a')]).toEqual(['body', 'qfull', 'qslot'])
  })
  it('renders mascot, marker on case 1, no pop before any answer (en, ja)', () => {
    for (const t of [STRINGS.en, STRINGS.ja]) {
      const html = renderToStaticMarkup(<FieldfailChapter t={t} />)
      expect(html).toContain('translateX(10px)')
      expect(html).not.toContain('ff-pop')
      expect([...html.matchAll(/class="ff-num"[^>]*>(\d)</g)].map((m) => m[1]).join('')).toBe('123456')
      expect(html).toMatch(/aria-label="(Debug buddy|診断の相棒)/)
    }
  })
  it('solved card reveals cause, fix, repo line in that order; scoped to the 5.6 card; reduced motion: no reveal', () => {
    const css = readFileSync(new URL('./fieldtrack.css', import.meta.url), 'utf8')
    expect(css).not.toMatch(/\.real-project /) // the class other chapters use stays untouched
    expect(css).toMatch(/\.ff-card \[data-k="fix"\] { animation-delay: 0\.15s; }\s*\.ff-card \.src { animation-delay: 0\.3s; }/)
    expect(css).toMatch(/prefers-reduced-motion: reduce\) { \.ff-card \[data-k="cause"\], \.ff-card \[data-k="fix"\], \.ff-card \.src { animation: none; } }/)
  })
  it('card grows open (grid row 0fr -> 1fr) around the answer; reduced motion: no grow', () => {
    const css = readFileSync(new URL('./fieldtrack.css', import.meta.url), 'utf8')
    expect(css).toMatch(/@keyframes ff-grow { from { grid-template-rows: 0fr; } to { grid-template-rows: 1fr; } }/)
    expect(css).toMatch(/prefers-reduced-motion: reduce\) { \.ff-more { animation: none; } }/)
  })
  it('reduced motion: slide and pop off', () => {
    expect(readFileSync(new URL('./fieldtrack.css', import.meta.url), 'utf8')).toMatch(/prefers-reduced-motion: reduce\) { \.ff-marker { transition: none; } \.ff-pop { animation: none; } }/)
  })
})

describe('5.6 verdict answers every pick', () => {
  it('the verdict line is keyed by the pick count (replays, even on the same wrong pick) and shakes when wrong, rises when right; reduced motion: still', () => {
    const tsx = readFileSync(new URL('../chapters/l5b/FieldfailChapter.tsx', import.meta.url), 'utf8')
    expect(tsx).toMatch(/<p key=\{cheer \+ oops\} className=\{`verdict ff-verdict/)
    const css = readFileSync(new URL('./fieldtrack.css', import.meta.url), 'utf8')
    expect(css).toMatch(/\.ff-verdict\.no { animation: ff-shake /)
    expect(css).toMatch(/\.ff-verdict\.no { animation: none; }/)
    expect(css).toMatch(/\.ff-verdict\.ok { animation: none; }/)
  })
})
