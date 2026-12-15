'use client'

import { Star } from 'lucide-react'
import type { Word } from '@/lib/types'
import { registerLabel, wordCategoryLabel } from '@/content/lexicon'
import { sourceById } from '@/content/sources'
import { toggleFavorite } from '@/lib/progress'
import { ConfidenceBadge } from '@/components/ui/confidence-badge'
import { cn } from '@/utils/tailwind'

export function FavoriteButton({
  id,
  active,
  label,
}: {
  id: string
  active: boolean
  label: string
}) {
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(id)}
      aria-pressed={active}
      aria-label={
        active
          ? `Убрать «${label}» из избранного`
          : `Добавить «${label}» в избранное`
      }
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-md border transition-colors',
        active
          ? 'border-accent/40 bg-accent-soft text-accent'
          : 'border-line text-faint hover:border-secondary hover:text-secondary',
      )}
    >
      <Star className={cn('size-5', active && 'fill-current')} />
    </button>
  )
}

export function WordCard({
  w,
  favorite,
  compact,
}: {
  w: Word
  favorite: boolean
  compact: boolean
}) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-primary font-serif text-xl font-semibold">
              {w.stressed}
            </span>
            <span className="text-faint text-xs">{w.originLanguage}</span>
          </p>
          <p className="text-muted truncate text-sm">{w.meaning}</p>
        </div>
        <ConfidenceBadge
          value={w.confidence}
          className="hidden sm:inline-flex"
        />
        <FavoriteButton id={w.id} active={favorite} label={w.word} />
      </div>
    )
  }
  return (
    <article className="border-line bg-surface rounded-lg border p-5 sm:p-6">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-primary font-serif text-[1.8rem] leading-none font-semibold">
            {w.stressed}
          </h3>
          {w.transcription && (
            <p className="text-secondary mt-1.5 font-mono text-sm">
              [{w.transcription}]
            </p>
          )}
          <p className="mt-2 flex flex-wrap gap-1.5">
            <ConfidenceBadge value={w.confidence} />
            <span className="border-line text-secondary rounded-sm border px-2 py-0.5 text-[0.6875rem] font-semibold">
              {wordCategoryLabel[w.category]}
            </span>
            <span className="border-line text-secondary rounded-sm border px-2 py-0.5 text-[0.6875rem] font-semibold">
              {registerLabel[w.register]}
            </span>
          </p>
        </div>
        <FavoriteButton id={w.id} active={favorite} label={w.word} />
      </header>
      <dl className="mt-4 space-y-3 text-[0.9375rem] leading-relaxed">
        <Row term="Значение">{w.meaning}</Row>
        <Row term="Происхождение">
          {w.origin} <span className="text-faint">({w.originLanguage})</span>
        </Row>
        <Row term="Пример">
          <span className="text-primary font-serif text-lg italic">
            {w.example}
          </span>
          <span className="text-muted mt-0.5 block text-sm">{w.context}</span>
        </Row>
        <Row term="Комментарий">{w.explanation}</Row>
        {w.sourceIds.length > 0 && (
          <Row term="Источник">
            <span className="text-muted text-sm">
              {w.sourceIds
                .map((id) => sourceById[id])
                .filter(Boolean)
                .map((s) => `${s.authors} (${s.year})`)
                .join('; ')}
            </span>
          </Row>
        )}
      </dl>
    </article>
  )
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[8.5rem_1fr] sm:gap-3">
      <dt className="eyebrow pt-1">{term}</dt>
      <dd>{children}</dd>
    </div>
  )
}
