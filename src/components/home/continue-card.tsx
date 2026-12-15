'use client'

import Link from 'next/link'
import { ArrowRight, BookMarked, Flame, Repeat } from 'lucide-react'
import { moduleById } from '@/content/course'
import {
  dueReviews,
  learnedConstructions,
  levelInfo,
  orderedProgress,
  resumeLesson,
  streak,
  useHydrated,
  useProgress,
} from '@/lib/progress-view'
import { ProgressBar } from '@/components/ui/progress-bar'
import { buttonVariants } from '@/components/ui/button'

export function ContinueCard() {
  const s = useProgress()
  const hydrated = useHydrated()
  const lesson = resumeLesson(s)
  const mod = moduleById[lesson.moduleId]
  const course = orderedProgress(s)
  const lvl = levelInfo(s.xp)
  const learned = learnedConstructions(s).length
  const due = dueReviews(s).length
  const days = streak(s)
  const started = hydrated && (course.done > 0 || s.lastLessonId)

  return (
    <section
      aria-labelledby="continue-h"
      className="border-line bg-surface rounded-lg border shadow-[var(--shadow-soft)]"
    >
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow mb-2">
            {started ? 'Продолжить с места остановки' : 'Начните отсюда'}
          </p>
          <h2
            id="continue-h"
            className="text-primary font-serif text-[1.9rem] leading-tight font-semibold"
          >
            {lesson.title}
          </h2>
          <p className="text-muted mt-1 text-sm">
            Модуль {mod.number} · {mod.title} · {lesson.minutes} мин
          </p>
          <p className="text-ink/85 mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed">
            {lesson.summary}
          </p>
          <Link
            href={`/learn/${lesson.id}`}
            className={buttonVariants({
              size: 'lg',
              className: 'mt-5 w-full sm:w-auto',
            })}
          >
            {started ? 'Продолжить урок' : 'Начать первый урок'} <ArrowRight />
          </Link>
        </div>
        <dl className="border-line bg-line grid grid-cols-2 gap-px self-start overflow-hidden rounded-md border">
          <Stat label="Уровень" value={hydrated ? lvl.title : '—'} small />
          <Stat
            label="Курс пройден"
            value={hydrated ? `${Math.round(course.ratio * 100)}%` : '—'}
          >
            <ProgressBar
              value={hydrated ? course.ratio : 0}
              className="mt-2"
              label="Прогресс курса"
            />
          </Stat>
          <Stat
            label="Конструкций изучено"
            value={hydrated ? String(learned) : '—'}
            icon={<BookMarked className="size-3.5" />}
          />
          <Stat
            label={days > 0 ? 'Дней подряд' : 'К повторению'}
            value={hydrated ? String(days > 0 ? days : due) : '—'}
            icon={
              days > 0 ? (
                <Flame className="size-3.5" />
              ) : (
                <Repeat className="size-3.5" />
              )
            }
          />
        </dl>
      </div>
      {hydrated && due > 0 && (
        <Link
          href="/practice?mode=review"
          className="border-line bg-accent-soft/40 text-accent hover:bg-accent-soft flex min-h-12 items-center justify-between gap-3 border-t px-5 py-3 text-sm font-semibold transition-colors sm:px-7"
        >
          <span className="inline-flex items-center gap-2">
            <Repeat className="size-4" /> К повторению сегодня: {due}
          </span>
          <ArrowRight className="size-4" />
        </Link>
      )}
    </section>
  )
}

function Stat({
  label,
  value,
  small,
  icon,
  children,
}: {
  label: string
  value: string
  small?: boolean
  icon?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="bg-surface p-4">
      <dt className="text-muted flex items-center gap-1 text-xs">
        {icon}
        {label}
      </dt>
      <dd
        className={
          small
            ? 'text-primary mt-1 font-serif text-lg leading-tight font-semibold'
            : 'text-primary mt-1 font-serif text-3xl font-semibold tabular-nums'
        }
      >
        {value}
      </dd>
      {children}
    </div>
  )
}
