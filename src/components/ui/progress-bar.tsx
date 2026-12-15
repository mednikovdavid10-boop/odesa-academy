import { cn } from '@/utils/tailwind'

export function ProgressBar({
  value,
  className,
  label,
  tone = 'accent',
}: {
  value: number
  className?: string
  label?: string
  tone?: 'accent' | 'primary' | 'ok'
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        'bg-paper-deep h-1.5 w-full overflow-hidden rounded-full',
        className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-700 ease-out',
          tone === 'accent' && 'bg-accent',
          tone === 'primary' && 'bg-primary',
          tone === 'ok' && 'bg-ok',
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
