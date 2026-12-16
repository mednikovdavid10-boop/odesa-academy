import type { Metadata } from 'next'
import { SectionHeading } from '@/components/ui/section-heading'
import { CourseMap } from '@/components/lesson/course-map'

export const metadata: Metadata = {
  title: 'Обучение',
  description:
    'Курс из шести модулей: история, грамматика, лексика, разговорная речь, литература, практикум.',
}

export default function LearnPage() {
  return (
    <div className="space-y-10">
      <SectionHeading
        as="h1"
        eyebrow="Обучение"
        title="Курс одесского русского"
        description="Шесть модулей — от истории языкового контакта к собственной речи. Центр курса — грамматика: каждая конструкция снабжена уровнем достоверности и источниками."
      />
      <CourseMap detailed />
    </div>
  )
}
