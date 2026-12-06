// Drop into src/ of a robotics-101 tree and run `npx vitest run src/rev-r14-numrows.test.ts`.
// Every scripts/verify.mjs row of the form { hash: '#/<lvl>/<id>', has: ['class="num"><n><', ...] } must match findChapter(id).num.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { findChapter } from './content/path'
const rows = [...readFileSync(join(__dirname, '..', 'scripts', 'verify.mjs'), 'utf8').matchAll(/hash: '#\/\d+\/([a-z0-9]+)', has: \['class="num">([\d.]+)</g)]
it('verify.mjs has numbered rows', () => expect(rows.length).toBeGreaterThan(0))
it.each(rows.map((m) => [m[1], m[2]]))('%s is numbered %s', (id, num) => expect(findChapter(id)?.num).toBe(num))
