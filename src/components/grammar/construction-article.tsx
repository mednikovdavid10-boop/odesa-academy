import type { Construction } from '@/lib/types'
import {
  ConfidenceBadge,
  InfluenceBadge,
  confidenceMeta,
} from '@/components/ui/confidence-badge'
import { categoryLabel } from '@/content/grammar'
import {
  CompareTable,
  ExampleList,
  Note,
  Paragraphs,
} from '@/components/lesson/blocks'
import { SourceList } from '@/components/lesson/source-list'

/**
 * Грамматическая статья по единой структуре урока:
 * описание → теория → обычная конструкция → конструкция с влиянием → сравнение →
 * лингвистический комментарий → примеры → типичные ошибки → (упражнения) → источники.
 */
export function ConstructionArticle({
  c,
  exercises,
}: {
  c: Construction
  exercises?: React.ReactNode
}) {
  let n = 0
  const num = () => String(++n).padStart(2, '0')
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-2">
        <ConfidenceBadge value={c.confidence} />
        <InfluenceBadge value={c.influence} />
        <span className="text-muted text-xs">{categoryLabel[c.category]}</span>
      </div>

      <Part n={num()} title="Кратко">
        <p className="text-primary font-serif text-[1.45rem] leading-snug">
          {c.short}
        </p>
      </Part>

      <Part n={num()} title="Теория">
        <Paragraphs text={c.theory} />
      </Part>

      <Part n={num()} title="Две конструкции">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="border-line bg-surface rounded-lg border p-4">
            <p className="eyebrow mb-2">Обычный русский</p>
            <p className="text-muted font-serif text-[1.3rem] leading-snug">
              {c.standard}
            </p>
          </div>
          <div className="border-accent/30 bg-accent-soft/50 rounded-lg border p-4">
            <p className="eyebrow text-accent! mb-2">С влиянием</p>
            <p className="text-primary font-serif text-[1.3rem] leading-snug">
              {c.marked}
            </p>
          </div>
        </div>
        {c.model && (
          <div className="border-line bg-surface mt-3 rounded-lg border p-4">
            <p className="eyebrow mb-2">Модель: {c.model.language}</p>
            <p className="text-primary font-serif text-xl italic">
              {c.model.text}
            </p>
            <p className="text-muted mt-1 text-sm">{c.model.gloss}</p>
            {c.model.note && (
              <p className="text-faint mt-2 text-xs">{c.model.note}</p>
            )}
          </div>
        )}
      </Part>

      <Part n={num()} title="Сравнение">
        <CompareTable
          left="Аспект · норма"
          right="Одесский вариант"
          rows={c.comparison.map((r) => ({
            standard: `${r.aspect}: ${r.standard}`,
            marked: r.marked,
          }))}
        />
      </Part>

      <Part n={num()} title="Лингвистический комментарий">
        <Note
          tone="research"
          title={`Достоверность: ${confidenceMeta[c.confidence].label.toLowerCase()}`}
          body={c.commentary}
        />
      </Part>

      {c.examples.length > 0 && (
        <Part n={num()} title="Примеры">
          <ExampleList items={c.examples} />
        </Part>
      )}

      <Part n={num()} title="Как использовать">
        <p className="prose-odesa">{c.usage}</p>
      </Part>

      <Part n={num()} title="Типичные ошибки">
        <ul className="space-y-3">
          {c.mistakes.map((m, i) => (
            <li
              key={i}
              className="border-line bg-surface rounded-lg border p-4"
            >
              <p className="text-err font-serif text-lg line-through decoration-1">
                {m.wrong}
              </p>
              <p className="text-ok font-serif text-lg">{m.right}</p>
              <p className="text-muted mt-1.5 text-sm leading-relaxed">
                {m.why}
              </p>
            </li>
          ))}
        </ul>
      </Part>

      {exercises && (
        <Part n={num()} title="Упражнения">
          {exercises}
        </Part>
      )}

      <div className="rule-double" />
      <SourceList ids={c.sourceIds} />
    </div>
  )
}

function Part({
  n,
  title,
  children,
}: {
  n: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h2 className="mb-4 flex items-baseline gap-3">
        <span className="text-accent font-serif text-sm font-semibold tabular-nums">
          {n}
        </span>
        <span className="text-primary font-serif text-[1.6rem] leading-tight font-semibold">
          {title}
        </span>
      </h2>
      {children}
    </section>
  )
}
