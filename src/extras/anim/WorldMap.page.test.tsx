import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { STRINGS } from '../../i18n'
import WorldMap from './WorldMap'
import { WORLDMAP_STRINGS as W } from './worldmap.strings'

const occupied = (html: string) => (html.match(/fill="var\(--ink, #334\)"/g) ?? []).length

describe('WorldMap page', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('opens on stop 1 with the Player, EN and JA', () => {
    expect(renderToStaticMarkup(<WorldMap t={STRINGS.en} w={W.en} />)).toContain('Stop 1 of 5')
    expect(renderToStaticMarkup(<WorldMap t={STRINGS.ja} w={W.ja} />)).toContain('停止 1 / 5')
  })
  it('reduced motion opens on the end frame with more of the map known', () => {
    const first = renderToStaticMarkup(<WorldMap t={STRINGS.en} w={W.en} />)
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    const last = renderToStaticMarkup(<WorldMap t={STRINGS.en} w={W.en} />)
    expect(last).toContain('Stop 5 of 5')
    expect(occupied(last)).toBeGreaterThan(occupied(first))
  })
})
