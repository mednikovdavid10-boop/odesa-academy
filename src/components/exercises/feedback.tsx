import Link from 'next/link'
import { ArrowUpRight, Check, CircleAlert, X } from 'lucide-react'
import { constructionBySlug } from '@/content/grammar'
import type { CheckResult } from '@/lib/checker'
import { cn } from '@/utils/tailwind'

export type Verdict = 'correct' | 'partial' | 'wrong'

export function verdictOf(r: CheckResult): Verdict {
  return r.correct ? 'correct' : r.partial ? 'partial' : 'wrong'
}

const verdictUi: Record<
  Verdict,
  { title: string; icon: typeof Check; cls: string }
> = {
  correct: {
    title: 'Верно',
    icon: Check,
    cls: 'border-ok/30 bg-ok-soft text-ok',
  },
  partial: {
    title: 'Частично верно',
    icon: CircleAlert,
    cls: 'border-warn/30 bg-warn-soft text-warn',
  },
  wrong: {
    title: 'Пока неверно',
    icon: X,
    cls: 'border-err/30 bg-err-soft text-err',
  },
}

/**
 * Подробная обратная связь: статус, правильный ответ, объяснение,
 * почему другие варианты не подходят и ссылка на правило.
 */
export function Feedback({
  verdict,
  message,
  answer,
  explanation,
  details,
  constructionSlug,
}: {
  verdict: Verdict
  message?: string
  answer?: React.ReactNode
  explanation: string
  details?: React.ReactNode
  constructionSlug?: string
}) {
  const v = verdictUi[verdict]
  const Icon = v.icon
  const rule = constructionSlug
    ? constructionBySlug[constructionSlug]
    : undefined
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-rise border-line bg-paper mt-5 overflow-hidden rounded-lg border"
    >
      <div
        className={cn(
          'flex items-center gap-2 border-b px-4 py-3 text-sm font-bold',
          v.cls,
        )}
      >
        <Icon className="size-4" />
        {v.title}
        {message && <span className="font-medium opacity-90">— {message}</span>}
      </div>
      <div className="space-y-4 px-4 py-4 text-[0.9375rem] leading-relaxed">
        {answer && (
          <div>
            <p className="eyebrow mb-1">Правильный вариант</p>
            <div className="text-primary font-serif text-lg font-semibold">
              {answer}
            </div>
          </div>
        )}
        <div>
          <p className="eyebrow mb-1">Объяснение</p>
          <p>{explanation}</p>
        </div>
        {details}
        {rule && (
          <Link
            href={`/grammar/${rule.slug}`}
            className="text-accent inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          >
            Правило: {rule.title}
            <ArrowUpRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  )
}

export function PatternList({ result }: { result: CheckResult }) {
  if (
    !result.matched.length &&
    !result.missing.length &&
    !result.violated.length
  )
    return null
  return (
    <div>
      <p className="eyebrow mb-2">Разбор ответа</p>
      <ul className="space-y-1.5 text-sm">
        {result.matched.map((p) => (
          <li key={`m-${p.re}`} className="flex gap-2">
            <Check className="text-ok mt-0.5 size-4 shrink-0" />
            <span>
              <b>{p.label}</b> — есть
            </span>
          </li>
        ))}
        {result.missing.map((p) => (
          <li key={`x-${p.re}`} className="flex gap-2">
            <X className="text-err mt-0.5 size-4 shrink-0" />
            <span>
              <b>{p.label}</b> — {p.hint}
            </span>
          </li>
        ))}
        {result.violated.map((p) => (
          <li key={`v-${p.re}`} className="flex gap-2">
            <CircleAlert className="text-warn mt-0.5 size-4 shrink-0" />
            <span>
              <b>{p.label}</b> — {p.hint}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
