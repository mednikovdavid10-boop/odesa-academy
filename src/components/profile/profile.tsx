'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import {
  Award,
  Check,
  Download,
  Flame,
  Lock,
  Pencil,
  RotateCcw,
  Star,
  Upload,
} from 'lucide-react'
import { achievements } from '@/lib/achievements'
import {
  accuracy,
  BOX_INTERVALS,
  dueReviews,
  exportProgress,
  importProgress,
  learnedConstructions,
  levelInfo,
  LEVELS,
  orderedProgress,
  resetProgress,
  setName,
  streak,
  todayKey,
  topicStats,
  useHydrated,
  useProgress,
  weakTopics,
} from '@/lib/progress-view'
import { constructionBySlug } from '@/content/grammar'
import { exerciseTypeLabel } from '@/content/exercises'
import { lessonById } from '@/content/course'
import { wordById } from '@/content/lexicon'
import { Button, buttonVariants } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress-bar'
import { cn } from '@/utils/tailwind'

const DAY = 86_400_000
const fmt = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function Profile() {
  const s = useProgress()
  const hydrated = useHydrated()
  if (!hydrated) return <p className="text-muted">Загрузка профиля…</p>

  const lvl = levelInfo(s.xp)
  const course = orderedProgress(s)
  const acc = accuracy(s)
  const weak = weakTopics(s)
  const stats = topicStats(s).sort((a, b) => a.accuracy - b.accuracy)
  const due = dueReviews(s)
  const days = streak(s)
  const reviewItems = Object.values(s.review)

  return (
    <div className="space-y-10">
      <header className="border-line bg-surface flex flex-col gap-6 rounded-lg border p-5 sm:p-7 md:flex-row md:items-center">
        <div className="border-line-strong bg-paper text-primary grid size-20 shrink-0 place-items-center rounded-full border font-serif text-4xl font-semibold">
          {s.name.trim()[0]?.toUpperCase() ?? 'С'}
        </div>
        <div className="min-w-0 flex-1">
          <NameEditor name={s.name} />
          <p className="text-muted mt-1 text-sm">
            Уровень {lvl.index} ·{' '}
            <span className="text-secondary font-semibold">{lvl.title}</span> ·{' '}
            {s.xp} XP
          </p>
          <ProgressBar
            value={lvl.progress}
            className="mt-3 max-w-md"
            label="Прогресс уровня"
          />
          <p className="text-muted mt-1.5 text-xs">
            {lvl.next
              ? `До уровня «${lvl.next.title}»: ${lvl.next.xp - s.xp} XP`
              : 'Высший уровень академии'}
          </p>
        </div>
        <div className="bg-paper flex items-center gap-2 rounded-md px-4 py-3">
          <Flame
            className={cn('size-6', days ? 'text-accent' : 'text-faint')}
          />
          <div>
            <p className="text-primary font-serif text-2xl leading-none font-semibold">
              {days}
            </p>
            <p className="text-muted text-xs">дней подряд</p>
          </div>
        </div>
      </header>

      <dl className="border-line bg-line grid grid-cols-2 gap-px overflow-hidden rounded-lg border md:grid-cols-3 lg:grid-cols-6">
        <Stat
          label="Уроков пройдено"
          value={`${course.done}/${course.total}`}
        />
        <Stat
          label="Конструкций изучено"
          value={learnedConstructions(s).length}
        />
        <Stat label="Упражнений" value={s.attempts.length} />
        <Stat
          label="Правильных"
          value={acc === null ? '—' : `${Math.round(acc * 100)}%`}
        />
        <Stat label="Избранных слов" value={s.favorites.length} />
        <Stat label="Обращений к преподавателю" value={s.tutorChecks} />
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Активность за 5 недель">
          <ActivityGrid activity={s.activity} />
        </Panel>

        <Panel
          title="Интервальное повторение"
          action={
            due.length > 0 && (
              <Link
                href="/practice?mode=review"
                className={buttonVariants({ size: 'sm', variant: 'accent' })}
              >
                Повторить {due.length}
              </Link>
            )
          }
        >
          {reviewItems.length === 0 ? (
            <p className="text-muted text-sm">
              Пройдите грамматический урок или добавьте слово в избранное — оно
              попадёт в повторение.
            </p>
          ) : (
            <>
              <ol className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((b) => {
                  const n = reviewItems.filter((r) => r.box === b).length
                  return (
                    <li key={b} className="bg-paper rounded-md p-2 text-center">
                      <p className="text-primary font-serif text-2xl font-semibold">
                        {n}
                      </p>
                      <p className="text-muted text-[0.6875rem] leading-tight">
                        кор. {b}
                        <br />
                        {BOX_INTERVALS[b]} дн.
                      </p>
                    </li>
                  )
                })}
              </ol>
              <p className="text-muted mt-3 text-xs leading-relaxed">
                Система Лейтнера: верный ответ переносит элемент в следующую
                коробку с более длинным интервалом, ошибка возвращает в первую.
                Сейчас к повторению: {due.length}.
              </p>
            </>
          )}
        </Panel>

        <Panel title="Слабые темы">
          {weak.length === 0 ? (
            <p className="text-muted text-sm">
              {stats.length
                ? 'Слабых тем нет — точность по всем темам выше 70 %.'
                : 'Решите несколько упражнений, чтобы увидеть статистику.'}
            </p>
          ) : (
            <>
              <TopicList items={weak} />
              <Link
                href="/practice?mode=weak"
                className={buttonVariants({
                  size: 'sm',
                  variant: 'secondary',
                  className: 'mt-4',
                })}
              >
                Тренировать слабые темы
              </Link>
            </>
          )}
          {stats.length > weak.length && (
            <details className="mt-4">
              <summary className="text-secondary cursor-pointer text-sm font-semibold">
                Все темы ({stats.length})
              </summary>
              <div className="mt-3">
                <TopicList items={stats} />
              </div>
            </details>
          )}
        </Panel>

        <Panel title="Избранные слова">
          {s.favorites.length === 0 ? (
            <p className="text-muted text-sm">
              Отмечайте слова звёздочкой в{' '}
              <Link
                href="/dictionary"
                className="text-accent font-semibold hover:underline"
              >
                словаре
              </Link>
              .
            </p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {s.favorites
                .map((id) => wordById[id])
                .filter(Boolean)
                .map((w) => (
                  <li
                    key={w.id}
                    className="border-line bg-paper text-primary inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-serif text-lg"
                  >
                    <Star className="fill-accent text-accent size-3.5" />{' '}
                    {w.word}
                  </li>
                ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Достижения">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => {
            const got = a.earned(s)
            return (
              <li
                key={a.id}
                className={cn(
                  'flex items-start gap-3 rounded-md border p-3.5',
                  got
                    ? 'border-accent/30 bg-accent-soft/40'
                    : 'border-line opacity-70',
                )}
              >
                {got ? (
                  <Award className="text-accent mt-0.5 size-5 shrink-0" />
                ) : (
                  <Lock className="text-faint mt-0.5 size-5 shrink-0" />
                )}
                <span>
                  <span className="text-primary block font-serif text-lg leading-tight font-semibold">
                    {a.title}
                  </span>
                  <span className="text-muted text-sm">{a.description}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="История">
          <History />
        </Panel>
        <Panel title="Уровни">
          <ol className="space-y-1.5">
            {LEVELS.map((l, i) => (
              <li
                key={l.title}
                className={cn(
                  'flex items-center justify-between rounded-md px-3 py-2 text-sm',
                  i + 1 === lvl.index
                    ? 'bg-primary text-surface'
                    : i + 1 < lvl.index
                      ? 'text-muted'
                      : '',
                )}
              >
                <span className="flex items-center gap-2">
                  {i + 1 < lvl.index && <Check className="text-ok size-3.5" />}
                  {l.title}
                </span>
                <span className="tabular-nums">{l.xp} XP</span>
              </li>
            ))}
          </ol>
          <p className="text-muted mt-3 text-xs">
            XP: урок +30, верный ответ +10, попытка +2, повторение слова +5,
            вопрос преподавателю +3.
          </p>
        </Panel>
      </div>

      <DataPanel />
    </div>
  )
}

function NameEditor({ name }: { name: string }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(name)
  if (!editing)
    return (
      <h1 className="text-primary flex items-center gap-2 font-serif text-[2rem] leading-tight font-semibold">
        <span className="truncate">{name}</span>
        <button
          type="button"
          onClick={() => {
            setValue(name)
            setEditing(true)
          }}
          aria-label="Изменить имя"
          className="text-faint hover:bg-paper hover:text-primary grid size-9 shrink-0 place-items-center rounded-md"
        >
          <Pencil className="size-4" />
        </button>
      </h1>
    )
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) setName(value.trim().slice(0, 40))
        setEditing(false)
      }}
    >
      <label htmlFor="name" className="sr-only">
        Имя
      </label>
      <input
        id="name"
        autoFocus
        value={value}
        maxLength={40}
        onChange={(e) => setValue(e.target.value)}
        className="border-line-strong bg-surface text-primary focus:border-secondary h-12 min-w-0 flex-1 rounded-md border px-3 font-serif text-2xl focus:outline-none"
      />
      <Button
        type="submit"
        size="icon"
        className="size-12"
        aria-label="Сохранить имя"
      >
        <Check />
      </Button>
    </form>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-surface p-4">
      <dt className="text-muted text-xs leading-tight">{label}</dt>
      <dd className="text-primary mt-1 font-serif text-3xl font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  )
}

function Panel({
  title,
  children,
  action,
}: {
  title: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <section className="border-line bg-surface rounded-lg border p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-primary font-serif text-[1.45rem] font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function TopicList({
  items,
}: {
  items: { slug: string; attempts: number; correct: number; accuracy: number }[]
}) {
  return (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={t.slug}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <Link
              href={`/grammar/${t.slug}`}
              className="text-primary hover:text-accent font-semibold"
            >
              {constructionBySlug[t.slug]?.title ?? t.slug}
            </Link>
            <span className="text-muted shrink-0 text-xs tabular-nums">
              {t.correct}/{t.attempts} · {Math.round(t.accuracy * 100)}%
            </span>
          </div>
          <ProgressBar
            value={t.accuracy}
            tone={t.accuracy < 0.7 ? 'accent' : 'ok'}
            className="mt-1.5"
            label={`Точность: ${constructionBySlug[t.slug]?.title ?? t.slug}`}
          />
        </li>
      ))}
    </ul>
  )
}

