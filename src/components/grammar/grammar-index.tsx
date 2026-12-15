'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { Confidence, Influence } from '@/lib/types'
import { categoryLabel, constructions } from '@/content/grammar'
import { Chip } from '@/components/ui/chip'
import {
  ConfidenceBadge,
  InfluenceBadge,
  confidenceMeta,
  influenceMeta,
} from '@/components/ui/confidence-badge'

const confidences = Object.keys(confidenceMeta) as Confidence[]
const influences = (Object.keys(influenceMeta) as Influence[]).filter((i) =>
  constructions.some((c) => c.influence === i),
)

export function GrammarIndex() {
  const [conf, setConf] = useState<Confidence | 'all'>('all')
  const [infl, setInfl] = useState<Influence | 'all'>('all')
  const list = useMemo(
    () =>
      constructions.filter(
        (c) =>
          (conf === 'all' || c.confidence === conf) &&
          (infl === 'all' || c.influence === infl),
      ),
    [conf, infl],
  )
  return (
    <section className="space-y-5">
      <div className="space-y-3">
        <FilterRow label="Достоверность">
          <Chip active={conf === 'all'} onClick={() => setConf('all')}>
            Все
          </Chip>
          {confidences
            .filter((c) => constructions.some((x) => x.confidence === c))
            .map((c) => (
              <Chip key={c} active={conf === c} onClick={() => setConf(c)}>
                {confidenceMeta[c].label}
              </Chip>
            ))}
        </FilterRow>
        <FilterRow label="Влияние">
          <Chip active={infl === 'all'} onClick={() => setInfl('all')}>
            Все
          </Chip>
          {influences.map((i) => (
            <Chip key={i} active={infl === i} onClick={() => setInfl(i)}>
              {influenceMeta[i].short}
            </Chip>
          ))}
        </FilterRow>
      </div>
      <p className="text-muted text-sm" aria-live="polite">
        Найдено: {list.length}
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/grammar/${c.slug}`}
              className="group border-line bg-surface hover:border-secondary active:bg-paper flex h-full flex-col rounded-lg border p-5 transition-colors"
            >
              <span className="eyebrow">{categoryLabel[c.category]}</span>
              <span className="text-primary mt-1.5 font-serif text-[1.45rem] leading-tight font-semibold">
                {c.title}
              </span>
              <span className="text-muted mt-2 text-sm leading-relaxed">
                {c.short}
              </span>
              <span className="bg-paper text-primary mt-3 rounded-md px-3 py-2 font-serif text-lg leading-snug">
                {c.marked}
              </span>
              <span className="mt-4 flex flex-wrap items-center gap-2">
                <ConfidenceBadge value={c.confidence} />
                <InfluenceBadge value={c.influence} />
                <ArrowRight className="text-faint group-hover:text-accent ml-auto size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function FilterRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span className="text-muted hidden w-28 shrink-0 text-xs font-semibold sm:block">
        {label}
      </span>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {children}
      </div>
    </div>
  )
}
