import { cn } from '@/utils/tailwind'

/** Типографский разделитель: линия — ромб — линия. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('text-line-strong flex items-center gap-3', className)}
    >
      <span className="bg-line h-px flex-1" />
      <svg width="8" height="8" viewBox="0 0 8 8" className="fill-secondary/60">
        <path d="M4 0 8 4 4 8 0 4z" />
      </svg>
      <span className="bg-line h-px flex-1" />
    </div>
  )
}
