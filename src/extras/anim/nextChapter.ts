import { LEVELS } from '../../content/levels'

/** Href of the chapter after `id` in course order (across levels); the course home after the last one. */
export function nextChapterHref(id: string): string {
  const all = [...LEVELS.entries()].flatMap(([n, chs]) => chs.map((c) => `#/${n}/${c.id}`))
  const i = all.findIndex((h) => h.endsWith(`/${id}`))
  return i >= 0 && i + 1 < all.length ? all[i + 1] : '#/'
}
