'use client'

import { useMemo, useState } from 'react'
import { Undo2 } from 'lucide-react'
import type { AssembleExercise } from '@/lib/types'
import {
  checkAssemble,
  seedFrom,
  shuffle,
  type CheckResult,
} from '@/lib/checker'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/tailwind'
import { Feedback, verdictOf } from '../feedback'
import type { ExerciseViewProps } from '../exercise-card'

export function AssembleExerciseView({
  exercise,
  onResult,
}: ExerciseViewProps<AssembleExercise>) {
  const bank = useMemo(() => {
    let s = shuffle(
      exercise.words.map((w, i) => ({ w, i })),
      seedFrom(exercise.id),
    )
    // не показываем слова сразу в правильном порядке
    const shown = s.map((x) => x.w).join(' ')
    if (exercise.answers.some((a) => a.join(' ') === shown))
      s = [...s].reverse()
    return s
  }, [exercise])
  const [picked, setPicked] = useState<number[]>([])
  const [result, setResult] = useState<CheckResult | null>(null)

  const order = picked.map((i) => exercise.words[i])
  const complete = picked.length === exercise.words.length

  return (
    <div>
      <p className="text-muted mb-3 text-sm">
        Значение: <span className="text-ink">{exercise.translation}</span>
      </p>
      <div
        className={cn(
          'mb-4 flex min-h-16 flex-wrap items-center gap-2 rounded-md border border-dashed px-3 py-3',
          result
            ? result.correct
              ? 'border-ok/50 bg-ok-soft'
              : 'border-err/50 bg-err-soft'
            : 'border-line-strong bg-paper',
        )}
        aria-label="Собранное предложение"
        aria-live="polite"
      >
        {picked.length === 0 && (
          <span className="text-faint text-sm">
            Нажимайте на слова ниже по порядку
          </span>
        )}
        {picked.map((i, pos) => (
          <button
            key={`${i}-${pos}`}
            type="button"
            disabled={!!result}
            onClick={() => setPicked((p) => p.filter((_, k) => k !== pos))}
            className="border-primary bg-primary text-surface h-11 rounded-md border px-3.5 font-serif text-lg transition-transform active:scale-95"
          >
            {exercise.words[i]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Слова">
        {bank.map(({ w, i }) => {
          const used = picked.includes(i)
          return (
            <button
              key={i}
              type="button"
              disabled={used || !!result}
              onClick={() => setPicked((p) => [...p, i])}
              className={cn(
                'h-11 rounded-md border px-3.5 font-serif text-lg transition-all',
                used
                  ? 'border-line bg-paper text-transparent'
                  : 'border-line-strong bg-surface text-primary hover:border-secondary active:scale-95',
              )}
            >
              {w}
            </button>
          )
        })}
      </div>
      {!result && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            disabled={!complete}
            className="flex-1 sm:flex-none"
            onClick={() => {
              const r = checkAssemble(exercise, order)
              setResult(r)
              onResult(r.correct)
            }}
          >
            Проверить
          </Button>
          <Button
            variant="secondary"
            disabled={!picked.length}
            onClick={() => setPicked((p) => p.slice(0, -1))}
          >
            <Undo2 /> Назад
          </Button>
        </div>
      )}
      {result && (
        <Feedback
          verdict={verdictOf(result)}
          message={result.message}
          answer={exercise.answers.map((a) => a.join(' ')).join(' / ')}
          explanation={exercise.explanation}
          constructionSlug={exercise.constructionSlug}
        />
      )}
    </div>
  )
}
