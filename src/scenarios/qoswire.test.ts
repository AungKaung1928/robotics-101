import { describe, expect, it } from 'vitest'
import { DEFAULT_QOS, fates } from '../chapters/l5b/qos'
import { END, flight, lostOnWire } from './qosflight'

describe('5.4 wire-loss marks', () => {
  it('at the end: one x per scan the wire dropped (lost or resent), none for ok or a blocked gate', () => {
    const fs = fates(DEFAULT_QOS, DEFAULT_QOS)
    expect(fs.filter((f, k) => lostOnWire(k, f, END)).length).toBe(fs.filter((f) => f === 'lost' || f === 'resent').length)
    expect(fs.some((f) => f === 'lost' || f === 'resent')).toBe(true)
    for (const f of ['ok', 'none'] as const) expect(lostOnWire(0, f, END)).toBe(false)
  })
  it('the x appears exactly when the flying scan reaches the drop point, never before', () => {
    for (const f of ['lost', 'resent'] as const) for (let t = 0; t <= END; t += 0.01) {
      const ph = flight(3, f, t).phase
      if (ph === 'queued' || ph === 'fly') expect(lostOnWire(3, f, t)).toBe(false)
      if (ph === 'drop' || ph === 'gone') expect(lostOnWire(3, f, t)).toBe(true)
    }
  })
})
