import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Practice } from '@/components/practice/practice'

export const metadata: Metadata = {
  title: 'Практика',
  description:
    'Тренажёр: восемь типов упражнений, повторение, слабые темы и контрольный тест.',
}

export default function PracticePage() {
  return (
    <Suspense fallback={<p className="text-muted">Загрузка тренажёра…</p>}>
      <Practice />
    </Suspense>
  )
}
