import { ExternalLink } from 'lucide-react'
import { sourceById, reliabilityLabel } from '@/content/sources'
import { Badge } from '@/components/ui/badge'

export function SourceList({
  ids,
  title = 'Источники',
}: {
  ids: string[]
  title?: string
}) {
  const list = [...new Set(ids)].map((id) => sourceById[id]).filter(Boolean)
  if (!list.length) return null
  return (
    <section aria-labelledby="sources-h">
      <h2 id="sources-h" className="eyebrow mb-3">
        {title}
      </h2>
      <ol className="space-y-3">
        {list.map((s, i) => (
          <li key={s.id} className="flex gap-3 text-sm leading-relaxed">
            <span className="text-secondary font-serif text-base font-semibold">
              {i + 1}.
            </span>
            <div className="min-w-0">
              <p>
                <span className="text-muted">{s.authors}</span> ({s.year}).{' '}
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary decoration-line-strong hover:decoration-accent font-semibold underline underline-offset-2"
                  >
                    {s.title}
                    <ExternalLink className="ml-1 inline size-3 align-baseline" />
                  </a>
                ) : (
                  <span className="text-primary font-semibold">{s.title}</span>
                )}
                {s.publication && (
                  <span className="text-muted">. {s.publication}</span>
                )}
              </p>
              <Badge className="mt-1">{reliabilityLabel[s.reliability]}</Badge>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
