import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ICON_NAMES, Icon } from './icons'
import { LEVELS } from './content/levels'
import { EP_CHAPTERS } from './chapters/ep'

describe('miniature icons', () => {
  it('covers the curriculum and has no unused artwork', () => {
    expect(new Set([...LEVELS.flat(), ...EP_CHAPTERS].map(c => c.icon))).toEqual(new Set(ICON_NAMES))
  })
  it.each(ICON_NAMES)('%s: named, layered and self-contained at lesson size', name => {
    const html = renderToStaticMarkup(<Icon name={name} title={name} />)
    expect(html).toContain('role="img"')
    expect(html).toContain(`<title>${name}</title>`)
    expect(html).toContain('viewBox="0 0 64 64"')
    expect(html).toContain('url(#')
    for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) expect(html).toContain(`id="${id}"`)
  })
  it('repeated decorative icons do not share paint IDs or accessible names', () => {
    const html = renderToStaticMarkup(<><Icon name="robot" /><Icon name="robot" /></>)
    const ids = [...html.matchAll(/id="([^"]+)"/g)].map(m => m[1])
    expect(new Set(ids).size).toBe(ids.length)
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2)
    expect(html).not.toContain('<title>')
  })
})
