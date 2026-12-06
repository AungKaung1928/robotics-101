import { describe, expect, it } from 'vitest'
import { PID_STRINGS } from './pid.strings'

const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k]))
describe('6.1 strings', () => {
  it('EN and JA have the same keys, none empty', () => {
    expect(keys(PID_STRINGS.ja).sort()).toEqual(keys(PID_STRINGS.en).sort())
    for (const l of [PID_STRINGS.en, PID_STRINGS.ja]) for (const k of keys(l)) expect(k.split('.').reduce((o: any, p) => o[p], l)).not.toBe('')
  })
})
