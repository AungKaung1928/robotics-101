import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { STRINGS } from '../i18n'
import Player from './Player'

const render = (t: number, autoplay = true) => renderToStaticMarkup(
  <Player t={t} setT={() => {}} end={3} events={[0, 1, 2, 3]} speed={1} autoplay={autoplay} caption="c" labels={['a', 'b', 'c', 'd']} s={STRINGS.en} />)
const motion = (reduce: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q }))

afterEach(() => vi.unstubAllGlobals())

describe('Player render', () => {
  it('reduced motion: Play disabled and not pressed, even with autoplay', () => {
    motion(true)
    const html = render(3)
    expect(html).toMatch(/<button type="button" disabled="" aria-pressed="false"><svg[^>]*><path d="M2 1L5.5[^"]*"><\/path><\/svg>Play<\/button>/)
  })
  it('motion allowed + autoplay: Play is pressed (playing) and offers Pause', () => {
    motion(false)
    expect(render(0)).toMatch(/aria-pressed="true"><svg[^>]*><path d="M2 1L4 1[^"]*"><\/path><\/svg>Pause<\/button>/)
  })
  it('rail: current step marked, earlier steps done, Next names the next step; caption is a live region', () => {
    motion(false)
    const html = render(1.2, false)
    expect(html.match(/aria-current="step"/g)).toHaveLength(1)
    expect(html.match(/data-done="true"/g)).toHaveLength(1)
    expect(html).toContain('<span class="wide">: c</span>')
    expect(html).toContain('aria-live="polite"')
  })
  it('scrubber speaks the step, not the raw time: aria-valuetext = n/total + label; no labels = none', () => {
    motion(false)
    expect(render(1.5)).toContain('aria-valuetext="2/4 b"')
    expect(render(3)).toContain('aria-valuetext="4/4 d"')
    expect(renderToStaticMarkup(<Player t={1} setT={() => {}} end={3} events={[0, 1, 3]} speed={1} caption="c" s={STRINGS.en} />)).not.toContain('aria-valuetext')
  })
  it('scrubber reaches max at the end even with a float end (qos END 9.700000000000001): max is a whole number of steps', () => {
    motion(false)
    const html = renderToStaticMarkup(<Player t={9.7 + 1e-15} setT={() => {}} end={9.7 + 1e-15} events={[0, 9.7 + 1e-15]} speed={1} caption="c" s={STRINGS.en} />)
    const a = (k: string) => html.match(new RegExp(`class="scrub[^>]* ${k}="([^"]+)"`))![1]
    // browsers snap range values in decimal on the attribute strings: max must be an exact decimal multiple of step
    const dec = (x: string, n: number) => BigInt((x.split('.')[0] ?? '0') + (x.split('.')[1] ?? '').padEnd(n, '0'))
    const n = Math.max(...[a('max'), a('step')].map((x) => (x.split('.')[1] ?? '').length))
    expect(dec(a('max'), n) % dec(a('step'), n)).toBe(0n)
    expect(a('value')).toBe(a('max'))
  })
  it('speed button only with speedLabel and motion allowed; its name says word + rate', () => {
    const sp = () => renderToStaticMarkup(<Player t={0} setT={() => {}} end={3} events={[0, 3]} speed={1} caption="c" speedLabel="Speed" s={STRINGS.en} />)
    motion(false)
    expect(sp()).toContain('aria-label="Speed 1×"><span>1×</span>')
    expect(render(0)).not.toContain('class="rate"')
    motion(true)
    expect(sp()).not.toContain('class="rate"')
  })
  it('at the end and paused, Play shows the replay arrow (Play restarts from 0); while playing the pause bars', () => {
    motion(false)
    expect(render(3, false)).toMatch(/<svg class="pp is-replay"[^>]*><path d="M8.5 5A[^"]*"><\/path><\/svg>Play</)
    expect(render(1, false)).not.toContain('is-replay')
  })
})
