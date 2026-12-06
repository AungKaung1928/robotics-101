import { describe, expect, it } from 'vitest'
import { CHAPTERS } from '../lib/route'
import { courseKey, DRIVE_S, DWELL_S, TOUR, tourPose } from './homeTour'

describe('home map tour', () => {
  it('visits every map stop once', () => {
    expect([...TOUR].sort()).toEqual([...CHAPTERS, 'keepout', 'pathplan'].sort())
  })
  it('stop order is strictly rising in course number', () => {
    const n = TOUR.map(courseKey)
    for (let i = 1; i < n.length; i++) {
      const [pl, pi] = n[i - 1], [l, c] = n[i]
      expect(l > pl || (l === pl && c > pi)).toBe(true)
    }
  })
})

it('4.5 keepout and 4.6 path planning sit between 4.4 costmap and 4.8 goal', () => {
  const i = TOUR.indexOf('costmap')
  expect(TOUR.slice(i, i + 4)).toEqual(['costmap', 'keepout', 'pathplan', 'goal'])
})

describe('tourPose', () => {
  const pts = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }]
  it('starts at the first stop and drives toward the second', () => {
    expect(tourPose(0, pts)).toEqual({ x: 0, y: 0, stop: 0, dwell: false })
    expect(tourPose(DRIVE_S / 2, pts).x).toBeCloseTo(2)
  })
  it('dwells at the next stop, then wraps to the first after the last', () => {
    expect(tourPose(DRIVE_S + 0.1, pts)).toMatchObject({ x: 4, y: 0, stop: 1, dwell: true })
    expect(tourPose(3 * (DRIVE_S + DWELL_S) - 0.1, pts)).toMatchObject({ x: 0, y: 0, stop: 0, dwell: true })
  })
})
