import { describe, expect, it } from 'vitest'
import { D0, LOST, PERIOD, beamScene } from './fieldbeam'

describe('5.6 beam scene', () => {
  it('starts straight: reading = true distance, not lost', () => {
    const s = beamScene(0)
    expect(s.yaw).toBe(0); expect(s.reading).toBeCloseTo(D0); expect(s.lost).toBe(false)
  })
  it('reading grows by 1/cos(yaw) and passes the lost limit near the end of the turn', () => {
    const s = beamScene(2.9)
    expect(s.reading).toBeCloseTo(D0 / Math.cos(s.yaw))
    expect(s.lost).toBe(true)
    expect(s.reading / D0).toBeGreaterThan(LOST)
  })
  it('loops every PERIOD seconds', () => {
    expect(beamScene(1.3 + PERIOD).yaw).toBeCloseTo(beamScene(1.3).yaw)
  })
})
