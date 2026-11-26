/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Every Level-5 challenge line rises in once when it flips to solved (keyed remount) and never moves while unsolved
// (the load state), like 5.4's qos-done. Reduced motion: still.
const CASES = [
  ['../chapters/l5/CiChapter.tsx', './cirun.css', 'ci'],
  ['../chapters/l5/PortChapter.tsx', './portspoke.css', 'port'],
  ['../chapters/l5b/FieldfailChapter.tsx', './fieldtrack.css', 'ff'],
  ['../chapters/l5/DebugChapter.tsx', './dbg.css', 'dbg'],
] as const
const rd = (u: string) => readFileSync(new URL(u, import.meta.url), 'utf8')

describe('Level 5 challenge solved line', () => {
  it.each(CASES)('%s: keyed by solved, rises on solved only, still under reduced motion', (tsx, css, p) => {
    expect(rd(tsx)).toMatch(new RegExp(`<p key=\\{[^}]+ \\? 'ok' : 'no'\\} className=\\{\`verdict ${p}-solved `))
    const c = rd(css)
    expect(c).toContain(`.${p}-solved.ok { animation: ${p}-solved-in `)
    expect(c).not.toContain(`.${p}-solved.no`)
    expect(c).toContain(`.${p}-solved.ok { animation: none; }`)
  })
})

describe('5.3 found line', () => {
  it('rises once when the clues leave one fault (keyed), still while several remain; reduced motion: still', () => {
    expect(rd('../chapters/l5/DebugChapter.tsx')).toMatch(/<p key=\{left\.length === 1 \? 'found' : 'searching'\} className=\{`verdict dbg-solved /)
  })
})

describe('5.5 rejected message', () => {
  it('replays a shake on every rejection (keyed by the wobble counter), in step with the box; reduced motion: still', () => {
    expect(rd('../chapters/l5b/LifecycleChapter.tsx')).toMatch(/<p key=\{wob\} className="verdict no lc-rej" data-k="rejected">/)
    const c = rd('./lifecycle.css')
    expect(c).toContain('.lc-rej { animation: lc-rej-shake ')
    expect(c).toContain('.lc-rej { animation: none; }')
  })
})

describe('5.4 link readout', () => {
  it('shakes when settings disconnect the pair (keyed by connected); connected is the load state, so it never moves; reduced motion: still', () => {
    expect(rd('../chapters/l5b/QosChapter.tsx')).toMatch(/<dd key=\{connected\(pub, sub\) \? 'on' : 'off'\} className=\{connected\(pub, sub\) \? undefined : 'qos-off'\} data-k="link">/)
    const c = rd('./qoslate.css')
    expect(c).toContain('.qos-off { animation: qos-off-shake ')
    expect(c).toContain('.qos-off { animation: none; }')
  })
})

describe('5.3 re-running a tool', () => {
  it('flashes that tool\'s existing clue line (keyed by a repeat counter) instead of doing nothing; reduced motion: still', () => {
    const tsx = rd('../chapters/l5/DebugChapter.tsx')
    expect(tsx).toMatch(/if \(used\.includes\(tool\)\) setAgain\(\(a\) => \(\{ tool, n: \(a\?\.n \?\? 0\) \+ 1 \}\)\)/)
    expect(tsx).toMatch(/className=\{again\?\.tool === tool \? 'dbg-again' : undefined\}/)
    const c = rd('./dbg.css')
    expect(c).toContain('.dbg-again { animation: dbg-again ')
    expect(c).toContain('.dbg-again { animation: none; }')
  })
})

describe('5.1 C++ ray reveal', () => {
  it('the hidden C++ ray pops in when the prediction reveals it (broken only: the unbroken load state shows it still); reduced motion: still', () => {
    expect(rd('../chapters/l5/PortChapter.tsx')).toMatch(/<dd key=\{shown \? 'shown' : 'hidden'\} className=\{broken && shown \? 'port-reveal' : undefined\} data-k="cpp">/)
    const c = rd('./portspoke.css')
    expect(c).toContain('.port-reveal { display: inline-block; animation: port-reveal ')
    expect(c).toContain('.port-reveal { animation: none; }')
  })
})
