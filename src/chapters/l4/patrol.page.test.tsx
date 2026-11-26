import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import PatrolChapter from './PatrolChapter'
import { PATROL_STRINGS } from './patrol.strings'

describe('patrol page', () => {
  it('shows the mascot with its own label in en and ja', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = renderToStaticMarkup(<PatrolChapter t={STRINGS[lang]} />)
      expect(html).toContain(`aria-label="${PATROL_STRINGS[lang].anim.mascot}"`)
    }
  })
})
