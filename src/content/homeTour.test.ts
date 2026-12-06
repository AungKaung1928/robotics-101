import { describe, expect, it } from 'vitest'
import { CHAPTERS } from '../lib/route'
import { courseKey, TOUR } from './homeTour'

describe('home map tour', () => {
  it('visits every map stop once', () => {
    expect([...TOUR].sort()).toEqual([...CHAPTERS].sort())
  })
  it('stop order is strictly rising in course number', () => {
    const n = TOUR.map(courseKey)
    for (let i = 1; i < n.length; i++) {
      const [pl, pi] = n[i - 1], [l, c] = n[i]
      expect(l > pl || (l === pl && c > pi)).toBe(true)
    }
  })
})