function ActivityGrid({ activity }: { activity: Record<string, number> }) {
  // 35 дней, выровненных по неделям (пн — первая строка).
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const dow = (today.getDay() + 6) % 7
  const start = today.getTime() - (28 + dow) * DAY
  const cells = Array.from({ length: 35 }, (_, i) => {
    const ts = start + i * DAY
    const key = todayKey(ts)
    return { key, n: activity[key] ?? 0, future: ts > today.getTime() }
  })
  const level = (n: number) => (n === 0 ? 0 : n < 3 ? 1 : n < 8 ? 2 : 3)
  const total = Object.values(activity).reduce((a, b) => a + b, 0)
  return (
    <div>
      <div
        className="grid grid-flow-col grid-rows-7 gap-1.5"
        style={{ gridTemplateColumns: 'repeat(5, minmax(0, 2.25rem))' }}
      >
        {cells.map((c) => (
          <span
            key={c.key}
            title={`${c.key}: ${c.n} действий`}
            className={cn(
              'aspect-square rounded-[3px]',
              c.future
                ? 'bg-transparent'
                : [
                    'bg-paper-deep',
                    'bg-accent/30',
                    'bg-accent/60',
                    'bg-accent',
                  ][level(c.n)],
            )}
          />
        ))}
      </div>
      <p className="text-muted mt-3 text-xs">
        Всего действий: {total}. Тон клетки — число уроков, ответов и повторений
        за день.
      </p>
    </div>
  )
}

