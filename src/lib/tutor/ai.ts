import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { buildKnowledgeBase, TUTOR_SYSTEM_PROMPT } from './knowledge'
import {
  SentenceCheckSchema,
  type TutorRequest,
  type TutorResponse,
} from './types'

/**
 * Серверный сервис ИИ-преподавателя (Claude API).
 * Ключ читается только на сервере из переменных окружения и никогда
 * не попадает в клиентский бандл.
 */

const MODEL = process.env.ODESA_TUTOR_MODEL || 'claude-opus-5-5'

export function isAiConfigured(): boolean {
  return Boolean(
    process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN,
  )
}

let client: Anthropic | null = null
function getClient() {
  client ??= new Anthropic()
  return client
}

let knowledgeCache: string | null = null
function system(): Anthropic.Beta.BetaTextBlockParam[] {
  knowledgeCache ??= buildKnowledgeBase()
  return [
    {
      type: 'text',
      text: `${TUTOR_SYSTEM_PROMPT}\n\n# База знаний курса\n\n${knowledgeCache}`,
      // Системный промпт стабилен — кешируем его.
      cache_control: { type: 'ephemeral' },
    },
  ]
}

/**
 * Серверный fallback: если классификатор безопасности отклонит запрос,
 * API само повторит его на подходящей модели (бета-функция).
 */
const FALLBACK: {
  betas: Anthropic.Beta.AnthropicBeta[]
  fallbacks: 'default'
} = {
  betas: ['server-side-fallback-2026-07-01'],
  fallbacks: 'default',
}

const modeInstruction: Record<TutorRequest['mode'], string> = {
  check:
    'Проверь предложение ученика. Определи использованные конструкции, ошибки, предложи исправленный вариант и укажи достоверность рекомендации.',
  explain: 'Объясни вопрос ученика, опираясь только на базу знаний.',
  exercise:
    'Составь 3 новых упражнения по слабым темам ученика (разных типов: выбор, трансформация, заполнение пропуска). Ответы дай в конце после строки «Ответы:».',
  dialogue:
    'Веди учебный диалог в роли одесского персонажа. После реплики ученика в скобках кратко оцени его конструкции.',
}

export class TutorRefusalError extends Error {}

export async function askTutor(req: TutorRequest): Promise<TutorResponse> {
  const anthropic = getClient()
  const weak = req.weakTopics?.length
    ? `\nСлабые темы ученика: ${req.weakTopics.join(', ')}.`
    : ''
  const history: Anthropic.Beta.BetaMessageParam[] = (req.history ?? [])
    .slice(-12)
    .map((m) => ({
      role: m.role,
      content: m.content,
    }))
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    ...history,
    {
      role: 'user',
      content: `[Режим: ${req.mode}] ${modeInstruction[req.mode]}${weak}\n\n${req.message}`,
    },
  ]

  if (req.mode === 'check') {
    const response = await anthropic.beta.messages.parse({
      ...FALLBACK,
      model: MODEL,
      max_tokens: 4000,
      system: system(),
      output_config: {
        effort: 'medium',
        format: betaZodOutputFormat(SentenceCheckSchema),
      },
      messages,
    })
    if (response.stop_reason === 'refusal') throw new TutorRefusalError()
    if (!response.parsed_output)
      throw new Error('Пустой структурированный ответ')
    return { kind: 'check', result: response.parsed_output, engine: 'ai' }
  }

  const response = await anthropic.beta.messages.create({
    ...FALLBACK,
    model: MODEL,
    max_tokens: 4000,
    system: system(),
    output_config: { effort: 'medium' },
    messages,
  })
  if (response.stop_reason === 'refusal') throw new TutorRefusalError()
  const text = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
  return { kind: 'text', text, engine: 'ai' }
}
