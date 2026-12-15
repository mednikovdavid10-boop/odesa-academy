import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { libraryTexts } from '@/content/library'
import { SectionHeading } from '@/components/ui/section-heading'
import { Badge } from '@/components/ui/badge'

export const metadata: Metadata = {
  title: 'Библиотека',
  description:
    'Языковой разбор одесской литературы: Бабель, Жванецкий и традиция.',
}

export default function LibraryPage() {
  return (
    <div className="space-y-10">
      <SectionHeading
        as="h1"
        eyebrow="Библиотека"
        title="Литература как языковой документ"
        description="Разбор предложений с пометками: конструкции, слова, синтаксис, контекст. Литературный язык — стилизация, а не стенограмма речи, поэтому каждая пометка говорит, что подтверждается исследованиями, а что — художественный приём."
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {libraryTexts.map((t) => (
          <li key={t.id}>
            <Link
              href={`/library/${t.id}`}
              className="group border-line bg-surface hover:border-secondary flex h-full flex-col rounded-lg border p-6 transition-colors"
            >
              <span className="eyebrow">
                {t.author} · {t.year}
              </span>
              <span className="text-primary mt-2 font-serif text-[1.7rem] leading-tight font-semibold">
                {t.work}
              </span>
              <span className="text-muted mt-3 line-clamp-3 text-sm leading-relaxed">
                {t.intro}
              </span>
              <span className="mt-5 flex items-center gap-2">
                <Badge>
                  {t.kind === 'analysis'
                    ? `Разбор · ${t.segments.length} фрагм.`
                    : 'Обзор'}
                </Badge>
                <ArrowRight className="text-faint group-hover:text-accent ml-auto size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-muted max-w-2xl text-sm leading-relaxed">
        Мы не публикуем полные тексты и длинные фрагменты охраняемых
        произведений. Для разбора берутся короткие цитаты с указанием автора и
        произведения; полные тексты читайте в изданиях.
      </p>
    </div>
  )
}
