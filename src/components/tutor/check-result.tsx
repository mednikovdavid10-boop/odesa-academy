import Link from 'next/link'
import { CheckCircle2, CircleAlert, Cpu, Sparkles } from 'lucide-react'
import type { SentenceCheck } from '@/lib/tutor/types'
import { constructionBySlug } from '@/content/grammar'
import { ConfidenceBadge } from '@/components/ui/confidence-badge'
import { Badge, type BadgeTone } from '@/components/ui/badge'

const verdictUi: Record<
  SentenceCheck['verdict'],
  { label: string; tone: BadgeTone }
> = {
  good: { label: 'Хорошо', tone: 'ok' },
  minor_issues: { label: 'Есть недочёты', tone: 'warn' },
  errors: { label: 'Есть ошибки', tone: 'err' },
  neutral: { label: 'Обычный русский', tone: 'neutral' },
  pastiche: { label: 'Перегружено — звучит как пародия', tone: 'plum' },
}

export function EngineBadge({ engine }: { engine: 'ai' | 'local' }) {
  return engine === 'ai' ? (
    <Badge tone="dark">
      <Sparkles className="size-3" /> Claude
    </Badge>
  ) : (
    <Badge>
      <Cpu className="size-3" /> Локальный анализатор, не ИИ
    </Badge>
  )
}

export function CheckResult({
  result,
  engine,
}: {
  result: SentenceCheck
  engine: 'ai' | 'local'
}) {
  const v = verdictUi[result.verdict]
  const changed = result.corrected.trim() !== result.original.trim()
  return (
    <article
      className="animate-rise border-line bg-surface overflow-hidden rounded-lg border"
      aria-live="polite"
    >
      <header className="border-line flex flex-wrap items-center gap-2 border-b px-5 py-3">
        <Badge tone={v.tone}>{v.label}</Badge>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <span className="text-muted text-xs">Достоверность:</span>
          <ConfidenceBadge value={result.confidence} />
          <EngineBadge engine={engine} />
        </span>
      </header>
      <div className="space-y-5 px-5 py-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="eyebrow mb-1">Исходное предложение</p>
            <p className="text-ink font-serif text-xl leading-snug">
              {result.original}
            </p>
          </div>
          <div>
            <p className="eyebrow mb-1">
              {changed ? 'Исправленный вариант' : 'Исправлять нечего'}
            </p>
            <p
              className={
                changed
                  ? 'text-ok font-serif text-xl leading-snug'
                  : 'text-muted font-serif text-xl leading-snug'
              }
            >
              {result.corrected}
            </p>
          </div>
        </div>
        <div>
          <p className="eyebrow mb-1">Объяснение</p>
          <p className="text-[0.975rem] leading-relaxed">
            {result.explanation}
          </p>
        </div>
        {result.features.length > 0 && (
          <div>
            <p className="eyebrow mb-2">Найденные черты</p>
            <ul className="space-y-2">
              {result.features.map((f, i) => (
                <li
                  key={i}
                  className="bg-paper flex gap-3 rounded-md px-3.5 py-3"
                >
                  {f.ok ? (
                    <CheckCircle2
                      className="text-ok mt-0.5 size-4 shrink-0"
                      aria-label="верно"
                    />
                  ) : (
                    <CircleAlert
                      className="text-err mt-0.5 size-4 shrink-0"
                      aria-label="ошибка"
                    />
                  )}
                  <span className="text-sm leading-relaxed">
                    <span className="text-primary font-serif text-base font-semibold">
                      «{f.fragment}»
                    </span>
                    {constructionBySlug[f.construction] && (
                      <span className="text-muted">
                        {' '}
                        — {constructionBySlug[f.construction].title}
                      </span>
                    )}
                    <span className="text-ink/85 block">{f.comment}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {result.rules.some((r) => constructionBySlug[r]) && (
          <div>
            <p className="eyebrow mb-2">Связанные правила</p>
            <ul className="flex flex-wrap gap-2">
              {result.rules
                .filter((r) => constructionBySlug[r])
                .map((r) => (
                  <li key={r}>
                    <Link
                      href={`/grammar/${r}`}
                      className="border-line text-accent hover:border-accent/40 hover:bg-accent-soft inline-flex min-h-9 items-center rounded-md border px-3 text-sm font-semibold transition-colors"
                    >
                      {constructionBySlug[r].title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  )
}
