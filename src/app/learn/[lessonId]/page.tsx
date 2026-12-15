import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ChevronLeft, Clock } from 'lucide-react'
import {
  lessonById,
  lessons,
  moduleById,
  nextLesson,
  prevLesson,
} from '@/content/course'
import { constructionBySlug } from '@/content/grammar'
import { ConstructionArticle } from '@/components/grammar/construction-article'
import { LessonBlocks } from '@/components/lesson/blocks'
import { SourceList } from '@/components/lesson/source-list'
import { LessonExercises } from '@/components/lesson/lesson-exercises'
import {
  LessonFooter,
  LessonStatus,
  LessonTracker,
} from '@/components/lesson/lesson-actions'

export function generateStaticParams() {
  return lessons.map((l) => ({ lessonId: l.id }))
}

type Params = { params: Promise<{ lessonId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lessonId } = await params
  const l = lessonById[lessonId]
  return l ? { title: l.title, description: l.summary } : {}
}

export default async function LessonPage({ params }: Params) {
  const { lessonId } = await params
  const lesson = lessonById[lessonId]
  if (!lesson) notFound()
  const mod = moduleById[lesson.moduleId]
  const construction = lesson.constructionSlug
    ? constructionBySlug[lesson.constructionSlug]
    : undefined
  const prev = prevLesson(lesson.id)
  const next = nextLesson(lesson.id)
  const position = mod.lessonIds.indexOf(lesson.id) + 1

  const exercises = lesson.exerciseIds.length ? (
    <LessonExercises ids={lesson.exerciseIds} />
  ) : undefined

  return (
    <article className="mx-auto max-w-3xl">
      <LessonTracker lessonId={lesson.id} />
      <Link
        href="/learn"
        className="text-secondary hover:text-primary mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold"
      >
        <ChevronLeft className="size-4" /> Все модули
      </Link>
      <header className="mb-10">
        <p className="eyebrow mb-3">
          Модуль {mod.number} · {mod.title} · урок {position} из{' '}
          {mod.lessonIds.length}
        </p>
        <h1 className="text-primary font-serif text-[2.35rem] leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          {lesson.title}
        </h1>
        <p className="text-muted mt-4 text-[1.05rem] leading-relaxed">
          {lesson.summary}
        </p>
        <div className="text-muted mt-4 flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> {lesson.minutes} мин
          </span>
          {lesson.exerciseIds.length > 0 && (
            <span>{lesson.exerciseIds.length} упражн.</span>
          )}
          <LessonStatus lessonId={lesson.id} />
        </div>
        <div className="rule-double mt-6" />
      </header>

      <div className="space-y-12">
        {lesson.blocks.length > 0 && <LessonBlocks blocks={lesson.blocks} />}

        {construction ? (
          <ConstructionArticle c={construction} exercises={exercises} />
        ) : (
          <>
            {exercises && (
              <section>
                <h2 className="text-primary mb-4 font-serif text-[1.6rem] font-semibold">
                  Упражнения
                </h2>
                {exercises}
              </section>
            )}
            {lesson.sourceIds.length > 0 && (
              <>
                <div className="rule-double" />
                <SourceList ids={lesson.sourceIds} />
              </>
            )}
          </>
        )}

        <LessonFooter
          lesson={lesson}
          prev={prev && { id: prev.id, title: prev.title }}
          next={next && { id: next.id, title: next.title }}
        />
      </div>
    </article>
  )
}
