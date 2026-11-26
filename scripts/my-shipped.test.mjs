import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lint } from './my-lint.mjs'

// Every Burmese string that ships must pass the same lint a fresh draft passes. Catches hand edits and
// array entries left at the wrong index after the English inserts a glossary term mid-list.
describe('shipped Burmese', () => {
  it('every shipped string passes my-lint', () => {
    const dir = mkdtempSync(join(tmpdir(), 'my-shipped-'))
    try {
      execFileSync(process.execPath, ['scripts/my-extract.mjs', join(dir, 'x.json')], { stdio: 'ignore' })
      const { items } = JSON.parse(readFileSync(join(dir, 'x.json'), 'utf8'))
      const fails = []
      for (const it of items) {
        const my = it.key.split('.').reduce((c, k) => c?.[k], JSON.parse(readFileSync(`src/i18n/my/${it.out}.json`, 'utf8')))
        if (typeof my === 'string') for (const f of lint(it.en, my, it.role).fail) fails.push(`${it.id}: ${f}`)
      }
      expect(items.length).toBeGreaterThan(1000)
      expect(fails).toEqual([])
    } finally { rmSync(dir, { recursive: true, force: true }) }
  }, 60_000)
})
