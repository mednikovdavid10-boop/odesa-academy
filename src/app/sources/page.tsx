import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import type { Source } from '@/lib/types'
import { kindLabel, reliabilityLabel, sources } from '@/content/sources'
import { SectionHeading } from '@/components/ui/section-heading'
import { Badge } from '@/components/ui/badge'

export const metadata: Metadata = {
  title: 'Источники',
  description:
    'База источников академии: научные работы, литература, справочники — с указанием того, что каждый источник подтверждает.',
}

const order: Source['reliability'][] = [
  'academic',
  'secondary',
  'primary',
  'popular',
]
const groupIntro: Record<Source['reliability'], string> = {
  academic:
    'Рецензируемые статьи, монографии и доклады. На них опираются метки «Подтверждено».',
  secondary: 'Обзоры и справочные работы, пересказывающие исследования.',
  primary: 'Художественные тексты — материал для анализа, а не описание языка.',
  popular:
    'Популярные сборники и статьи. Используются только с меткой «Популярное».',
}

export default function SourcesPage() {
  return (
    <div className="space-y-12">
      <SectionHeading
        as="h1"
        eyebrow="Источники"
        title="На чём основан курс"
        description="Каждое утверждение курса привязано к источникам. Мы указываем, что именно удалось проверить: у многих научных работ нам был доступен только аннотированный текст, и это отмечено в комментариях."
      />
      {order.map((rel) => {
        const list = sources.filter((s) => s.reliability === rel)
        if (!list.length) return null
        return (
          <section key={rel} className="space-y-4">
            <div>
              <h2 className="text-primary font-serif text-[1.75rem] font-semibold">
                {reliabilityLabel[rel]}
              </h2>
              <p className="text-muted mt-1 text-sm">{groupIntro[rel]}</p>
            </div>
            <ul className="space-y-3">
              {list.map((s) => (
                <li
                  key={s.id}
                  id={s.id}
                  className="border-line bg-surface scroll-mt-24 rounded-lg border p-5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{kindLabel[s.kind]}</Badge>
                    <span className="text-muted text-xs">{s.year}</span>
                  </div>
                  <h3 className="text-primary mt-2 font-serif text-xl leading-snug font-semibold">
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline"
                      >
                        {s.title}{' '}
                        <ExternalLink className="text-faint inline size-3.5 align-baseline" />
                      </a>
                    ) : (
                      s.title
                    )}
                  </h3>
                  <p className="text-secondary mt-0.5 text-sm">
                    {s.authors}
                    {s.publication && (
                      <span className="text-muted"> · {s.publication}</span>
                    )}
                  </p>
                  {s.confirms.length > 0 && (
                    <div className="mt-3">
                      <p className="eyebrow mb-1.5">Подтверждает / описывает</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {s.confirms.map((c) => (
                          <li
                            key={c}
                            className="bg-paper text-ink rounded-sm px-2 py-1 text-xs"
                          >
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {s.note && (
                    <p className="border-line text-muted mt-3 border-t pt-3 text-sm leading-relaxed">
                      {s.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
