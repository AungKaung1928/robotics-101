import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import PathFollow from './PathFollow'
import { PATHFOLLOW_STRINGS } from './pathfollow.strings'

describe('path follow view', () => {
  it('renders goal, path length and start pose in en and ja', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = renderToStaticMarkup(<PathFollow t={STRINGS[lang]} />)
      expect(html).toContain(PATHFOLLOW_STRINGS[lang].head)
      expect(html).toContain('x 0.75 m, y 1.25 m, yaw 0°')
      expect(html).toContain('(3.25, 1.25)')
    }
  })
  it('has the same keys in en and ja', () => {
    expect(Object.keys(PATHFOLLOW_STRINGS.ja)).toEqual(Object.keys(PATHFOLLOW_STRINGS.en))
  })
})
