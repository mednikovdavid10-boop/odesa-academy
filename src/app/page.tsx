import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  BookText,
  Library,
  MessagesSquare,
  NotebookPen,
  ScrollText,
} from 'lucide-react'
import { constructions } from '@/content/grammar'
import { words } from '@/content/lexicon'
import { exercises } from '@/content/exercises'
import { sources } from '@/content/sources'
import { buttonVariants } from '@/components/ui/button'
import { SectionHeading } from '@/components/ui/section-heading'
import { ContinueCard } from '@/components/home/continue-card'
import { CourseMap } from '@/components/lesson/course-map'
import { ConfidenceBadge } from '@/components/ui/confidence-badge'

const quick = [
  {
    href: '/grammar',
    title: 'Грамматический справочник',
    text: `${constructions.length} конструкций с уровнями достоверности`,
    icon: BookText,
  },
  {
    href: '/dictionary',
    title: 'Словарь',
    text: `${words.length} слов: значение, происхождение, пример`,
    icon: BookOpen,
  },
  {
    href: '/practice',
    title: 'Тренажёр',
    text: `${exercises.length} упражнений восьми типов`,
    icon: NotebookPen,
  },
  {
    href: '/library',
    title: 'Библиотека',
    text: 'Бабель и Жванецкий: разбор языка',
    icon: Library,
  },
  {
    href: '/tutor',
    title: 'Преподаватель',
    text: 'Проверка фраз, объяснения, диалог',
    icon: MessagesSquare,
  },
  {
    href: '/sources',
    title: 'Источники',
    text: `${sources.length} работ — что и чем подтверждено`,
    icon: ScrollText,
  },
]

export default function HomePage() {
  return (
    <div className="space-y-14 sm:space-y-16">
      <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="animate-rise">
          <p className="eyebrow mb-4">Академия одесского русского языка</p>
          <h1 className="text-primary font-serif text-[2.6rem] leading-[1.02] font-semibold tracking-tight sm:text-6xl">
            Научитесь говорить на языке старой Одессы
          </h1>
          <p className="text-muted mt-5 max-w-xl text-[1.075rem] leading-relaxed">
            Исследуйте грамматику, лексику и еврейское языковое наследие
            одесского русского.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/learn" className={buttonVariants({ size: 'lg' })}>
              Продолжить обучение <ArrowRight />
            </Link>
            <Link
              href="/grammar"
              className={buttonVariants({ size: 'lg', variant: 'secondary' })}
            >
              Исследовать грамматику
            </Link>
          </div>
        </div>
        <figure className="animate-fade">
          <div className="paper-grain border-line bg-paper-deep relative overflow-hidden rounded-lg border">
            <Image
              src="/archive/richelieu-stairs-1890s.jpg"
              alt="Ришельевская (Потёмкинская) лестница в Одессе, фотохром 1890-х годов"
              width={1280}
              height={952}
              priority
              sizes="(min-width: 1024px) 480px, 100vw"
              className="h-auto w-full sepia-[.3]"
            />
          </div>
          <figcaption className="text-muted mt-2 text-xs leading-relaxed">
            Ришельевская лестница, 1890-е. Detroit Publishing Co. / Library of
            Congress (LCCN 91705299), общественное достояние.
          </figcaption>
        </figure>
      </section>

      <ContinueCard />

      <section className="border-line bg-paper-deep/60 grid gap-6 rounded-lg border p-5 sm:p-7 md:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="eyebrow mb-2">Принцип академии</p>
          <h2 className="text-primary font-serif text-[1.75rem] leading-tight font-semibold">
            Мы различаем знание и легенду
          </h2>
          <p className="text-muted mt-3 text-[0.9375rem] leading-relaxed">
            У каждой конструкции и каждого слова есть метка: что подтверждено
            исследованиями, что вероятно, что известно лишь из литературы или
            популярных сборников. Если данных нет — мы так и пишем.
          </p>
        </div>
        <ul className="grid gap-2 self-center sm:grid-cols-2">
          {(
            [
              ['confirmed', 'описано в научных работах'],
              ['probable', 'согласуется с данными, спорно'],
              ['literary', 'встречается в художественных текстах'],
              ['popular', 'популярное, не проверено'],
              ['insufficient', 'данных недостаточно'],
            ] as const
          ).map(([c, t]) => (
            <li
              key={c}
              className="bg-surface flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm"
            >
              <ConfidenceBadge value={c} />
              <span className="text-muted">{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Карта курса"
          title="Шесть модулей"
          action={
            <Link
              href="/learn"
              className="text-accent inline-flex min-h-11 items-center text-sm font-semibold hover:underline"
            >
              Все уроки →
            </Link>
          }
        />
        <CourseMap />
      </section>

      <section className="space-y-6">
        <SectionHeading eyebrow="Быстрый доступ" title="Инструменты" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quick.map(({ href, title, text, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="group border-line bg-surface hover:border-secondary active:bg-paper flex h-full items-start gap-4 rounded-lg border p-5 transition-colors"
              >
                <span className="border-line bg-paper text-secondary group-hover:text-accent grid size-10 shrink-0 place-items-center rounded-md border transition-colors">
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="text-primary block font-serif text-xl leading-tight font-semibold">
                    {title}
                  </span>
                  <span className="text-muted mt-1 block text-sm">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
