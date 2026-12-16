'use client'

import { useMemo, useState } from 'react'
import type { ChoiceExercise } from '@/lib/types'
import { seedFrom, shuffle } from '@/lib/checker'
import { Button } from '@/components/ui/button'
import { Feedback } from '../feedback'
import { OptionList } from '../option-list'
import type { ExerciseViewProps } from '../exercise-card'

export function ChoiceExerciseView({
  exercise,
  onResult,
}: ExerciseViewProps<ChoiceExercise>) {
  const options = useMemo(
    () => shuffle(exercise.options, seedFrom(exercise.id)),
    [exercise],
  )
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const correct = selected !== null && options[selected].correct
  const right = options.find((o) => o.correct)

  return (
    <div>
      {exercise.context && (
        <p className="border-accent/50 text-secondary mb-4 border-l-2 pl-3 font-serif text-lg italic">
          {exercise.context}
        </p>
      )}
      <OptionList
        options={options.map((o) => o.text)}
        selected={selected}
        onSelect={setSelected}
        revealed={revealed}
        isCorrect={(i) => options[i].correct}
        why={(i) => options[i].why}
      />
      {!revealed ? (
        <Button
          className="mt-5 w-full sm:w-auto"
          disabled={selected === null}
          onClick={() => {
            setRevealed(true)
            onResult(correct)
          }}
        >
          Проверить
        </Button>
      ) : (
        <Feedback
          verdict={correct ? 'correct' : 'wrong'}
          answer={right?.text}
          explanation={exercise.explanation}
          constructionSlug={exercise.constructionSlug}
          details={
            <p className="text-muted text-sm">
              Пояснения к каждому варианту — под ним в списке выше.
            </p>
          }
        />
      )}
    </div>
  )
}
