'use client'

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { Exercise } from '@/lib/types'
import { exerciseTypeLabel } from '@/content/exercises'
import { recordAttempt } from '@/lib/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChoiceExerciseView } from './types/choice'
import { RecognizeExerciseView } from './types/recognize'
import { TextExerciseView } from './types/text'
import { AssembleExerciseView } from './types/assemble'
import { GapExerciseView } from './types/gap'
import { ErrorExerciseView } from './types/error'

export interface ExerciseViewProps<T extends Exercise = Exercise> {
  exercise: T
  /** Сообщает результат первой проверки. */
  onResult: (correct: boolean) => void
  done: boolean
}

/**
 * Карточка упражнения: заголовок, тело по типу, запись результата в прогресс.
 * Результат записывается один раз — при первой проверке.
 */
export function ExerciseCard({
  exercise,
  onAnswered,
  index,
  total,
}: {
  exercise: Exercise
  onAnswered?: (correct: boolean) => void
  index?: number
  total?: number
}) {
  const [attempt, setAttempt] = useState(0)
  const [done, setDone] = useState(false)

  const handleResult = (correct: boolean) => {
    if (done) return
    setDone(true)
    recordAttempt({
      exerciseId: exercise.id,
      type: exercise.type,
      slug: exercise.constructionSlug,
      correct,
    })
    onAnswered?.(correct)
  }

  const props = { exercise, onResult: handleResult, done } as ExerciseViewProps

  return (
    <article
      className="border-line bg-surface rounded-lg border p-5 shadow-[var(--shadow-soft)] sm:p-6"
      aria-label="Упражнение"
    >
      <header className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="dark">{exerciseTypeLabel[exercise.type]}</Badge>
        <Badge>{'Уровень ' + exercise.level}</Badge>
        {index !== undefined && total !== undefined && (
          <span className="text-muted ml-auto text-xs font-semibold">
            {index + 1} / {total}
          </span>
        )}
      </header>
      <h3 className="text-primary mb-4 text-[1.0625rem] leading-snug font-semibold">
        {exercise.prompt}
      </h3>
      <div key={attempt}>
        {exercise.type === 'choice' && (
          <ChoiceExerciseView
            {...(props as ExerciseViewProps<typeof exercise>)}
          />
        )}
        {exercise.type === 'recognize' && (
          <RecognizeExerciseView
            {...(props as ExerciseViewProps<typeof exercise>)}
          />
        )}
        {(exercise.type === 'transform' ||
          exercise.type === 'reverse' ||
          exercise.type === 'write') && (
          <TextExerciseView
            {...(props as ExerciseViewProps<typeof exercise>)}
          />
        )}
        {exercise.type === 'assemble' && (
          <AssembleExerciseView
            {...(props as ExerciseViewProps<typeof exercise>)}
          />
        )}
        {exercise.type === 'gap' && (
          <GapExerciseView {...(props as ExerciseViewProps<typeof exercise>)} />
        )}
        {exercise.type === 'error' && (
          <ErrorExerciseView
            {...(props as ExerciseViewProps<typeof exercise>)}
          />
        )}
      </div>
      {done && (
        <div className="mt-4 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAttempt((a) => a + 1)}
          >
            <RotateCcw /> Выполнить ещё раз
          </Button>
        </div>
      )}
    </article>
  )
}
