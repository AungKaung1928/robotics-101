/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { qosReaction } from './qosmood'
import { DEFAULT_DEPTH, DEFAULT_QOS, challengeOk, connected, type Qos } from '../chapters/l5b/qos'

const view = (pub: Qos, sub: Qos, depth = DEFAULT_DEPTH) => ({ ok: challengeOk(pub, sub, depth), linked: connected(pub, sub) })
const TL: Qos = { ...DEFAULT_QOS, dur: 'transient_local' }
const BE: Qos = { ...DEFAULT_QOS, rel: 'best_effort' }

describe('5.4 mascot reaction from the QoS model', () => {
  it('cheers when both sides switch to transient local with depth 1 (late joiner gets the newest map only)', () => {
    expect(qosReaction(view(TL, DEFAULT_QOS, 1), view(TL, TL, 1))).toBe('cheer')
  })
  it('wobbles when a reliable subscriber meets a best-effort publisher (link breaks silently)', () => {
    expect(connected(BE, DEFAULT_QOS)).toBe(false)
    expect(qosReaction(view(DEFAULT_QOS, DEFAULT_QOS), view(BE, DEFAULT_QOS))).toBe('oops')
  })
  it('stays still on a change that alters neither verdict', () => {
    expect(qosReaction(view(DEFAULT_QOS, DEFAULT_QOS), view(DEFAULT_QOS, BE))).toBeNull()
  })
})

describe('5.4 the challenge line answers when it flips', () => {
  it('remounts on solved/unsolved (key) and rises when solved; unsolved stays still (it is the load state); reduced motion: still', () => {
    const rd = (u: string) => readFileSync(new URL(u, import.meta.url), 'utf8')
    expect(rd('../chapters/l5b/QosChapter.tsx')).toMatch(/<p key=\{ok \? 'ok' : 'no'\} className=\{`verdict qos-done/)
    const css = rd('./qoslate.css')
    expect(css).toMatch(/\.qos-done\.ok { animation: qos-rise /)
    expect(css).not.toMatch(/\.qos-done\.no/)
    expect(css).toMatch(/\.qos-done\.ok { animation: none; }/)
  })
})
