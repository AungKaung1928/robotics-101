import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FAULTS } from '../chapters/l5/debug'
import DbgChain, { linkLook } from './DbgChain'

describe('5.3 chain links follow marks()', () => {
  it('in = suspect, struck/out = clear, found = broken', () => {
    expect([linkLook('in'), linkLook('struck'), linkLook('out'), linkLook('found')]).toEqual(['suspect', 'clear', 'clear', 'broken'])
  })
  it('one link per fault; only the found fault is drawn broken', () => {
    for (const f of FAULTS) {
      const mk = Object.fromEntries(FAULTS.map((g) => [g, g === f ? 'found' : 'out'])) as Parameters<typeof DbgChain>[0]['mk']
      const html = renderToStaticMarkup(<DbgChain mk={mk} />)
      expect(html.match(/data-look="broken"/g)).toHaveLength(1)
      expect(html).toContain(`data-fault="${f}" data-look="broken"`)
      for (const name of ['LiDAR', 'node', 'base', '/scan', '/cmd_vel']) expect(html).toContain(`>${name}<`)
    }
  })
})
