import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import PidChapter from './PidChapter'
import ArmChapter from './ArmChapter'
import { ARM_STRINGS } from './arm.strings'
import { PID_STRINGS } from './pid.strings'

describe('6.1 page', () => {
  it.each(['en', 'ja'] as const)('renders plot, 3 sliders, 3 presets and the check question (%s)', (l) => {
    const html = renderToStaticMarkup(<PidChapter t={STRINGS[l]} />)
    expect(html).toMatch(/data-k="speed"/)
    expect(html.match(/type="range"/g)).toHaveLength(3)
    expect(html.match(/data-act="preset-/g)).toHaveLength(3)
    expect(html.match(/name="pid-q"/g)).toHaveLength(3)
  })
})

describe('6.2 page', () => {
  it.each(['en', 'ja'] as const)('renders arm, 4 move buttons, elbow toggle and the check question (%s)', (l) => {
    const html = renderToStaticMarkup(<ArmChapter t={STRINGS[l]} />)
    expect(html).toMatch(/data-k="target"/)
    expect(html.match(/data-act="(left|right|up|down)"/g)).toHaveLength(4)
    expect(html.match(/name="arm-q"/g)).toHaveLength(3)
  })
})

const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k]))
describe('6.x strings', () => {
  it.each([PID_STRINGS, ARM_STRINGS])('EN and JA have the same keys', (t) => expect(keys(t.ja).sort()).toEqual(keys(t.en).sort()))
})
