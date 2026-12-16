'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/utils/tailwind'
import { isActive, mainNav, secondaryNav } from './nav'
import { Logo } from './logo'
import { LevelMeter } from '@/components/progress/level-meter'

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="border-line bg-surface/70 fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r backdrop-blur lg:flex">
      <div className="px-6 pt-7 pb-6">
        <Logo />
      </div>
      <nav
        aria-label="Основная навигация"
        className="flex-1 overflow-y-auto px-3"
      >
        <ul className="space-y-0.5">
          {mainNav.map((item) => (
            <SideLink
              key={item.href}
              {...item}
              active={isActive(pathname, item.href)}
            />
          ))}
        </ul>
        <p className="eyebrow mt-7 mb-2 px-3">Инструменты</p>
        <ul className="space-y-0.5">
          {secondaryNav.map((item) => (
            <SideLink
              key={item.href}
              {...item}
              active={isActive(pathname, item.href)}
            />
          ))}
        </ul>
      </nav>
      <div className="border-line border-t p-4">
        <LevelMeter />
      </div>
    </aside>
  )
}

function SideLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
}) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex h-10 items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium transition-colors',
          active
            ? 'bg-paper-deep text-primary'
            : 'text-muted hover:bg-paper hover:text-primary',
        )}
      >
        {active && (
          <span
            aria-hidden
            className="bg-accent absolute top-2 bottom-2 left-0 w-0.5 rounded-full"
          />
        )}
        <Icon className="size-[18px]" />
        {label}
      </Link>
    </li>
  )
}
