'use client'

import Link from 'next/link'
import {
  levelInfo,
  useHydrated,
  useProgress,
  orderedProgress,
} from '@/lib/progress-view'
import { ProgressBar } from '@/components/ui/progress-bar'

export function LevelMeter() {
  const s = useProgress()
  const hydrated = useHydrated()
  const lvl = levelInfo(s.xp)
  const course = orderedProgress(s)
  return (
    <Link
      href="/profile"
      className="hover:bg-paper block rounded-md p-2 transition-colors"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-primary font-serif text-lg font-semibold">
          {hydrated ? lvl.title : '…'}
        </span>
        <span className="text-secondary text-xs font-semibold">
          {hydrated ? `${s.xp} XP` : ''}
        </span>
      </div>
      <ProgressBar
        value={hydrated ? course.ratio : 0}
        className="mt-2"
        label="Прогресс курса"
      />
      <p className="text-muted mt-1.5 text-xs">
        {hydrated
          ? `Курс: ${course.done} из ${course.total} уроков`
          : 'Загрузка прогресса'}
      </p>
    </Link>
  )
}
