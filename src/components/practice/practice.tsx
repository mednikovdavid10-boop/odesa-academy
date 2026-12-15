'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ClipboardCheck,
  Layers,
  Repeat,
  Shuffle,
  Target,
} from 'lucide-react'
import type { Exercise, ExerciseType, Word } from '@/lib/types'
import {
  exercises,
  exerciseTypeHint,
  exerciseTypeLabel,
} from '@/content/exercises'
import { constructionBySlug, constructions } from '@/content/grammar'
import { wordById } from '@/content/lexicon'
import { shuffle } from '@/lib/checker'
import {
  dueReviews,
  getState,
  useHydrated,
  useProgress,
  weakTopics,
} from '@/lib/progress'
import { ExerciseSession } from '@/components/exercises/exercise-session'
import { Flashcards } from './flashcards'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/utils/tailwind'

type Session =
  | { kind: 'exercises'; title: string; items: Exercise[]; key: number }
  | { kind: 'words'; title: string; items: Word[]; key: number }

const types = Object.keys(exerciseTypeLabel) as ExerciseType[]
const withExercises = constructions.filter((c) =>
  exercises.some((e) => e.constructionSlug === c.slug),
)

function buildReview(): Session | null {
  const due = dueReviews(getState())
  const slugs = due
    .filter((d) => d.key.startsWith('c:'))
    .map((d) => d.key.slice(2))
  const items = slugs.flatMap((slug) =>
    shuffle(
      exercises.filter(
        (e) => e.constructionSlug === slug && e.type !== 'write',
      ),
    ).slice(0, 2),
  )
  if (items.length)
    return {
      kind: 'exercises',
      title: 'Повторение конструкций',
      items,
      key: Date.now(),
    }
  const ws = due
    .filter((d) => d.key.startsWith('w:'))
    .map((d) => wordById[d.key.slice(2)])
    .filter(Boolean)
  if (ws.length)
    return {
      kind: 'words',
      title: 'Повторение слов',
      items: ws.slice(0, 15),
      key: Date.now(),
    }
  return null
}

function buildWeak(): Session | null {
  const weak = weakTopics(getState()).map((t) => t.slug)
  if (!weak.length) return null
  const items = shuffle(
    exercises.filter(
      (e) => e.constructionSlug && weak.includes(e.constructionSlug),
    ),
  ).slice(0, 8)
  return { kind: 'exercises', title: 'Слабые темы', items, key: Date.now() }
}

function buildTest(): Session {
  const pool = exercises.filter((e) => e.type !== 'write')
  // По одному-два задания каждого типа, чтобы тест покрывал разные навыки.
  const items = shuffle(
    types.flatMap((t) => shuffle(pool.filter((e) => e.type === t)).slice(0, 2)),
  ).slice(0, 12)
  return {
    kind: 'exercises',
    title: 'Контрольный тест',
    items,
    key: Date.now(),
  }
}

function buildMixed(): Session {
  return {
    kind: 'exercises',
    title: 'Смешанная тренировка',
    items: shuffle(exercises).slice(0, 10),
    key: Date.now(),
  }
}

