import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import FindIt from './FindIt'
import { PARTS, QUESTIONS } from './findit'
import { FINDIT_STRINGS } from './findit.strings'

const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k])).sort()
const holes = (x: string) => (x.match(/\{\w+\}/g) ?? []).sort()

describe('findit page', () => {
  it('EN and JA have the same keys, one question text per question, same placeholders', () => {
    const { en, ja } = FINDIT_STRINGS
    expect(keys(ja)).toEqual(keys(en))
    for (const q of QUESTIONS) {
      expect(en.q[q.id as keyof typeof en.q]).toBeTruthy()
      expect(holes(ja.why[q.id as keyof typeof ja.why])).toEqual(holes(en.why[q.id as keyof typeof en.why]))
    }
    expect(holes(ja.score)).toEqual(holes(en.score))
  })
  for (const l of ['en', 'ja'] as const) it(`${l}: first question + one list button per part, no SVG-only control`, () => {
    const html = renderToStaticMarkup(<FindIt t={STRINGS[l]} />)
    const s = FINDIT_STRINGS[l]
    expect(html).toContain(s.q.distance)
    for (const p of PARTS) expect(html).toContain(`>${s.parts[p.id]}</button>`)
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/)
    expect(html).toContain('aria-live="polite"')
  })
})
