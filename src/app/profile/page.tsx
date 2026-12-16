import type { Metadata } from 'next'
import { Profile } from '@/components/profile/profile'

export const metadata: Metadata = {
  title: 'Профиль',
  description: 'Прогресс, статистика, повторение и достижения.',
}

export default function ProfilePage() {
  return <Profile />
}
