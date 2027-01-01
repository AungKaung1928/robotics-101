import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import ClosestChapter from './ClosestChapter'

it('1.2 figure: no two distance labels overlap (18-unit monospace text, 0.6 em per character)', () => {
  const html = renderToStaticMarkup(<ClosestChapter t={STRINGS.en} />)
  const labels = [...html.matchAll(/<text x="([\d.]+)" y="([\d.]+)" text-anchor="middle">([\d.]+)<\/text>/g)]
    .map(([, x, y, text]) => ({ x: +x, y: +y, w: text.length * 18 * 0.6, text }))
  expect(labels).toHaveLength(10)
  const overlaps = labels.flatMap((a, i) => labels.slice(i + 1)
    .filter((b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < 18).map((b) => `${a.text} / ${b.text}`))
  expect(overlaps).toEqual([])
})
