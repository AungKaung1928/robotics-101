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

describe('5.6 params scene', () => {
  it('the file value changes but the speed the node uses never does', async () => {
    const { paramsScene, DEFAULT_SPEED } = await import('./fieldbeam')
    const yamls = new Set([0, 1.6, 3.2].map((t) => paramsScene(t).yaml))
    expect(yamls.size).toBe(3)
    for (const t of [0, 1.6, 3.2]) expect(paramsScene(t).used).toBe(DEFAULT_SPEED)
  })
})

describe('5.6 index scene', () => {
  it('clamping sends the right side (-90 deg) to ray 0 (front); wrapping keeps ray 270', async () => {
    const { indexScene } = await import('./fieldbeam')
    const s = indexScene(0)
    expect(s.asked).toBe(-90)
    expect(s.clamped).toBe(0)
    expect(s.wrapped).toBe(270)
    expect(s.wrong).toBe(true)
    expect(indexScene(3.5).wrong).toBe(false) // +15 deg: both agree
  })
})

describe('5.6 wedge + chatter scenes', () => {
  it('wedge: the robot only turns, the timer grows', async () => {
    const { wedgeScene } = await import('./fieldbeam')
    expect(wedgeScene(2).yaw).toBeGreaterThan(wedgeScene(1).yaw)
    expect(wedgeScene(5).spun).toBe(5)
  })
  it('chatter: one threshold flips at every crossing, the 1.3x margin flips once', async () => {
    const { chatterScene } = await import('./fieldbeam')
    const s = chatterScene(5.9)
    expect(s.flipsOne).toBeGreaterThanOrEqual(8)
    expect(s.flipsHyst).toBe(1)
  })
})

describe('5.6 attach scene', () => {
  it('only the attached ball collides with panda_link7', async () => {
    const { attachScene } = await import('./fieldbeam')
    expect(attachScene(1).attached).toBe(false)
    expect(attachScene(1).collide).toBe(false)
    expect(attachScene(3).attached).toBe(true)
    expect(attachScene(3).collide).toBe(true)
  })
})
