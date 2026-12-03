# Burmese strings (generated, lane my)

One JSON file per English source table. Written by the translation pipeline, never by hand in a chapter.

| File | Source |
|---|---|
| `core.json` | `en` in `src/i18n.ts` |
| `titles.json` | chapter titles: `{ "<ChapterMeta.id>": "..." }` |
| `<dir>.<base>.<EXPORT>.json` | `src/chapters/<dir>/<base>.strings.ts`, export `<EXPORT>`, its `en` object. Example: `l0.tools.TOOLS_STRINGS.json` |

Shape: the same nested keys as the English object (arrays by index), string leaves only. Leave out any string that is not
ready: the app shows the English string in its place (`overlay` in `src/i18n.ts`). Functions (e.g. `wv.jump`) go in `templates.ts` (read by `withTemplates` in `src/i18n.ts`).

Rules checked by `src/i18n.parity.test.ts`: every key must exist in the English source (unknown key = red); numbers and
`code` spans equal the English string's; Western digits 0-9, Myanmar Unicode only (no Zawgyi).

Review status: G5 closed for v1: cross-family check incomplete (Gemini blind back-translation of l5b blocked on Google's
side 3 times: HTTP 503 on 2026-11-27 and 2026-12-03, no response in 300 s on 2026-12-02). Second-model pair check (same family as the drafts) of
the same strings: 128 same. Native-speaker review = backlog.
