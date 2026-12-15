'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Languages } from 'lucide-react'
import type { Annotation, LibrarySegment } from '@/lib/types'
import { constructionBySlug } from '@/content/grammar'
import { wordById } from '@/content/lexicon'
import { cn } from '@/utils/tailwind'

const kindLabel: Record<Annotation['kind'], string> = {
  construction: 'Конструкция',
  word: 'Слово',
  syntax: 'Синтаксис',
  context: 'Контекст',
  yiddish: 'Идишское влияние',
}

const statusLabel: Record<LibrarySegment['status'], string> = {
  quote: 'Цитата',
  paraphrase: 'Пересказ',
  course: 'Текст курса',
}

/** Делит строку на куски, выделяя непересекающиеся фрагменты аннотаций. */
function splitText(text: string, annotations: Annotation[]) {
  const ranges: { start: number; end: number; idx: number }[] = []
  annotations.forEach((a, idx) => {
    const start = text.indexOf(a.fragment)
    if (start < 0) return
    const end = start + a.fragment.length
    if (ranges.some((r) => start < r.end && end > r.start)) return
    ranges.push({ start, end, idx })
  })
  ranges.sort((a, b) => a.start - b.start)
  const parts: { text: string; idx?: number }[] = []
  let pos = 0
  for (const r of ranges) {
    if (r.start > pos) parts.push({ text: text.slice(pos, r.start) })
    parts.push({ text: text.slice(r.start, r.end), idx: r.idx })
    pos = r.end
  }
  if (pos < text.length) parts.push({ text: text.slice(pos) })
  return parts
}

export function AnnotatedSegment({
  segment,
  n,
}: {
  segment: LibrarySegment
  n: number
}) {
  const [active, setActive] = useState<number | null>(null)
  const [showTranslation, setShowTranslation] = useState(false)
  const parts = splitText(segment.text, segment.annotations)
  const a = active !== null ? segment.annotations[active] : null

  return (
    <section className="border-line bg-surface rounded-lg border">
      <div className="border-line flex items-center justify-between gap-3 border-b px-5 py-2.5">
        <span className="eyebrow">
          Фрагмент {n} · {statusLabel[segment.status]}
        </span>
        {segment.translation && (
          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            aria-pressed={showTranslation}
            className="text-secondary hover:bg-paper hover:text-primary inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-semibold"
          >
            <Languages className="size-3.5" />{' '}
            {showTranslation ? 'Скрыть перевод' : 'На литературный'}
          </button>
        )}
      </div>
      <div className="px-5 py-5">
        <p
          className={cn(
            'text-primary font-serif text-[1.55rem] leading-[1.45]',
            segment.status === 'quote' && 'italic',
          )}
        >
          {segment.status === 'quote' && '«'}
          {parts.map((p, i) =>
            p.idx === undefined ? (
              <span key={i}>{p.text}</span>
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => setActive(active === p.idx ? null : p.idx!)}
                aria-expanded={active === p.idx}
                className={cn(
                  'marked rounded-[2px] px-0.5 transition-colors',
                  active === p.idx
                    ? 'bg-accent-soft text-accent'
                    : 'hover:bg-paper-deep',
                )}
              >
                {p.text}
              </button>
            ),
          )}
          {segment.status === 'quote' && '»'}
        </p>
        {showTranslation && segment.translation && (
          <p className="animate-rise border-line-strong text-muted mt-3 border-l-2 pl-3 text-[0.975rem]">
            {segment.translation}
          </p>
        )}
        <div
          className="mt-5 flex flex-wrap gap-2"
          role="group"
          aria-label="Пометки к фрагменту"
        >
          {segment.annotations.map((an, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(active === i ? null : i)}
              aria-pressed={active === i}
              className={cn(
                'min-h-9 rounded-md border px-3 py-1.5 text-left text-sm transition-colors',
                active === i
                  ? 'border-accent/40 bg-accent-soft text-accent'
                  : 'border-line text-secondary hover:border-secondary',
              )}
            >
              <span className="font-semibold">{kindLabel[an.kind]}:</span>{' '}
              {an.fragment}
            </button>
          ))}
        </div>
        {a && (
          <div
            className="animate-rise bg-paper mt-4 rounded-md px-4 py-3.5"
            aria-live="polite"
          >
            <p className="eyebrow mb-1">
              {kindLabel[a.kind]} · «{a.fragment}»
            </p>
            <p className="text-[0.9375rem] leading-relaxed">{a.note}</p>
            {a.constructionSlug && constructionBySlug[a.constructionSlug] && (
              <Link
                href={`/grammar/${a.constructionSlug}`}
                className="text-accent mt-2 inline-block text-sm font-semibold hover:underline"
              >
                Правило: {constructionBySlug[a.constructionSlug].title} →
              </Link>
            )}
            {a.wordId && wordById[a.wordId] && (
              <Link
                href="/dictionary"
                className="text-accent mt-2 inline-block text-sm font-semibold hover:underline"
              >
                В словаре: {wordById[a.wordId].word} →
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
