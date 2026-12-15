import type { Metadata } from 'next'
import { SectionHeading } from '@/components/ui/section-heading'
import { GrammarIndex } from '@/components/grammar/grammar-index'
import { ResearchMap } from '@/components/grammar/research-map'

export const metadata: Metadata = {
  title: 'Грамматика',
  description:
    'Справочник грамматических конструкций одесского русского с уровнями достоверности и источниками.',
}

export default function GrammarPage() {
  return (
    <div className="space-y-12">
      <SectionHeading
        as="h1"
        eyebrow="Справочник"
        title="Грамматика одесского русского"
        description="Конструкции, которые описаны в исследованиях или устойчиво связываются с одесской речью. Каждая статья построена одинаково: теория, сравнение с нормой, комментарий лингвиста, примеры, ошибки, упражнения и источники."
      />
      <GrammarIndex />
      <ResearchMap />
    </div>
  )
}
