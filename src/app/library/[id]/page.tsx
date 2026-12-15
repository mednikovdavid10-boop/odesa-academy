import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChevronLeft, ExternalLink, Scale } from 'lucide-react'
import { libraryById, libraryTexts } from '@/content/library'
import { AnnotatedSegment } from '@/components/library/annotated-text'
import { Paragraphs } from '@/components/lesson/blocks'
import { SourceList } from '@/components/lesson/source-list'

export function generateStaticParams() {
  return libraryTexts.map((t) => ({ id: t.id }))
}

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  const t = libraryById[id]
  return t ? { title: `${t.author}. ${t.work}`, description: t.intro } : {}
}

export default async function LibraryTextPage({ params }: Params) {
  const { id } = await params
  const t = libraryById[id]
  if (!t) notFound()
  return (
    <article className="mx-auto max-w-3xl space-y-10">
      <div>
        <Link
          href="/library"
          className="text-secondary hover:text-primary mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold"
        >
          <ChevronLeft className="size-4" /> Библиотека
        </Link>
        <p className="eyebrow mb-3">
          {t.author} · {t.year}
        </p>
        <h1 className="text-primary font-serif text-[2.35rem] leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          {t.work}
        </h1>
        <div className="rule-double mt-6" />
      </div>
      <Paragraphs text={t.intro} dropCap />
      <aside className="border-line bg-paper-deep/60 rounded-lg border px-5 py-4">
        <p className="eyebrow mb-1">Исторический контекст</p>
        <p className="text-[0.9375rem] leading-relaxed">{t.context}</p>
      </aside>
      {t.segments.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-primary font-serif text-[1.6rem] font-semibold">
            Разбор
          </h2>
          <p className="text-muted text-sm">
            Нажмите на выделенный фрагмент или пометку под текстом, чтобы
            увидеть комментарий.
          </p>
          {t.segments.map((s, i) => (
            <AnnotatedSegment key={i} segment={s} n={i + 1} />
          ))}
        </section>
      )}
      <p className="text-muted flex gap-2 text-sm leading-relaxed">
        <Scale className="mt-0.5 size-4 shrink-0" /> {t.legal}
      </p>
      {t.readMore.length > 0 && (
        <section>
          <h2 className="eyebrow mb-3">Читать дальше</h2>
          <ul className="space-y-2">
            {t.readMore.map((r) => (
              <li key={r.label} className="text-[0.9375rem]">
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary decoration-line-strong hover:decoration-accent font-semibold underline underline-offset-2"
                  >
                    {r.label} <ExternalLink className="inline size-3" />
                  </a>
                ) : (
                  <span className="text-primary font-semibold">{r.label}</span>
                )}
                {r.note && <span className="text-muted"> — {r.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="rule-double" />
      <SourceList ids={t.sourceIds} />
    </article>
  )
}
