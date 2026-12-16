import { Sidebar } from './sidebar'
import { BottomNav, MobileTopBar } from './mobile-nav'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="paper-grain min-h-dvh">
      <a
        href="#main"
        className="bg-primary text-surface sr-only z-[60] rounded-md px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Перейти к содержанию
      </a>
      <Sidebar />
      <MobileTopBar />
      <div className="lg:pl-64">
        <main
          id="main"
          className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16"
        >
          {children}
        </main>
        <footer className="text-muted mx-auto hidden max-w-6xl px-10 pb-10 text-xs lg:block">
          <div className="rule-double mb-4" />
          ODESA — учебный проект об историческом одесском русском. Уровень
          достоверности указан для каждого утверждения; источники — в разделе
          «Источники».
        </footer>
      </div>
      <BottomNav />
    </div>
  )
}