export function Practice() {
  const params = useSearchParams()
  const router = useRouter()
  const s = useProgress()
  const hydrated = useHydrated()
  const [session, setSession] = useState<Session | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const mode = params.get('mode')
  useEffect(() => {
    if (!hydrated || !mode) return
    // Автозапуск режима по ссылке (?mode=review|weak|test|mixed) — один раз на значение параметра.
    const next =
      mode === 'review'
        ? buildReview()
        : mode === 'weak'
          ? buildWeak()
          : mode === 'test'
            ? buildTest()
            : mode === 'mixed'
              ? buildMixed()
              : null
    // eslint-disable-next-line react-hooks/set-state-in-effect -- запуск по URL-параметру после гидратации
    if (next) setSession(next)
    else if (mode === 'review')
      setNotice('Сейчас нечего повторять — всё повторено вовремя.')
    else if (mode === 'weak')
      setNotice(
        'Слабых тем пока нет: нужно хотя бы две попытки по теме с точностью ниже 70 %.',
      )
  }, [hydrated, mode])

  const start = (next: Session | null, empty?: string) => {
    if (!next) {
      setNotice(empty ?? 'Для этого режима пока нет заданий.')
      return
    }
    setNotice(null)
    setSession(next)
    window.scrollTo({ top: 0 })
  }

  const exit = () => {
    setSession(null)
    if (mode) router.replace('/practice')
  }

  if (session) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          type="button"
          onClick={exit}
          className="text-secondary hover:text-primary inline-flex items-center gap-1 text-sm font-semibold"
        >
          <ArrowLeft className="size-4" /> Все режимы
        </button>
        <h1 className="text-primary font-serif text-[2.25rem] leading-tight font-semibold">
          {session.title}
        </h1>
        {session.kind === 'exercises' ? (
          <ExerciseSession
            key={session.key}
            exercises={session.items}
            onRestart={() =>
              setSession({
                ...session,
                items: shuffle(session.items),
                key: Date.now(),
              })
            }
            onExit={exit}
          />
        ) : (
          <Flashcards key={session.key} words={session.items} onDone={exit} />
        )}
      </div>
    )
  }

  const due = hydrated ? dueReviews(s).length : 0
  const weak = hydrated ? weakTopics(s) : []

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="eyebrow mb-2">Практика</p>
        <h1 className="text-primary font-serif text-[2.25rem] leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          Тренажёр
        </h1>
        <p className="text-muted mt-3 text-[0.975rem] leading-relaxed">
          Восемь типов упражнений с подробной обратной связью: правильный ответ,
          объяснение, разбор ошибочных вариантов и ссылка на правило. Ответы с
          первой попытки идут в статистику и в интервальное повторение.
        </p>
      </header>

      {notice && (
        <p
          role="status"
          className="border-warn/30 bg-warn-soft text-warn rounded-md border px-4 py-3 text-sm"
        >
          {notice}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ModeCard
          icon={Repeat}
          title="Повторение"
          text={
            hydrated
              ? due
                ? `К повторению: ${due}`
                : 'Сегодня всё повторено'
              : 'Интервальное повторение'
          }
          accent={due > 0}
          onClick={() =>
            start(
              buildReview(),
              'Сейчас нечего повторять. Пройдите уроки или добавьте слова в избранное.',
            )
          }
        />
        <ModeCard
          icon={Target}
          title="Слабые темы"
          text={
            weak.length
              ? weak.map((w) => constructionBySlug[w.slug]?.title).join(', ')
              : 'Появятся после ошибок'
          }
          onClick={() =>
            start(
              buildWeak(),
              'Слабых тем пока нет: нужно хотя бы две попытки по теме с точностью ниже 70 %.',
            )
          }
        />
        <ModeCard
          icon={Shuffle}
          title="Смешанная"
          text="10 случайных заданий"
          onClick={() => start(buildMixed())}
        />
        <ModeCard
          icon={ClipboardCheck}
          title="Контрольный тест"
          text="12 заданий всех типов"
          onClick={() => start(buildTest())}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-primary flex items-center gap-2 font-serif text-[1.6rem] font-semibold">
          <Layers className="text-secondary size-5" /> По типу упражнения
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {types.map((t) => {
            const n = exercises.filter((e) => e.type === t).length
            return (
              <li key={t}>
                <button
                  type="button"
                  onClick={() =>
                    start({
                      kind: 'exercises',
                      title: exerciseTypeLabel[t],
                      items: shuffle(exercises.filter((e) => e.type === t)),
                      key: Date.now(),
                    })
                  }
                  className="border-line bg-surface hover:border-secondary active:bg-paper flex h-full w-full items-start justify-between gap-3 rounded-lg border p-4 text-left transition-colors"
                >
                  <span>
                    <span className="text-primary block font-serif text-xl font-semibold">
                      {exerciseTypeLabel[t]}
                    </span>
                    <span className="text-muted mt-0.5 block text-sm">
                      {exerciseTypeHint[t]}
                    </span>
                  </span>
                  <Badge>{n}</Badge>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-primary font-serif text-[1.6rem] font-semibold">
          По конструкции
        </h2>
        <ul className="divide-line border-line bg-surface divide-y overflow-hidden rounded-lg border">
          {withExercises.map((c) => {
            const items = exercises.filter((e) => e.constructionSlug === c.slug)
            return (
              <li key={c.slug}>
                <button
                  type="button"
                  onClick={() =>
                    start({
                      kind: 'exercises',
                      title: c.title,
                      items,
                      key: Date.now(),
                    })
                  }
                  className="hover:bg-paper flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors sm:px-5"
                >
                  <span className="text-primary font-serif text-lg">
                    {c.title}
                  </span>
                  <span className="text-muted shrink-0 text-xs">
                    {items.length} заданий
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function ModeCard({
  icon: Icon,
  title,
  text,
  onClick,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  text: string
  onClick: () => void
  accent?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex h-full flex-col items-start gap-3 rounded-lg border p-5 text-left transition-colors active:translate-y-px',
        accent
          ? 'border-accent/40 bg-accent-soft/50 hover:bg-accent-soft'
          : 'border-line bg-surface hover:border-secondary',
      )}
    >
      <Icon
        className={cn('size-6', accent ? 'text-accent' : 'text-secondary')}
      />
      <span className="text-primary font-serif text-xl font-semibold">
        {title}
      </span>
      <span className="text-muted line-clamp-2 text-sm">{text}</span>
    </button>
  )
}
