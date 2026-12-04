import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepFocus } from './keepFocus'

// No DOM in this repo's tests: small fakes for the few members keepFocus touches.
const body = { id: 'body' }
let active: unknown = body
const el = (id: string) => ({ id, tabIndex: 0, focus() { active = this } })
function setup(btn: object) {
  active = body
  vi.stubGlobal('document', { body, get activeElement() { return active } })
  vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => { cb(0); return 0 })
  keepFocus(btn as HTMLElement)
}
afterEach(() => vi.unstubAllGlobals())

describe('keepFocus', () => {
  it('focuses the button line when the button is still there (disabled itself)', () => {
    const line = el('line')
    setup({ isConnected: true, parentElement: line, closest: () => null })
    expect(active).toBe(line)
    expect(line.tabIndex).toBe(-1)
  })
  it('focuses the first enabled button in the panel when the button is gone', () => {
    const first = el('first')
    const panel = { querySelector: (q: string) => (q === 'button:not([disabled])' ? first : null) }
    setup({ isConnected: false, parentElement: null, closest: () => panel })
    expect(active).toBe(first)
  })
  it('leaves focus alone when something else already has it', () => {
    const other = el('other')
    vi.stubGlobal('document', { body, get activeElement() { return other } })
    vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => { cb(0); return 0 })
    const line = el('line')
    keepFocus({ isConnected: true, parentElement: line, closest: () => null } as unknown as HTMLElement)
    expect(line.tabIndex).toBe(0)
  })
})
