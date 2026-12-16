'use client'

import { useState } from 'react'
import { exerciseById } from '@/content/exercises'
import { ExerciseCard } from '@/components/exercises/exercise-card'

/** Упражнения внутри урока: все сразу, каждое со своей проверкой. */
export function LessonExercises({ ids }: { ids: string[] }) {
  const list = ids.map((id) => exerciseById[id]).filter(Boolean)
  const [solved, setSolved] = useState(0)
  if (!list.length) return null
  return (
    <div className="space-y-5">
      <p className="text-muted text-sm">
        Решено: {solved} из {list.length}. Результаты сохраняются в профиле и
        влияют на «слабые темы».
      </p>
      {list.map((ex, i) => (
        <ExerciseCard
          key={ex.id}
          exercise={ex}
          index={i}
          total={list.length}
          onAnswered={() => setSolved((n) => n + 1)}
        />
      ))}
    </div>
  )
}
