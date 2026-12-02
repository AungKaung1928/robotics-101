import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { STRINGS } from '../i18n'
import LifecycleChapter from '../chapters/l5b/LifecycleChapter'

const stub = (matches: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(max-width: 480px)' && matches, addEventListener() {}, removeEventListener() {} }))
afterEach(() => vi.unstubAllGlobals())

describe('5.5 phone layout (ring) picked from matchMedia on first render', () => {
  it('under 480 px: lc-narrow class, 240-unit viewBox, token on the ring unconfigured box, 5 boxes 290/340 wide', () => {
    stub(true)
    const html = renderToStaticMarkup(<LifecycleChapter t={STRINGS.en} />)
    expect(html).toContain('class="side graph lc-narrow" viewBox="0 0 640 240"')
    expect(html).toMatch(/class="lc-token" data-at="unconfigured"[^>]*translate\(165px, 20px\)/)
    expect(html.match(/<rect x="\d+" y="\d+" width="290"/g)).toHaveLength(4)
    expect(html).toMatch(/<rect x="150" y="102" width="340" height="44" stroke-dasharray="6 4"/)
  })
  it('wide screen and no matchMedia (SSR): the original 170-unit row layout', () => {
    for (const set of [() => stub(false), () => vi.stubGlobal('matchMedia', undefined)]) {
      set()
      const html = renderToStaticMarkup(<LifecycleChapter t={STRINGS.en} />)
      expect(html).toContain('class="side graph" viewBox="0 0 640 170"')
      expect(html).toMatch(/class="lc-token" data-at="unconfigured"[^>]*translate\(90px, 20px\)/)
      vi.unstubAllGlobals()
    }
  })
})
