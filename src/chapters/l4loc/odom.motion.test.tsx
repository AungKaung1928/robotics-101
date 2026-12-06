import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { STRINGS } from '../../i18n'
import OdomChapter from './OdomChapter'

const page = (reduce: boolean) => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce') }))
  return renderToStaticMarkup(<OdomChapter t={STRINGS.en} />)
}

describe('4.2 reduced motion', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('reduce: first paint is the finished still frame, not the moving start', () => {
    expect(page(true)).not.toBe(page(false))
  })
  it('reduce: same frame on every render (nothing to animate)', () => {
    expect(page(true)).toBe(page(true))
  })
  it('l4loc.css has no CSS animation or transition', () => {
    expect(readFileSync(new URL('./l4loc.css', import.meta.url), 'utf8')).not.toMatch(/animation|transition/)
  })
})
