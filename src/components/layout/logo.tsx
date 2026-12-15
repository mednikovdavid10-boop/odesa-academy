import Link from 'next/link'
import { cn } from '@/utils/tailwind'

export function Logo({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex items-center gap-3', className)}
      aria-label="ODESA — на главную"
    >
      <span
        aria-hidden
        className="border-primary/80 text-primary group-hover:bg-primary group-hover:text-surface grid size-9 place-items-center rounded-md border font-serif text-xl font-bold transition-colors"
      >
        О
      </span>
      <span className="leading-none">
        <span className="text-primary block font-serif text-[1.45rem] font-bold tracking-[0.18em]">
          ODESA
        </span>
        {!compact && (
          <span className="text-secondary mt-1 block text-[0.625rem] font-semibold tracking-[0.08em] uppercase">
            Академия одесского русского
          </span>
        )}
      </span>
    </Link>
  )
}
