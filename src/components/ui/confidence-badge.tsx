import { Badge, type BadgeTone } from './badge'
import type { Confidence, Influence } from '@/lib/types'

export const confidenceMeta: Record<
  Confidence,
  { label: string; tone: BadgeTone; description: string }
> = {
  confirmed: {
    label: 'Подтверждено',
    tone: 'ok',
    description: 'Описано в научных источниках.',
  },
  probable: {
    label: 'Вероятно',
    tone: 'warn',
    description: 'Согласуется с исследованиями, происхождение обсуждается.',
  },
  literary: {
    label: 'Литература',
    tone: 'plum',
    description: 'Засвидетельствовано в художественных текстах.',
  },
  popular: {
    label: 'Популярное',
    tone: 'neutral',
    description: 'Известно из популярных источников, научно не проверено.',
  },
  insufficient: {
    label: 'Мало данных',
    tone: 'err',
    description: 'Данных для выводов недостаточно.',
  },
}

export const influenceMeta: Record<
  Influence,
  { label: string; short: string }
> = {
  yiddish: { label: 'Влияние идиша', short: 'Идиш' },
  ukrainian: { label: 'Влияние украинского', short: 'Украинский' },
  russian: { label: 'Обычный русский', short: 'Русский' },
  ambiguous: { label: 'Неоднозначный случай', short: 'Неоднозначно' },
}

export function ConfidenceBadge({
  value,
  className,
}: {
  value: Confidence
  className?: string
}) {
  const m = confidenceMeta[value]
  return (
    <Badge tone={m.tone} title={m.description} className={className}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {m.label}
    </Badge>
  )
}

export function InfluenceBadge({ value }: { value: Influence }) {
  return <Badge tone="neutral">{influenceMeta[value].short}</Badge>
}
