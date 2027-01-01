import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import LateChapter from './LateChapter'

it('EP2 timeline: the robot label has room for Burmese signs below it (0.52 em of the 22-unit text, measured in Chrome)', () => {
  const html = renderToStaticMarkup(<LateChapter t={STRINGS.en} />)
  const height = +html.match(/class="ep-late" viewBox="0 0 [\d.]+ ([\d.]+)"/)![1]
  const label = +html.match(/<text x="20" y="([\d.]+)">robot \(arrived\)/)![1]
  expect(height - label).toBeGreaterThanOrEqual(0.52 * 22)
})
