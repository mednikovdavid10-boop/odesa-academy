'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, RotateCcw, Trophy } from 'lucide-react'
import type { Exercise } from '@/lib/types'
import { constructionBySlug } from '@/content/grammar'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress-bar'
import { ExerciseCard } from './exercise-card'

/** Серия упражнений с прогрессом и итогом. */
export function ExerciseSession({
  exercises,
  onFinish,
  onRestart,
  onExit,
  title,
}: {
  exercises: Exercise[]
  onFinish?: (score: number) => void
  onRestart?: () => void
  /** Выход из серии; если не задан — ссылка на тренажёр. */
  onExit?: () => void
  title?: string
}) {
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Record<string, boolean>>({})
  const current = exercises[index]
  const answered = current && results[current.id] !== undefined
  const finished = index >= exercises.length

  if (!exercises.length) {
    return (
      <p className="border-line bg-surface text-muted rounded-md border p-6">
        Для этого набора пока нет упражнений.
      </p>
    )
  }

  if (finished) {
    const correct = Object.values(results).filter(Boolean).length
    const missed = exercises.filter((e) => results[e.id] === false)
    const slugs = [
      ...new Set(missed.map((e) => e.constructionSlug).filter(Boolean)),
    ] as string[]
    return (
      <div className="animate-rise border-line bg-surface rounded-lg border p-6 text-center sm:p-10">
        <Trophy className="text-accent mx-auto mb-3 size-8" />
        <p className="eyebrow">Итог</p>
        <p className="text-primary mt-2 font-serif text-5xl font-semibold">
          {correct} / {exercises.length}
        </p>
        <p className="text-muted mt-2">правильных ответов с первой попытки</p>
        {slugs.length > 0 && (
          <div className="mx-auto mt-6 max-w-md text-left">
            <p className="eyebrow mb-2">Стоит повторить</p>
            <ul className="space-y-1.5">
              {slugs.map((s) => (
                <li key={s}>
                  <Link
                    href={`/grammar/${s}`}
                    className="text-accent font-semibold hover:underline"
                  >
                    {constructionBySlug[s]?.title ?? s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setIndex(0)
              setResults({})
              onRestart?.()
            }}
          >
            <RotateCcw /> Ещё раз
          </Button>
          {onExit ? (
            <Button onClick={onExit}>К тренажёру</Button>
          ) : (
            <Button asChild>
              <Link href="/practice">К тренажёру</Link>
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        {title && <p className="eyebrow shrink-0">{title}</p>}
        <ProgressBar value={index / exercises.length} label="Прогресс серии" />
        <span className="text-muted shrink-0 text-xs font-semibold">
          {index + 1}/{exercises.length}
        </span>
      </div>
      <ExerciseCard
        key={current.id}
        exercise={current}
        index={index}
        total={exercises.length}
        onAnswered={(c) => setResults((r) => ({ ...r, [current.id]: c }))}
      />
      <div className="sticky bottom-20 z-10 mt-4 flex justify-end lg:bottom-4">
        <Button
          size="lg"
          disabled={!answered}
          className="w-full shadow-[var(--shadow-soft)] sm:w-auto"
          onClick={() => {
            const next = index + 1
            setIndex(next)
            if (next >= exercises.length)
              onFinish?.(Object.values(results).filter(Boolean).length)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          {index + 1 < exercises.length ? 'Следующее' : 'Завершить'}{' '}
          <ArrowRight />
        </Button>
      </div>
    </div>
  )
}
