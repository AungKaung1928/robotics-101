import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { STRINGS } from '../../i18n'
import PidChapter from './PidChapter'
import ArmChapter from './ArmChapter'
import { ARM_STRINGS } from './arm.strings'
import { PID_STRINGS } from './pid.strings'
import MoveitChapter from './MoveitChapter'
import { MOVEIT_STRINGS } from './moveit.strings'
import { rrtConnect } from './plan'

describe('6.1 page', () => {
  it.each(['en', 'ja'] as const)('renders plot, 3 sliders, 4 presets and the check question (%s)', (l) => {
    const html = renderToStaticMarkup(<PidChapter t={STRINGS[l]} />)
    expect(html).toMatch(/data-k="speed"/)
    expect(html.match(/type="range"/g)).toHaveLength(3)
    expect(html.match(/data-act="preset-/g)).toHaveLength(4)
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
  it.each([PID_STRINGS, ARM_STRINGS, MOVEIT_STRINGS])('EN and JA have the same keys', (t) => expect(keys(t.ja).sort()).toEqual(keys(t.en).sort()))
})

describe('6.3 page', () => {
  it.each(['en', 'ja'] as const)('renders arm, box button and the check question (%s)', (l) => {
    const html = renderToStaticMarkup(<MoveitChapter t={STRINGS[l]} />)
    expect(html).toMatch(/data-act="box"/)
    expect(html.match(/name="mv-q"/g)).toHaveLength(3)
  })
  it('both box positions the page offers have a path (seed 7)', () => {
    for (const box of [{ x0: 0.9, y0: 0.6, x1: 1.3, y1: 1.1 }, { x0: 0.3, y0: 1.2, x1: 0.8, y1: 1.6 }])
      expect(rrtConnect(1, 1, { q1: 0, q2: 0.3 }, { q1: 1.5, q2: 0.3 }, box, 7).path).not.toBeNull()
  })
})
