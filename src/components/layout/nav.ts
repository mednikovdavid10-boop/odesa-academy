import {
  BookOpen,
  BookText,
  GraduationCap,
  Home,
  Library,
  MessagesSquare,
  NotebookPen,
  ScrollText,
  User,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

export const mainNav: NavItem[] = [
  { href: '/', label: 'Главная', icon: Home },
  { href: '/learn', label: 'Обучение', icon: GraduationCap },
  { href: '/grammar', label: 'Грамматика', icon: BookText },
  { href: '/dictionary', label: 'Словарь', icon: BookOpen },
  { href: '/practice', label: 'Практика', icon: NotebookPen },
  { href: '/library', label: 'Библиотека', icon: Library },
  { href: '/profile', label: 'Профиль', icon: User },
]

export const secondaryNav: NavItem[] = [
  { href: '/tutor', label: 'Преподаватель', icon: MessagesSquare },
  { href: '/sources', label: 'Источники', icon: ScrollText },
]

/** Нижняя панель на телефоне: 4 основных раздела + «Ещё». */
export const bottomNav: NavItem[] = [
  { href: '/', label: 'Главная', icon: Home },
  { href: '/learn', label: 'Обучение', icon: GraduationCap },
  { href: '/practice', label: 'Практика', icon: NotebookPen },
  { href: '/dictionary', label: 'Словарь', icon: BookOpen },
]

export function isActive(pathname: string, href: string) {
  return href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`)
}
