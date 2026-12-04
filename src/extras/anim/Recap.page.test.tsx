import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import Recap from './Recap'
import { RECAP_STRINGS as R } from './recap.strings'

const steps = [{ id: 'a', label: 'Sense' }, { id: 'b', label: 'Act' }]

describe('Recap page', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('starts on the first step, Next chapter hidden until the clip ends', () => {
    const html = renderToStaticMarkup(<Recap steps={steps} answers={{ a: 'LiDAR' }} nextHref="#/0/move" r={R.en} />)
    expect(html).toContain('Your answer: LiDAR')
    expect(html).not.toContain('Next chapter')
  })
  it('reduced motion = end frame: every step, Next chapter link, no Replay', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const html = renderToStaticMarkup(<Recap steps={steps} answers={{ a: 'LiDAR' }} nextHref="#/0/move" r={R.ja} />)
    expect(html).toContain('回答なし')
    expect(html).toContain('href="#/0/move"')
    expect(html).not.toContain('もう一度')
  })
})
