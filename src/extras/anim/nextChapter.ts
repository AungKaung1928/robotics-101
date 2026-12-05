import { courseNeighbour } from '../../content/levels'

/** Href of the chapter after `id` in course order, same link as the app's Next (App.tsx); the course home after the last one. */
export function nextChapterHref(id: string): string {
  const next = courseNeighbour(id, 1)
  return next ? `#/${next.level}/${next.id}` : '#/'
}
