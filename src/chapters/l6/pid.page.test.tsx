import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import PidChapter from './PidChapter'

describe('6.1 page', () => {
  it.each(['en', 'ja'] as const)('renders plot, 3 sliders, 3 presets and the check question (%s)', (l) => {
    const html = renderToStaticMarkup(<PidChapter t={STRINGS[l]} />)
    expect(html).toMatch(/data-k="speed"/)
    expect(html.match(/type="range"/g)).toHaveLength(3)
    expect(html.match(/data-act="preset-/g)).toHaveLength(3)
    expect(html.match(/name="pid-q"/g)).toHaveLength(3)
  })
})
