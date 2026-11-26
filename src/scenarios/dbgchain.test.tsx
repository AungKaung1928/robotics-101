import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FAULTS } from '../chapters/l5/debug'
import { readFileSync } from 'node:fs'
import DbgChain, { flowStop, linkLook } from './DbgChain'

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
  it('scan dot: none until a break is found; then it stops mid broken link (sensor, remap) or at the node (tf)', () => {
    const all = (m: 'in' | 'out') => Object.fromEntries(FAULTS.map((g) => [g, m])) as Parameters<typeof DbgChain>[0]['mk']
    expect(flowStop(all('in'))).toBeNull()
    expect(renderToStaticMarkup(<DbgChain mk={all('in')} />)).not.toContain('dbg-flow')
    const want = { sensor: (44 + 82) / 2, remap: (98 + 138) / 2, tf: 140 + 60 / 2 } // link ends / node box in DbgChain
    for (const f of FAULTS) {
      const mk = { ...all('out'), [f]: 'found' }
      expect(flowStop(mk)).toBe(want[f])
      expect(renderToStaticMarkup(<DbgChain mk={mk} />)).toContain(`--stop:${want[f] - 44}px`)
    }
  })
  it('only the link the newest clue cleared (struck) heals with motion; one cleared earlier (out) is already solid', () => {
    const mk = { sensor: 'struck', remap: 'out', tf: 'in' } as const
    const html = renderToStaticMarkup(<DbgChain mk={mk} />)
    expect(html).toContain('class="dbg-link clear heal"')
    expect(html.match(/ heal"/g)).toHaveLength(1)
    const css = readFileSync(new URL('./dbg.css', import.meta.url), 'utf8')
    expect(css).toMatch(/\.dbg-link\.heal { animation: none; }/)
  })
  it('reduced motion: the dot rests at the stop, no run', () => {
    const css = readFileSync(new URL('./dbg.css', import.meta.url), 'utf8')
    expect(css).toMatch(/\.dbg-flow { [^}]*transform: translateX\(var\(--stop\)\)/)
    expect(css).toMatch(/prefers-reduced-motion: reduce\) { \.dbg-flow { animation: none; } }/)
  })
})
