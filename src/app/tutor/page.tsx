import type { Metadata } from 'next'
import { SectionHeading } from '@/components/ui/section-heading'
import { Tutor } from '@/components/tutor/tutor'

export const metadata: Metadata = {
  title: 'Преподаватель',
  description:
    'Проверка предложений, объяснения, упражнения по слабым темам, учебные диалоги и тесты.',
}

export default function TutorPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <SectionHeading
        as="h1"
        eyebrow="Преподаватель"
        title="Разговор с преподавателем"
        description="Проверит вашу фразу, объяснит правило, подберёт упражнения по слабым темам и поговорит с вами в роли одесского персонажа."
      />
      <Tutor />
    </div>
  )
}
