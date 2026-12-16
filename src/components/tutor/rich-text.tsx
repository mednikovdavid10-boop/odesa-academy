import Link from 'next/link'
import { Fragment } from 'react'

/** Минимальный рендер ответа: абзацы, **жирный**, ссылки на /grammar/slug. Без HTML-инъекций. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-3 text-[0.975rem] leading-relaxed">
      {text
        .trim()
        .split(/\n{2,}/)
        .map((para, i) => (
          <p key={i} className="whitespace-pre-line">
            {renderInline(para)}
          </p>
        ))}
    </div>
  )
}

function renderInline(s: string) {
  const tokens = s.split(/(\*\*[^*]+\*\*|\/grammar\/[a-z-]+)/g)
  return tokens.map((t, i) => {
    if (t.startsWith('**') && t.endsWith('**'))
      return (
        <strong key={i} className="text-primary font-semibold">
          {t.slice(2, -2)}
        </strong>
      )
    if (/^\/grammar\/[a-z-]+$/.test(t))
      return (
        <Link
          key={i}
          href={t}
          className="text-accent font-semibold hover:underline"
        >
          справочник →
        </Link>
      )
    return <Fragment key={i}>{t}</Fragment>
  })
}
