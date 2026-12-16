'use client'

import { useState } from 'react'
import type {
  ReverseExercise,
  TransformExercise,
  WriteExercise,
} from '@/lib/types'
import {
  checkReverse,
  checkTransform,
  checkWrite,
  type CheckResult,
} from '@/lib/checker'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/field'
import { Feedback, PatternList, verdictOf } from '../feedback'
import type { ExerciseViewProps } from '../exercise-card'

type TextExercise = TransformExercise | ReverseExercise | WriteExercise

/** Трансформация, обратная трансформация и свободное письмо. */
export function TextExerciseView({
  exercise,
  onResult,
}: ExerciseViewProps<TextExercise>) {
  const [value, setValue] = useState('')
  const [result, setResult] = useState<CheckResult | null>(null)
  const [checks, setChecks] = useState(0)

  const check = () => {
    const r =
      exercise.type === 'transform'
        ? checkTransform(exercise, value)
        : exercise.type === 'reverse'
          ? checkReverse(exercise, value)
          : checkWrite(exercise, value)
    setResult(r)
    if (checks === 0) onResult(r.correct)
    setChecks((c) => c + 1)
  }

  const source =
    exercise.type === 'write' ? exercise.situation : exercise.source
  const label =
    exercise.type === 'transform'
      ? 'Исходная фраза'
      : exercise.type === 'reverse'
        ? 'Характерная фраза'
        : 'Ситуация'
  const answers =
    exercise.type === 'write' ? exercise.samples : exercise.answers

  return (
    <div>
      <div className="border-line bg-paper mb-4 rounded-md border px-4 py-3">
        <p className="eyebrow mb-1">{label}</p>
        <p
          className={
            exercise.type === 'write'
              ? 'leading-relaxed'
              : 'text-primary font-serif text-[1.35rem] leading-snug'
          }
        >
          {source}
        </p>
      </div>
      <label
        htmlFor={`ans-${exercise.id}`}
        className="text-secondary mb-2 block text-sm font-semibold"
      >
        Ваш ответ
      </label>
      <Textarea
        id={`ans-${exercise.id}`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={exercise.type === 'write' ? 4 : 2}
        placeholder={
          exercise.type === 'reverse'
            ? 'Литературный вариант…'
            : 'Напишите фразу…'
        }
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && value.trim())
            check()
        }}
      />
      {exercise.type === 'write' && (
        <p className="text-muted mt-2 text-sm">
          Используйте минимум {exercise.minMatches} из{' '}
          {exercise.patterns.length} конструкций:{' '}
          {exercise.patterns.map((p) => p.label).join(', ')}.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          onClick={check}
          disabled={!value.trim()}
          className="w-full sm:w-auto"
        >
          {checks ? 'Проверить снова' : 'Проверить'}
        </Button>
      </div>
      {result && (
        <Feedback
          verdict={verdictOf(result)}
          message={result.message}
          answer={
            <ul className="space-y-1">
              {answers.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          }
          explanation={exercise.explanation}
          constructionSlug={exercise.constructionSlug}
          details={
            <>
              <PatternList result={result} />
              <p className="text-muted text-xs leading-relaxed">
                Проверка свободного ответа идёт по признакам конструкции, а не
                по точному совпадению. Если вы уверены в своём варианте,
                сравните его с эталоном или разберите у преподавателя.
              </p>
            </>
          }
        />
      )}
    </div>
  )
}
