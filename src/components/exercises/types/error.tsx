'use client'

import { useState } from 'react'
import type { ErrorExercise } from '@/lib/types'
import { checkError, type CheckResult } from '@/lib/checker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { cn } from '@/utils/tailwind'
import { Feedback, verdictOf } from '../feedback'
import type { ExerciseViewProps } from '../exercise-card'

export function ErrorExerciseView({
  exercise,
  onResult,
}: ExerciseViewProps<ErrorExercise>) {
  const [selected, setSelected] = useState<number | null>(null)
  const [fix, setFix] = useState('')
  const [result, setResult] = useState<CheckResult | null>(null)

  return (
    <div>
      <p className="text-muted mb-2 text-sm">
        1. Нажмите на фрагмент с ошибкой.
      </p>
      <p className="mb-5 flex flex-wrap gap-x-1 gap-y-2 font-serif text-[1.4rem] leading-snug">
        {exercise.segments.map((seg, i) => (
          <button
            key={i}
            type="button"
            disabled={!!result}
            onClick={() => {
              setSelected(i)
              setFix(seg)
            }}
            aria-pressed={selected === i}
            className={cn(
              'rounded px-1.5 py-0.5 text-left transition-colors disabled:cursor-default',
              result &&
                i === exercise.wrongIndex &&
                'bg-err-soft text-err line-through decoration-1',
              !result &&
                selected === i &&
                'bg-accent-soft text-accent underline decoration-wavy underline-offset-4',
              !result && selected !== i && 'text-primary hover:bg-paper-deep',
            )}
          >
            {seg}
          </button>
        ))}
      </p>
      <label
        htmlFor={`fix-${exercise.id}`}
        className="text-muted mb-2 block text-sm"
      >
        2. Исправьте выбранный фрагмент.
      </label>
      <Input
        id={`fix-${exercise.id}`}
        value={fix}
        disabled={selected === null || !!result}
        onChange={(e) => setFix(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      {!result && (
        <Button
          className="mt-5 w-full sm:w-auto"
          disabled={selected === null}
          onClick={() => {
            const r = checkError(exercise, selected, fix)
            setResult(r)
            onResult(r.correct)
          }}
        >
          Проверить
        </Button>
      )}
      {result && (
        <Feedback
          verdict={verdictOf(result)}
          message={result.message}
          answer={exercise.segments
            .map((s, i) =>
              i === exercise.wrongIndex ? exercise.correction : s,
            )
            .join(' ')}
          explanation={exercise.explanation}
          constructionSlug={exercise.constructionSlug}
        />
      )}
    </div>
  )
}
