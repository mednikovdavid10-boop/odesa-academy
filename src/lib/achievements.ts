import { modules } from '@/content/course'
import { accuracy, streak, type ProgressState } from './progress'

export interface Achievement {
  id: string
  title: string
  description: string
  earned: (s: ProgressState) => boolean
}

const grammar = modules.find((m) => m.id === 'm2')!

export const achievements: Achievement[] = [
  {
    id: 'first-lesson',
    title: 'Первая страница',
    description: 'Завершите первый урок.',
    earned: (s) => Object.keys(s.completedLessons).length >= 1,
  },
  {
    id: 'five-lessons',
    title: 'Постоянный читатель',
    description: 'Завершите пять уроков.',
    earned: (s) => Object.keys(s.completedLessons).length >= 5,
  },
  {
    id: 'grammar-module',
    title: 'Грамматист',
    description: 'Пройдите весь модуль «Грамматика».',
    earned: (s) => grammar.lessonIds.every((id) => s.completedLessons[id]),
  },
  {
    id: 'ten-correct',
    title: 'Верная рука',
    description: 'Выполните правильно 10 упражнений.',
    earned: (s) => s.attempts.filter((a) => a.correct).length >= 10,
  },
  {
    id: 'all-types',
    title: 'Восемь дорог',
    description: 'Попробуйте все восемь типов упражнений.',
    earned: (s) => new Set(s.attempts.map((a) => a.type)).size >= 8,
  },
  {
    id: 'accurate',
    title: 'Точный глаз',
    description: 'Точность выше 85 % при 20+ ответах.',
    earned: (s) => s.attempts.length >= 20 && (accuracy(s) ?? 0) >= 0.85,
  },
  {
    id: 'streak-7',
    title: 'Неделя без пропусков',
    description: 'Занимайтесь 7 дней подряд.',
    earned: (s) => streak(s) >= 7,
  },
  {
    id: 'collector',
    title: 'Собиратель слов',
    description: 'Добавьте 10 слов в избранное.',
    earned: (s) => s.favorites.length >= 10,
  },
  {
    id: 'tutor',
    title: 'Разговор с преподавателем',
    description: 'Проверьте три собственных предложения.',
    earned: (s) => s.tutorChecks >= 3,
  },
]
