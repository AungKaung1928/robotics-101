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

Review status: G5 closed with validation limitation. Checked: `src/i18n.parity.test.ts` (keys, numbers, `code` spans)
and a second-model blind back-translation pair check of the Level 5b strings (128 same). Not checked: the independent-model
blind back-translation of Level 5b failed on the provider side (HTTP 503 on 2026-11-27 and 2026-12-03, x5 on 2026-12-03;
no response in 300 s on 2026-12-02). The fallback check came from the same model family as the drafts, so shared blind
spots are possible. Native-speaker review = backlog.
