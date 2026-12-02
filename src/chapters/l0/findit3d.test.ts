import { describe, expect, it } from 'vitest'
import { PARTS } from './findit'
import { PART_IDS_3D, SCAN_HEIGHT, SHAPES, chooseView, sameIdsAsSvg } from './findit3d'

describe('findit3d model', () => {
  it('has exactly the SVG part ids', () => {
    expect(sameIdsAsSvg()).toBe(true)
    expect(PART_IDS_3D.length).toBe(PARTS.length)
  })
  it('scan plane = 0.010 + 0.172 m (xacro:16 + xacro:118)', () => {
    expect(SCAN_HEIGHT).toBeCloseTo(0.182, 6)
  })
  it('wheels touch the floor and the LiDAR sits above the chassis', () => {
    for (const w of SHAPES.wheels) if (w.kind === 'cylinder') expect(w.at[2] - w.radius).toBeCloseTo(0, 6)
    const c = SHAPES.chassis[0]
    const l = SHAPES.lidar[0]
    if (c.kind !== 'box' || l.kind !== 'cylinder') throw new Error('shape kinds')
    expect(l.at[2] - l.length / 2).toBeGreaterThan(c.at[2] + c.size[2] / 2) // 8 mm gap in the xacro
  })
  it('chooseView falls back to svg', () => {
    expect(chooseView(() => null)).toBe('svg')
    expect(chooseView(() => { throw new Error('no gl') })).toBe('svg')
    expect(chooseView(() => ({}))).toBe('3d')
  })
})
