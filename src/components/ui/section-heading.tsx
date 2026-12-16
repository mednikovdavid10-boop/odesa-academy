import { cn } from '@/utils/tailwind'

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  as: Tag = 'h2',
  action,
}: {
  eyebrow?: string
  title: string
  description?: React.ReactNode
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  action?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-end justify-between gap-x-6 gap-y-3',
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <Tag
          className={cn(
            'text-primary font-serif font-semibold tracking-tight',
            Tag === 'h1'
              ? 'text-[2.25rem] leading-[1.05] sm:text-5xl'
              : 'text-[1.75rem] leading-tight sm:text-[2rem]',
          )}
        >
          {title}
        </Tag>
        {description && (
          <div className="text-muted mt-3 text-[0.975rem] leading-relaxed">
            {description}
          </div>
        )}
      </div>
      {action}
    </div>
  )
}
