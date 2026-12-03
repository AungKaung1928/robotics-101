import { describe, expect, it } from 'vitest'
import { safeStorage } from './store'

describe('safeStorage', () => {
  it('falls back to memory when storage access throws', () => {
    const s = safeStorage(() => { throw new DOMException('blocked', 'SecurityError') })
    expect(s.getItem('k')).toBeNull()
    s.setItem('k', 'v')
    expect(s.getItem('k')).toBe('v')
  })
})