function History() {
  const s = useProgress()
  const events = [
    ...Object.entries(s.completedLessons).map(([id, ts]) => ({
      ts,
      text: `Урок «${lessonById[id]?.title ?? id}» пройден`,
      ok: true,
    })),
    ...s.attempts.map((a) => ({
      ts: a.ts,
      text: `${exerciseTypeLabel[a.type]}${a.slug && constructionBySlug[a.slug] ? ` · ${constructionBySlug[a.slug].title}` : ''}`,
      ok: a.correct,
    })),
  ]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 12)
  if (!events.length)
    return (
      <p className="text-muted text-sm">
        История появится после первых уроков и упражнений.
      </p>
    )
  return (
    <ol className="space-y-2">
      {events.map((e, i) => (
        <li key={i} className="flex items-start gap-3 text-sm">
          <span
            className={cn(
              'mt-1.5 size-2 shrink-0 rounded-full',
              e.ok ? 'bg-ok' : 'bg-err',
            )}
            aria-label={e.ok ? 'успешно' : 'ошибка'}
          />
          <span className="flex-1">{e.text}</span>
          <time className="text-faint shrink-0 text-xs">
            {fmt.format(e.ts)}
          </time>
        </li>
      ))}
    </ol>
  )
}

function DataPanel() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `odesa-progress-${todayKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Panel title="Данные">
      <p className="text-muted text-sm leading-relaxed">
        Прогресс хранится в этом браузере (localStorage). Его можно выгрузить в
        файл и загрузить на другом устройстве. Синхронизация через Supabase
        описана в README.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={download}>
          <Download /> Экспорт
        </Button>
        <Button variant="secondary" onClick={() => fileRef.current?.click()}>
          <Upload /> Импорт
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            const ok = importProgress(await f.text())
            setMsg(
              ok
                ? 'Прогресс загружен.'
                : 'Не удалось прочитать файл: это не экспорт ODESA.',
            )
            e.target.value = ''
          }}
        />
        <Button
          variant="ghost"
          className="text-err hover:bg-err-soft"
          onClick={() => {
            if (
              window.confirm(
                'Сбросить весь прогресс? Это действие нельзя отменить.',
              )
            ) {
              resetProgress()
              setMsg('Прогресс сброшен.')
            }
          }}
        >
          <RotateCcw /> Сбросить
        </Button>
      </div>
      {msg && (
        <p role="status" className="text-secondary mt-3 text-sm">
          {msg}
        </p>
      )}
    </Panel>
  )
}
