'use client'

import Link from 'next/link'
import { CheckCircle2, Circle, CircleDot } from 'lucide-react'
import { lessonById, modules } from '@/content/course'
import {
  moduleProgress,
  resumeLesson,
  useHydrated,
  useProgress,
} from '@/lib/progress-view'
import { ProgressBar } from '@/components/ui/progress-bar'
import { cn } from '@/utils/tailwind'

/** Карта курса: модули с уроками и прогрессом. */
export function CourseMap({ detailed = false }: { detailed?: boolean }) {
  const s = useProgress()
  const hydrated = useHydrated()
  const current = hydrated ? resumeLesson(s).id : undefined

  return (
    <ol
      className={cn(
        'grid gap-4',
        detailed ? 'lg:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-3',
      )}
    >
      {modules.map((m) => {
        const p = moduleProgress(s, m.id)
        return (
          <li
            key={m.id}
            className="border-line bg-surface flex flex-col rounded-lg border"
          >
            <div className="flex items-start gap-4 p-5">
              <span className="text-line-strong font-serif text-[2.75rem] leading-none font-semibold tabular-nums">
                {String(m.number).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">{m.subtitle}</p>
                <h2 className="text-primary mt-1 font-serif text-2xl leading-tight font-semibold">
                  {m.title}
                </h2>
                {detailed && (
                  <p className="text-muted mt-2 text-sm leading-relaxed">
                    {m.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-3">
                  <ProgressBar
                    value={p.ratio}
                    label={`Прогресс модуля ${m.title}`}
                    className="flex-1"
                  />
                  <span className="text-muted text-xs font-semibold tabular-nums">
                    {p.done}/{p.total}
                  </span>
                </div>
              </div>
            </div>
            {detailed && (
              <ul className="divide-line border-line mt-auto divide-y border-t">
                {m.lessonIds.map((id) => {
                  const l = lessonById[id]
                  const done = Boolean(s.completedLessons[id])
                  const isCurrent = id === current && !done
                  const Icon = done
                    ? CheckCircle2
                    : isCurrent
                      ? CircleDot
                      : Circle
                  return (
                    <li key={id}>
                      <Link
                        href={`/learn/${id}`}
                        className={cn(
                          'hover:bg-paper flex min-h-12 items-center gap-3 px-5 py-2.5 text-[0.9375rem] transition-colors',
                          isCurrent && 'bg-accent-soft/40',
                        )}
                      >
                        <Icon
                          className={cn(
                            'size-4 shrink-0',
                            done
                              ? 'text-ok'
                              : isCurrent
                                ? 'text-accent'
                                : 'text-line-strong',
                          )}
                          aria-label={
                            done
                              ? 'пройден'
                              : isCurrent
                                ? 'текущий'
                                : 'не пройден'
                          }
                        />
                        <span
                          className={cn(
                            'flex-1',
                            done ? 'text-muted' : 'text-ink',
                          )}
                        >
                          {l.title}
                        </span>
                        <span className="text-faint text-xs tabular-nums">
                          {l.minutes} мин
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
            {!detailed && (
              <Link
                href={`/learn/${m.lessonIds.find((id) => !s.completedLessons[id]) ?? m.lessonIds[0]}`}
                className="border-line text-accent hover:bg-paper mt-auto border-t px-5 py-3 text-sm font-semibold transition-colors"
              >
                {p.done === 0
                  ? 'Начать модуль'
                  : p.done === p.total
                    ? 'Повторить'
                    : 'Продолжить'}{' '}
                →
              </Link>
            )}
          </li>
        )
      })}
    </ol>
  )
}
