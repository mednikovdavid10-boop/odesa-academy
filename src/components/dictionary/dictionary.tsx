'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { LayoutList, Rows3, Search, Star, X } from 'lucide-react'
import type { Confidence, WordCategory } from '@/lib/types'
import { wordCategoryLabel, words } from '@/content/lexicon'
import { normalize } from '@/lib/checker'
import { useHydrated, useProgress } from '@/lib/progress'
import { Chip } from '@/components/ui/chip'
import { Segmented } from '@/components/ui/segmented'
import { confidenceMeta } from '@/components/ui/confidence-badge'
import { WordCard } from './word-card'
import { cn } from '@/utils/tailwind'

const sorted = [...words].sort((a, b) => a.word.localeCompare(b.word, 'ru'))
const firstLetter = (w: string) => w[0].toUpperCase().replace('Ё', 'Е')
const letters = [...new Set(sorted.map((w) => firstLetter(w.word)))]
const categories = (Object.keys(wordCategoryLabel) as WordCategory[]).filter(
  (c) => words.some((w) => w.category === c),
)
const confidences = (Object.keys(confidenceMeta) as Confidence[]).filter((c) =>
  words.some((w) => w.confidence === c),
)

export function Dictionary() {
  const s = useProgress()
  const hydrated = useHydrated()
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query)
  const [letter, setLetter] = useState<string | null>(null)
  const [cat, setCat] = useState<WordCategory | 'all'>('all')
  const [conf, setConf] = useState<Confidence | 'all'>('all')
  const [favOnly, setFavOnly] = useState(false)
  const [view, setView] = useState<'detailed' | 'compact'>('detailed')

  const list = useMemo(() => {
    const nq = normalize(q)
    return sorted.filter((w) => {
      if (letter && firstLetter(w.word) !== letter) return false
      if (cat !== 'all' && w.category !== cat) return false
      if (conf !== 'all' && w.confidence !== conf) return false
      if (favOnly && !s.favorites.includes(w.id)) return false
      if (nq) {
        const hay = normalize(
          `${w.word} ${w.meaning} ${w.originLanguage} ${w.example}`,
        )
        if (!hay.includes(nq)) return false
      }
      return true
    })
  }, [q, letter, cat, conf, favOnly, s.favorites])

  const reset = () => {
    setQuery('')
    setLetter(null)
    setCat('all')
    setConf('all')
    setFavOnly(false)
  }
  const filtered = query || letter || cat !== 'all' || conf !== 'all' || favOnly

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="text-faint pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти слово, значение или язык…"
          aria-label="Поиск по словарю"
          enterKeyHint="search"
          className="border-line-strong bg-surface text-primary placeholder:text-faint focus:border-secondary h-14 w-full rounded-lg border pr-12 pl-12 font-serif text-xl placeholder:font-sans placeholder:text-base focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Очистить поиск"
            className="text-muted hover:bg-paper absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-md"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <nav
        aria-label="Алфавит"
        className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        <ul className="flex gap-1 sm:flex-wrap">
          {letters.map((l) => (
            <li key={l}>
              <button
                type="button"
                onClick={() => setLetter(letter === l ? null : l)}
                aria-pressed={letter === l}
                className={cn(
                  'grid size-10 place-items-center rounded-md font-serif text-lg font-semibold transition-colors',
                  letter === l
                    ? 'bg-primary text-surface'
                    : 'text-secondary hover:bg-surface hover:text-primary',
                )}
              >
                {l}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-2.5">
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="group"
          aria-label="Категория"
        >
          <Chip active={cat === 'all'} onClick={() => setCat('all')}>
            Все категории
          </Chip>
          {categories.map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
              {wordCategoryLabel[c]}
            </Chip>
          ))}
        </div>
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="group"
          aria-label="Достоверность"
        >
          <Chip active={favOnly} onClick={() => setFavOnly(!favOnly)}>
            <Star className={cn('size-3.5', favOnly && 'fill-current')} />{' '}
            Избранное{hydrated ? ` · ${s.favorites.length}` : ''}
          </Chip>
          <Chip active={conf === 'all'} onClick={() => setConf('all')}>
            Любая достоверность
          </Chip>
          {confidences.map((c) => (
            <Chip key={c} active={conf === c} onClick={() => setConf(c)}>
              {confidenceMeta[c].label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted text-sm" aria-live="polite">
          {list.length} {plural(list.length, 'слово', 'слова', 'слов')}
          {filtered && (
            <button
              type="button"
              onClick={reset}
              className="text-accent ml-3 font-semibold hover:underline"
            >
              Сбросить фильтры
            </button>
          )}
        </p>
        <Segmented
          label="Вид"
          value={view}
          onChange={setView}
          options={[
            {
              value: 'detailed',
              label: (
                <>
                  <LayoutList /> Подробно
                </>
              ),
            },
            {
              value: 'compact',
              label: (
                <>
                  <Rows3 /> Компактно
                </>
              ),
            },
          ]}
        />
      </div>

      {list.length === 0 ? (
        <p className="border-line-strong text-muted rounded-lg border border-dashed p-8 text-center">
          {favOnly && s.favorites.length === 0
            ? 'В избранном пока пусто. Отметьте слова звёздочкой — они попадут в интервальное повторение.'
            : 'Ничего не найдено. Попробуйте другое написание или сбросьте фильтры.'}
        </p>
      ) : view === 'compact' ? (
        <ul className="divide-line border-line bg-surface divide-y overflow-hidden rounded-lg border">
          {list.map((w) => (
            <li key={w.id}>
              <WordCard w={w} compact favorite={s.favorites.includes(w.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {list.map((w) => (
            <li key={w.id}>
              <WordCard
                w={w}
                compact={false}
                favorite={s.favorites.includes(w.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}
