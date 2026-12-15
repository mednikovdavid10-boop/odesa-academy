import type { Metadata } from 'next'
import { SectionHeading } from '@/components/ui/section-heading'
import { Dictionary } from '@/components/dictionary/dictionary'

export const metadata: Metadata = {
  title: 'Словарь',
  description:
    'Словарь одесской лексики: значение, происхождение, пример и уровень достоверности.',
}

export default function DictionaryPage() {
  return (
    <div className="space-y-8">
      <SectionHeading
        as="h1"
        eyebrow="Словарь"
        title="Лексика старой Одессы"
        description="Идишизмы, украинизмы, южнорусские и жаргонные слова. Этимологии жаргона часто спорны — мы указываем уровень достоверности для каждого слова. Звёздочка добавляет слово в избранное и в интервальное повторение."
      />
      <Dictionary />
    </div>
  )
}
