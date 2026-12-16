import { z } from 'zod'

export const confidenceValues = [
  'confirmed',
  'probable',
  'literary',
  'popular',
  'insufficient',
] as const

/** Структурированный ответ при проверке предложения (общий для ИИ и локального режима). */
export const SentenceCheckSchema = z.object({
  original: z
    .string()
    .describe('Исходное предложение пользователя без изменений'),
  verdict: z
    .enum(['good', 'minor_issues', 'errors', 'neutral', 'pastiche'])
    .describe(
      'good — конструкции употреблены верно; minor_issues — мелкие недочёты; errors — грамматические ошибки в конструкциях; neutral — обычный русский без одесских черт; pastiche — перегружено чертами, звучит как пародия',
    ),
  corrected: z
    .string()
    .describe('Исправленный вариант (или исходный, если исправлять нечего)'),
  explanation: z.string().describe('Объяснение на русском, 2–5 предложений'),
  features: z
    .array(
      z.object({
        fragment: z.string(),
        construction: z
          .string()
          .describe('slug конструкции из базы знаний или "lexicon"/"other"'),
        comment: z.string(),
        ok: z.boolean(),
      }),
    )
    .describe('Найденные характерные черты'),
  rules: z.array(z.string()).describe('slug связанных правил из базы знаний'),
  confidence: z
    .enum(confidenceValues)
    .describe('Степень достоверности рекомендации по шкале базы знаний'),
})

export type SentenceCheck = z.infer<typeof SentenceCheckSchema>

export type TutorMode = 'check' | 'explain' | 'exercise' | 'dialogue'

export interface TutorMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface TutorRequest {
  mode: TutorMode
  message: string
  history?: TutorMessage[]
  weakTopics?: string[]
}

export type TutorResponse =
  | { kind: 'check'; result: SentenceCheck; engine: 'ai' | 'local' }
  | { kind: 'text'; text: string; engine: 'ai' | 'local' }
