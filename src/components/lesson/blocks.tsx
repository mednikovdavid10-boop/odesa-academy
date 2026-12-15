import Image from 'next/image'
import {
  BookMarked,
  FlaskConical,
  Lightbulb,
  TriangleAlert,
} from 'lucide-react'
import type { Example, LessonBlock } from '@/lib/types'
import { sourceById } from '@/content/sources'
import { cn } from '@/utils/tailwind'

export function Paragraphs({
  text,
  className,
  dropCap,
}: {
  text: string
  className?: string
  dropCap?: boolean
}) {
  return (
    <div className={cn('prose-odesa', className)}>
      {text.split('\n\n').map((p, i) => (
        <p
          key={i}
          className={cn(
            'whitespace-pre-line',
            dropCap && i === 0 && 'drop-cap',
          )}
        >
          {p}
        </p>
      ))}
    </div>
  )
}

const originLabel: Record<Example['origin'], string> = {
  source: 'из исследования',
  literature: 'из литературы',
  course: 'учебный пример',
}

export function ExampleList({ items }: { items: Example[] }) {
  return (
    <ul className="divide-line border-line bg-surface divide-y overflow-hidden rounded-lg border">
      {items.map((e, i) => (
        <li key={i} className="px-4 py-4 sm:px-5">
          <p className="text-primary font-serif text-[1.35rem] leading-snug">
            {e.odessa}
          </p>
          <p className="text-muted mt-1 text-[0.9375rem]">= {e.standard}</p>
          <p className="text-faint mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="bg-paper text-secondary rounded-sm px-1.5 py-0.5 font-semibold">
              {originLabel[e.origin]}
            </span>
            {e.sourceId && sourceById[e.sourceId] && (
              <span>{sourceById[e.sourceId].authors}</span>
            )}
            {e.note && <span className="text-muted">{e.note}</span>}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function CompareTable({
  rows,
  left = 'Обычный русский',
  right = 'Одесский вариант',
}: {
  rows: { standard: string; marked: string; note?: string }[]
  left?: string
  right?: string
}) {
  return (
    <div className="border-line bg-surface overflow-hidden rounded-lg border">
      <div className="border-line bg-paper text-secondary hidden grid-cols-2 border-b text-xs font-bold tracking-wider uppercase sm:grid">
        <div className="px-4 py-2.5">{left}</div>
        <div className="border-line border-l px-4 py-2.5">{right}</div>
      </div>
      <ul className="divide-line divide-y">
        {rows.map((r, i) => (
          <li key={i} className="grid sm:grid-cols-2">
            <div className="px-4 pt-3 pb-1 sm:py-3">
              <span className="eyebrow mb-1 block sm:hidden">{left}</span>
              <span className="text-muted text-[0.9375rem]">{r.standard}</span>
            </div>
            <div className="sm:border-line px-4 pt-1 pb-3 sm:border-l sm:py-3">
              <span className="eyebrow mb-1 block sm:hidden">{right}</span>
              <span className="text-primary font-serif text-[1.2rem] leading-snug">
                {r.marked}
              </span>
              {r.note && (
                <span className="text-secondary mt-1 block text-xs">
                  {r.note}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

const noteUi = {
  research: {
    icon: FlaskConical,
    cls: 'border-plum/25 bg-plum-soft/60',
    title: 'text-plum',
  },
  warning: {
    icon: TriangleAlert,
    cls: 'border-warn/25 bg-warn-soft/60',
    title: 'text-warn',
  },
  tip: { icon: Lightbulb, cls: 'border-ok/25 bg-ok-soft/60', title: 'text-ok' },
}

export function Note({
  tone,
  title,
  body,
}: {
  tone: keyof typeof noteUi
  title: string
  body: string
}) {
  const ui = noteUi[tone]
  const Icon = ui.icon
  return (
    <aside className={cn('rounded-lg border px-4 py-4 sm:px-5', ui.cls)}>
      <p
        className={cn(
          'mb-1.5 flex items-center gap-2 text-sm font-bold',
          ui.title,
        )}
      >
        <Icon className="size-4" /> {title}
      </p>
      <p className="text-[0.9375rem] leading-relaxed">{body}</p>
    </aside>
  )
}

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-8">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} first={i === 0} />
      ))}
    </div>
  )
}

function BlockTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-primary mb-3 font-serif text-[1.6rem] leading-tight font-semibold">
      {children}
    </h2>
  )
}

function BlockView({ block, first }: { block: LessonBlock; first: boolean }) {
  switch (block.type) {
    case 'text':
      return (
        <section>
          {block.title && <BlockTitle>{block.title}</BlockTitle>}
          <Paragraphs text={block.body} dropCap={first && !block.title} />
        </section>
      )
    case 'note':
      return <Note tone={block.tone} title={block.title} body={block.body} />
    case 'compare':
      return (
        <section>
          {block.title && <BlockTitle>{block.title}</BlockTitle>}
          <CompareTable rows={block.rows} />
        </section>
      )
    case 'examples':
      return (
        <section>
          {block.title && <BlockTitle>{block.title}</BlockTitle>}
          <ExampleList items={block.items} />
        </section>
      )
    case 'terms':
      return (
        <section>
          {block.title && <BlockTitle>{block.title}</BlockTitle>}
          <dl className="grid gap-3 sm:grid-cols-2">
            {block.items.map((t) => (
              <div
                key={t.term}
                className="border-line bg-surface rounded-lg border px-4 py-3"
              >
                <dt className="text-primary font-serif text-xl font-semibold">
                  {t.term}
                </dt>
                <dd className="text-muted mt-1 text-[0.9375rem] leading-relaxed">
                  {t.definition}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )
    case 'quote':
      return (
        <figure className="border-line bg-surface rounded-lg border px-5 py-5 sm:px-7">
          <BookMarked className="text-accent mb-3 size-5" />
          <blockquote className="text-primary font-serif text-[1.5rem] leading-snug italic">
            «{block.text}»
          </blockquote>
          <figcaption className="text-secondary mt-3 text-sm font-semibold">
            {block.author}, {block.work}
          </figcaption>
          <p className="border-line text-muted mt-3 border-t pt-3 text-[0.9375rem] leading-relaxed">
            {block.comment}
          </p>
        </figure>
      )
    case 'dialogue':
      return (
        <section className="border-line bg-surface rounded-lg border">
          <header className="border-line border-b px-5 py-4">
            <h2 className="text-primary font-serif text-[1.5rem] font-semibold">
              {block.title}
            </h2>
            <p className="text-muted text-sm italic">{block.setting}</p>
          </header>
          <ol className="space-y-4 px-5 py-5">
            {block.lines.map((l, i) => (
              <li
                key={i}
                className={cn(
                  'max-w-[34rem]',
                  i % 2 === 1 && 'ml-auto text-right',
                )}
              >
                <p className="eyebrow mb-1">{l.speaker}</p>
                <p
                  className={cn(
                    'inline-block rounded-lg px-4 py-2.5 text-left font-serif text-[1.2rem] leading-snug',
                    i % 2 === 1
                      ? 'bg-primary text-surface'
                      : 'bg-paper-deep text-primary',
                  )}
                >
                  {l.text}
                </p>
                {l.gloss && (
                  <p className="text-secondary mt-1 text-xs">{l.gloss}</p>
                )}
              </li>
            ))}
          </ol>
          <p className="border-line text-muted border-t px-5 py-3 text-xs">
            {block.note}
          </p>
        </section>
      )
    case 'image':
      return (
        <figure>
          <div className="border-line bg-paper-deep overflow-hidden rounded-lg border">
            <Image
              src={block.src}
              alt={block.alt}
              width={1280}
              height={952}
              className="h-auto w-full sepia-[.25]"
              sizes="(min-width: 1024px) 720px, 100vw"
            />
          </div>
          <figcaption className="text-muted mt-2 text-sm">
            {block.caption} <span className="text-faint">{block.credit}</span>
          </figcaption>
        </figure>
      )
  }
}
