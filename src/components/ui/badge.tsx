import * as React from 'react'
import { cn } from '@/utils/tailwind'

const tones = {
  neutral: 'border-line bg-paper text-secondary',
  ok: 'border-ok/25 bg-ok-soft text-ok',
  warn: 'border-warn/25 bg-warn-soft text-warn',
  plum: 'border-plum/25 bg-plum-soft text-plum',
  err: 'border-err/25 bg-err-soft text-err',
  accent: 'border-accent/25 bg-accent-soft text-accent',
  dark: 'border-primary bg-primary text-surface',
} as const

export type BadgeTone = keyof typeof tones

export function Badge({
  tone = 'neutral',
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
