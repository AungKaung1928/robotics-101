import { describe, expect, it } from 'vitest'
import { safeStorage } from '../../lib/store'
import { mascotHidden, setMascotHidden } from './prefs'

const mem = () => safeStorage(() => { throw new Error('blocked') })

describe('mascot hide toggle', () => {
  it('shown by default, remembers hide and show', () => {
    const s = mem()
    expect(mascotHidden(s)).toBe(false)
    setMascotHidden(true, s)
    expect(mascotHidden(s)).toBe(true)
    setMascotHidden(false, s)
    expect(mascotHidden(s)).toBe(false)
  })
  it('a throwing setItem (storage full) does not crash', () => {
    const s = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError') } }
    expect(() => setMascotHidden(true, s)).not.toThrow()
    expect(mascotHidden(s)).toBe(false)
  })
})
