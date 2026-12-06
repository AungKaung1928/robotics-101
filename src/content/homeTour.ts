import { courseNum } from './levels'
import { CHAPTERS, type ChapterId } from '../lib/route'

/** [level, index] of a chapter for sorting; '4.10' must come after '4.4', so not a string sort. */
export function courseKey(id: string): [number, number] {
  const c = courseNum(id)
  if (!c) throw new Error(`chapter ${id} not in LEVELS`)
  return [c.level, Number(c.num.split('.')[1])]
}

/** Home-map stops in course order, so one patrol loop walks the course. */
export const TOUR: ChapterId[] = [...CHAPTERS].sort((a, b) => {
  const [la, ia] = courseKey(a), [lb, ib] = courseKey(b)
  return la - lb || ia - ib
})
