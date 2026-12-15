'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from 'lucide-react'
import type { Lesson } from '@/lib/types'
import {
  completeLesson,
  setLastLesson,
  useHydrated,
  useProgress,
  XP,
} from '@/lib/progress'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/utils/tailwind'

/** Отмечает урок как открытый (для «Продолжить обучение»). */
export function LessonTracker({ lessonId }: { lessonId: string }) {
  useEffect(() => {
    setLastLesson(lessonId)
  }, [lessonId])
  return null
}

export function LessonStatus({ lessonId }: { lessonId: string }) {
  const s = useProgress()
  const hydrated = useHydrated()
  if (!hydrated || !s.completedLessons[lessonId]) return null
  return (
    <span className="text-ok inline-flex items-center gap-1 text-xs font-semibold">
      <CheckCircle2 className="size-3.5" /> Пройден
    </span>
  )
}

export function LessonFooter({
  lesson,
  prev,
  next,
}: {
  lesson: Lesson
  prev?: { id: string; title: string }
  next?: { id: string; title: string }
}) {
  const s = useProgress()
  const hydrated = useHydrated()
  const done = hydrated && Boolean(s.completedLessons[lesson.id])

  return (
    <div className="space-y-6">
      <div className="border-line bg-surface rounded-lg border p-5 text-center sm:p-6">
        {done ? (
          <>
            <CheckCircle2 className="text-ok mx-auto mb-2 size-7" />
            <p className="text-primary font-serif text-2xl font-semibold">
              Урок пройден
            </p>
            <p className="text-muted mt-1 text-sm">
              Изученные конструкции добавлены в интервальное повторение.
            </p>
          </>
        ) : (
          <>
            <p className="text-primary font-serif text-2xl font-semibold">
              Закончили читать?
            </p>
            <p className="text-muted mt-1 text-sm">
              Отметьте урок пройденным: +{XP.lesson} XP, конструкции попадут в
              повторение.
            </p>
            <Button
              className="mt-4 w-full sm:w-auto"
              size="lg"
              onClick={() =>
                completeLesson(
                  lesson.id,
                  lesson.teaches ??
                    (lesson.constructionSlug ? [lesson.constructionSlug] : []),
                )
              }
              disabled={!hydrated}
            >
              <Check /> Завершить урок
            </Button>
          </>
        )}
      </div>
      <nav aria-label="Соседние уроки" className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/learn/${prev.id}`}
            className="group border-line bg-surface hover:border-secondary rounded-lg border p-4 transition-colors"
          >
            <span className="eyebrow flex items-center gap-1">
              <ArrowLeft className="size-3" /> Назад
            </span>
            <span className="text-primary mt-1 block font-serif text-lg leading-snug">
              {prev.title}
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link
            href={`/learn/${next.id}`}
            className={cn(
              'group rounded-lg border p-4 text-right transition-colors',
              done
                ? 'border-primary bg-primary text-surface hover:bg-primary-hover'
                : 'border-line bg-surface hover:border-secondary',
            )}
          >
            <span
              className={cn(
                'eyebrow flex items-center justify-end gap-1',
                done && 'text-surface/70!',
              )}
            >
              Дальше <ArrowRight className="size-3" />
            </span>
            <span
              className={cn(
                'mt-1 block font-serif text-lg leading-snug',
                done ? 'text-surface' : 'text-primary',
              )}
            >
              {next.title}
            </span>
          </Link>
        )}
        {!next && (
          <Link
            href="/practice"
            className={buttonVariants({
              variant: 'accent',
              size: 'lg',
              className: 'w-full',
            })}
          >
            Курс окончен — к тренажёру <ArrowRight />
          </Link>
        )}
      </nav>
    </div>
  )
}
