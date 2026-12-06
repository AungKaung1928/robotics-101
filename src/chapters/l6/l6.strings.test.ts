import { describe, expect, it } from 'vitest'
import { ARM_STRINGS } from './arm.strings'
import { MOVEIT_STRINGS } from './moveit.strings'
import { PID_STRINGS } from './pid.strings'

const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k]))
const cases = { '6.1 pid': PID_STRINGS, '6.2 arm': ARM_STRINGS, '6.3 moveit': MOVEIT_STRINGS }
describe('Level 6 strings', () => {
  for (const [name, s] of Object.entries(cases))
    it(`${name}: EN and JA have the same keys, none empty`, () => {
      expect(keys(s.ja).sort()).toEqual(keys(s.en).sort())
      for (const l of [s.en, s.ja]) for (const k of keys(l)) expect(k.split('.').reduce((o: any, p) => o[p], l)).not.toBe('')
    })
})
