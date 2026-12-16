import Link from 'next/link'
import { constructionBySlug, researchMap } from '@/content/grammar'
import { Badge } from '@/components/ui/badge'

const statusUi = {
  covered: { label: 'Описано', tone: 'ok' as const },
  partial: { label: 'Частично', tone: 'warn' as const },
  'no-data': { label: 'Нет данных', tone: 'err' as const },
}

export function ResearchMap() {
  return (
    <section aria-labelledby="rm-h" className="space-y-5">
      <div className="max-w-2xl">
        <p className="eyebrow mb-2">Карта исследованности</p>
        <h2
          id="rm-h"
          className="text-primary font-serif text-[1.75rem] leading-tight font-semibold"
        >
          Что известно — и чего мы не знаем
        </h2>
        <p className="text-muted mt-2 text-[0.9375rem] leading-relaxed">
          Темы учебного плана и состояние их описания в доступных нам
          источниках. Где данных нет, мы не придумываем правил.
        </p>
      </div>
      <ul className="divide-line border-line bg-surface divide-y overflow-hidden rounded-lg border">
        {researchMap.map((r) => (
          <li
            key={r.topic}
            className="grid gap-2 px-4 py-4 sm:grid-cols-[14rem_6.5rem_1fr] sm:items-baseline sm:gap-4 sm:px-5"
          >
            <span className="text-primary font-serif text-lg font-semibold">
              {r.topic}
            </span>
            <span>
              <Badge tone={statusUi[r.status].tone}>
                {statusUi[r.status].label}
              </Badge>
            </span>
            <span className="text-muted text-sm leading-relaxed">
              {r.note}
              {r.slugs.length > 0 && (
                <span className="mt-1 flex flex-wrap gap-x-4">
                  {r.slugs.map((s) => (
                    <Link
                      key={s}
                      href={`/grammar/${s}`}
                      className="text-accent inline-flex min-h-10 items-center font-semibold hover:underline"
                    >
                      {constructionBySlug[s].title}
                    </Link>
                  ))}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
