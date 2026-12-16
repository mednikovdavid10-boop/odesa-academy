'use client'

import { Check, X } from 'lucide-react'
import { cn } from '@/utils/tailwind'

/** Список вариантов с подсветкой и пояснением после ответа. */
export function OptionList({
  options,
  selected,
  onSelect,
  revealed,
  isCorrect,
  why,
  serif = true,
}: {
  options: string[]
  selected: number | null
  onSelect: (i: number) => void
  revealed: boolean
  isCorrect: (i: number) => boolean
  why?: (i: number) => string | undefined
  serif?: boolean
}) {
  return (
    <ul className="space-y-2.5" role="radiogroup">
      {options.map((text, i) => {
        const correct = isCorrect(i)
        const chosen = selected === i
        const explanation = revealed ? why?.(i) : undefined
        return (
          <li key={i}>
            <button
              type="button"
              role="radio"
              aria-checked={chosen}
              disabled={revealed}
              onClick={() => onSelect(i)}
              className={cn(
                'flex w-full items-start gap-3 rounded-md border px-4 py-3.5 text-left transition-colors disabled:cursor-default',
                !revealed && chosen && 'border-primary bg-paper-deep',
                !revealed &&
                  !chosen &&
                  'border-line bg-surface hover:border-secondary',
                revealed && correct && 'border-ok/50 bg-ok-soft',
                revealed && !correct && chosen && 'border-err/50 bg-err-soft',
                revealed &&
                  !correct &&
                  !chosen &&
                  'border-line bg-surface opacity-80',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold',
                  revealed && correct
                    ? 'border-ok bg-ok text-surface'
                    : revealed && chosen
                      ? 'border-err bg-err text-surface'
                      : chosen
                        ? 'border-primary bg-primary text-surface'
                        : 'border-line-strong text-muted',
                )}
              >
                {revealed && correct ? (
                  <Check className="size-3.5" />
                ) : revealed && chosen ? (
                  <X className="size-3.5" />
                ) : (
                  String.fromCharCode(1040 + i)
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    'text-ink block',
                    serif
                      ? 'font-serif text-[1.2rem] leading-snug'
                      : 'text-[0.9375rem]',
                  )}
                >
                  {text}
                </span>
                {explanation && (
                  <span className="text-muted mt-1.5 block text-sm leading-relaxed">
                    {explanation}
                  </span>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
