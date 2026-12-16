'use client'

import { useState } from 'react'
import type { GapExercise } from '@/lib/types'
import { checkGap, type CheckResult } from '@/lib/checker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { cn } from '@/utils/tailwind'
import { Feedback, verdictOf } from '../feedback'
import type { ExerciseViewProps } from '../exercise-card'

export function GapExerciseView({
  exercise,
  onResult,
}: ExerciseViewProps<GapExercise>) {
  const [value, setValue] = useState('')
  const [result, setResult] = useState<CheckResult | null>(null)
  const [before, after] = exercise.text.split('___')

  const submit = (v: string) => {
    const r = checkGap(exercise, v)
    setResult(r)
    onResult(r.correct)
  }

  return (
    <div>
      <p className="text-primary mb-5 font-serif text-[1.45rem] leading-relaxed">
        {before}
        <span
          className={cn(
            'mx-1 inline-block min-w-24 border-b-2 px-1 text-center',
            result
              ? result.correct
                ? 'border-ok text-ok'
                : 'border-err text-err'
              : 'border-accent text-accent',
          )}
        >
          {value || ' '}
        </span>
        {after}
      </p>
      {exercise.options ? (
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {exercise.options.map((o) => (
            <button
              key={o}
              type="button"
              disabled={!!result}
              onClick={() => setValue(o)}
              aria-pressed={value === o}
              className={cn(
                'h-12 rounded-md border px-4 font-serif text-lg transition-colors disabled:cursor-default',
                result &&
                  exercise.answers.includes(o) &&
                  'border-ok bg-ok-soft text-ok',
                result &&
                  value === o &&
                  !exercise.answers.includes(o) &&
                  'border-err bg-err-soft text-err',
                !result &&
                  value === o &&
                  'border-primary bg-paper-deep text-primary',
                !result &&
                  value !== o &&
                  'border-line-strong bg-surface text-primary hover:border-secondary',
              )}
            >
              {o}
            </button>
          ))}
        </div>
      ) : (
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={!!result}
          placeholder="Слово…"
          aria-label="Пропущенное слово"
          autoComplete="off"
        />
      )}
      {!result && (
        <Button
          className="mt-5 w-full sm:w-auto"
          disabled={!value.trim()}
          onClick={() => submit(value)}
        >
          Проверить
        </Button>
      )}
      {result && (
        <Feedback
          verdict={verdictOf(result)}
          message={result.correct ? undefined : result.message}
          answer={exercise.text.replace('___', exercise.answers[0])}
          explanation={exercise.explanation}
          constructionSlug={exercise.constructionSlug}
          details={
            exercise.whyWrong && (
              <div>
                <p className="eyebrow mb-2">
                  Почему другие варианты не подходят
                </p>
                <ul className="space-y-1.5 text-sm">
                  {Object.entries(exercise.whyWrong).map(([k, v]) => (
                    <li key={k}>
                      <b className="font-serif text-base">{k}</b> — {v}
                    </li>
                  ))}
                </ul>
              </div>
            )
          }
        />
      )}
    </div>
  )
}
