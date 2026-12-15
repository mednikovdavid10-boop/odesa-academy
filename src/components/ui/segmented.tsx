'use client'

import { cn } from '@/utils/tailwind'

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: React.ReactNode }[]
  label: string
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'border-line bg-paper inline-flex rounded-md border p-0.5',
        className,
      )}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-[5px] px-3 text-sm font-semibold transition-colors [&_svg]:size-4',
            value === o.value
              ? 'bg-surface text-primary shadow-sm'
              : 'text-muted hover:text-primary',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
