'use client'

import { useState } from 'react'
import type { Influence, RecognizeExercise } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { influenceMeta } from '@/components/ui/confidence-badge'
import { Feedback } from '../feedback'
import { OptionList } from '../option-list'
import type { ExerciseViewProps } from '../exercise-card'

const ORDER: Influence[] = ['yiddish', 'ukrainian', 'russian', 'ambiguous']

export function RecognizeExerciseView({
  exercise,
  onResult,
}: ExerciseViewProps<RecognizeExercise>) {
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const correct = selected !== null && ORDER[selected] === exercise.answer

  return (
    <div>
      <blockquote className="border-line bg-paper text-primary mb-5 rounded-md border px-4 py-4 font-serif text-[1.45rem] leading-snug">
        «{exercise.sentence}»
      </blockquote>
      <OptionList
        serif={false}
        options={ORDER.map((i) => influenceMeta[i].label)}
        selected={selected}
        onSelect={setSelected}
        revealed={revealed}
        isCorrect={(i) => ORDER[i] === exercise.answer}
        why={(i) => exercise.why[ORDER[i]]}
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
          answer={influenceMeta[exercise.answer].label}
          explanation={exercise.explanation}
          constructionSlug={exercise.constructionSlug}
        />
      )}
    </div>
  )
}
