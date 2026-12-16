'use client'

import { useState } from 'react'
import { Check, Eye, RotateCcw, X } from 'lucide-react'
import type { Word } from '@/lib/types'
import { reviewWord } from '@/lib/progress'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress-bar'

/** Карточки слов для интервального повторения (система Лейтнера). */
export function Flashcards({
  words,
  onDone,
}: {
  words: Word[]
  onDone: () => void
}) {
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const [score, setScore] = useState(0)
  const w = words[i]

  if (!w) {
    return (
      <div className="border-line bg-surface rounded-lg border p-8 text-center">
        <p className="eyebrow">Слова повторены</p>
        <p className="text-primary mt-2 font-serif text-4xl font-semibold">
          {score} / {words.length}
        </p>
        <p className="text-muted mt-2 text-sm">
          Вспомненные слова вернутся позже, забытые — завтра.
        </p>
        <Button className="mt-6" onClick={onDone}>
          Готово
        </Button>
      </div>
    )
  }

  const answer = (ok: boolean) => {
    reviewWord(w.id, ok)
    if (ok) setScore((n) => n + 1)
    setShown(false)
    setI((n) => n + 1)
  }

  return (
    <div className="space-y-4">
      <div className="text-muted flex items-center gap-3 text-xs">
        <span className="tabular-nums">
          {i + 1} / {words.length}
        </span>
        <ProgressBar
          value={i / words.length}
          className="flex-1"
          label="Прогресс повторения слов"
        />
      </div>
      <div className="border-line bg-surface rounded-lg border p-6 text-center sm:p-10">
        <p className="eyebrow">Вспомните значение</p>
        <p className="text-primary mt-3 font-serif text-5xl font-semibold">
          {w.stressed}
        </p>
        <p className="text-faint mt-2 text-sm">{w.originLanguage}</p>
        {shown ? (
          <div className="animate-rise border-line mt-6 border-t pt-5 text-left">
            <p className="text-ink text-[1.05rem] leading-relaxed">
              {w.meaning}
            </p>
            <p className="text-primary mt-3 font-serif text-xl italic">
              {w.example}
            </p>
          </div>
        ) : (
          <Button
            variant="secondary"
            size="lg"
            className="mt-8 w-full sm:w-auto"
            onClick={() => setShown(true)}
          >
            <Eye /> Показать ответ
          </Button>
        )}
      </div>
      {shown && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" size="lg" onClick={() => answer(false)}>
            <X /> Не вспомнил
          </Button>
          <Button size="lg" onClick={() => answer(true)}>
            <Check /> Помню
          </Button>
        </div>
      )}
      <button
        type="button"
        onClick={onDone}
        className="text-muted hover:text-primary mx-auto flex items-center gap-1 text-sm"
      >
        <RotateCcw className="size-3.5" /> Прервать
      </button>
    </div>
  )
}
