import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChevronLeft, GraduationCap } from 'lucide-react'
import { constructionBySlug, constructions } from '@/content/grammar'
import { exercises } from '@/content/exercises'
import { lessons } from '@/content/course'
import { ConstructionArticle } from '@/components/grammar/construction-article'
import { LessonExercises } from '@/components/lesson/lesson-exercises'

export function generateStaticParams() {
  return constructions.map((c) => ({ slug: c.slug }))
}

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const c = constructionBySlug[slug]
  return c ? { title: c.title, description: c.short } : {}
}

export default async function ConstructionPage({ params }: Params) {
  const { slug } = await params
  const c = constructionBySlug[slug]
  if (!c) notFound()
  const exIds = exercises
    .filter((e) => e.constructionSlug === slug)
    .map((e) => e.id)
  const lesson = lessons.find((l) => l.constructionSlug === slug)
  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/grammar"
        className="text-secondary hover:text-primary mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold"
      >
        <ChevronLeft className="size-4" /> Справочник
      </Link>
      <header className="mb-8">
        <p className="eyebrow mb-3">Грамматическая статья</p>
        <h1 className="text-primary font-serif text-[2.35rem] leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          {c.title}
        </h1>
        {lesson && (
          <Link
            href={`/learn/${lesson.id}`}
            className="text-accent mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            <GraduationCap className="size-4" /> Пройти как урок курса
          </Link>
        )}
        <div className="rule-double mt-6" />
      </header>
      <ConstructionArticle
        c={c}
        exercises={exIds.length ? <LessonExercises ids={exIds} /> : undefined}
      />
    </article>
  )
}
