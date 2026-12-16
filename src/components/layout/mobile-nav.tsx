'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/utils/tailwind'
import { bottomNav, isActive, mainNav, secondaryNav } from './nav'
import { Logo } from './logo'
import { LevelMeter } from '@/components/progress/level-meter'
import { useProgress, levelInfo, useHydrated } from '@/lib/progress-view'

export function MobileTopBar() {
  const s = useProgress()
  const hydrated = useHydrated()
  const lvl = levelInfo(s.xp)
  return (
    <header className="border-line bg-paper/90 sticky top-0 z-30 border-b backdrop-blur lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Logo compact />
        <Link
          href="/profile"
          className="border-line bg-surface text-secondary flex items-center gap-2 rounded-full border py-1 pr-1 pl-3 text-xs font-semibold"
          aria-label="Профиль и прогресс"
        >
          <span>{hydrated ? `${s.xp} XP` : '— XP'}</span>
          <span className="bg-primary text-surface grid size-7 place-items-center rounded-full font-serif text-sm">
            {lvl.index}
          </span>
        </Link>
      </div>
    </header>
  )
}

export function BottomNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const moreActive = !bottomNav.some((i) => isActive(pathname, i.href))

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <nav
        aria-label="Нижняя навигация"
        className="pb-safe border-line bg-surface/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {bottomNav.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold transition-colors',
                    active ? 'text-accent' : 'text-muted',
                  )}
                >
                  <Icon
                    className="size-[22px]"
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  {label}
                </Link>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="more-sheet"
              className={cn(
                'flex h-16 w-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold',
                moreActive ? 'text-accent' : 'text-muted',
              )}
            >
              <Menu className="size-[22px]" strokeWidth={1.8} />
              Ещё
            </button>
          </li>
        </ul>
      </nav>

      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Все разделы"
          id="more-sheet"
        >
          <button
            type="button"
            aria-label="Закрыть меню"
            className="animate-fade bg-ink/30 absolute inset-0"
            onClick={() => setOpen(false)}
          />
          <div className="animate-rise pb-safe border-line bg-surface absolute inset-x-0 bottom-0 rounded-t-xl border-t">
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <p className="eyebrow">Все разделы</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-muted hover:bg-paper grid size-10 place-items-center rounded-full"
                aria-label="Закрыть"
              >
                <X className="size-5" />
              </button>
            </div>
            <ul className="grid grid-cols-3 gap-2 px-4 pb-4">
              {[...mainNav, ...secondaryNav].map(
                ({ href, label, icon: Icon }) => {
                  const active = isActive(pathname, href)
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          'flex h-20 flex-col items-center justify-center gap-2 rounded-lg border text-xs font-semibold',
                          active
                            ? 'border-accent/40 bg-accent-soft text-accent'
                            : 'border-line bg-paper text-primary',
                        )}
                      >
                        <Icon className="size-5" />
                        {label}
                      </Link>
                    </li>
                  )
                },
              )}
            </ul>
            <div
              className="border-line border-t px-5 py-4"
              onClickCapture={() => setOpen(false)}
            >
              <LevelMeter />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
