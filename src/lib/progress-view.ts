'use client'

import { lessonById, modules, orderedLessons } from '@/content/course'
import type { Lesson } from './types'
import type { ProgressState } from './progress'

export * from './progress'

/** Прогресс по всему курсу. */
export function orderedProgress(s: ProgressState) {
  const total = orderedLessons.length
  const done = orderedLessons.filter((l) => s.completedLessons[l.id]).length
  return { total, done, ratio: total ? done / total : 0 }
}

export function moduleProgress(s: ProgressState, moduleId: string) {
  const m = modules.find((x) => x.id === moduleId)
  if (!m) return { total: 0, done: 0, ratio: 0 }
  const done = m.lessonIds.filter((id) => s.completedLessons[id]).length
  return { total: m.lessonIds.length, done, ratio: done / m.lessonIds.length }
}

/** Урок, с которого стоит продолжить: последний открытый незавершённый или первый непройденный. */
export function resumeLesson(s: ProgressState): Lesson {
  const last = s.lastLessonId ? lessonById[s.lastLessonId] : undefined
  if (last && !s.completedLessons[last.id]) return last
  return (
    orderedLessons.find((l) => !s.completedLessons[l.id]) ??
    orderedLessons[orderedLessons.length - 1]
  )
}

/** Число изученных конструкций — по завершённым грамматическим урокам. */
export function learnedConstructions(s: ProgressState): string[] {
  return orderedLessons
    .filter((l) => l.constructionSlug && s.completedLessons[l.id])
    .map((l) => l.constructionSlug!)
}
