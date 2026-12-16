import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { askTutor, isAiConfigured, TutorRefusalError } from '@/lib/tutor/ai'
import type { TutorRequest } from '@/lib/tutor/types'

export const dynamic = 'force-dynamic'

const MODES = new Set(['check', 'explain', 'exercise', 'dialogue'])

export async function GET() {
  return NextResponse.json({ configured: isAiConfigured() })
}

export async function POST(request: Request) {
  if (!isAiConfigured()) {
    return NextResponse.json(
      {
        error: 'ИИ не подключён: задайте ANTHROPIC_API_KEY на сервере.',
        configured: false,
      },
      { status: 503 },
    )
  }

  let body: TutorRequest
  try {
    body = (await request.json()) as TutorRequest
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос.' }, { status: 400 })
  }

  if (!body || !MODES.has(body.mode) || typeof body.message !== 'string') {
    return NextResponse.json({ error: 'Некорректный запрос.' }, { status: 400 })
  }
  if (body.message.length > 2000) {
    return NextResponse.json(
      { error: 'Сообщение слишком длинное (до 2000 символов).' },
      { status: 400 },
    )
  }

  try {
    const result = await askTutor({
      mode: body.mode,
      message: body.message,
      history: sanitizeHistory(body.history),
      weakTopics: Array.isArray(body.weakTopics)
        ? body.weakTopics.slice(0, 10)
        : [],
    })
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof TutorRefusalError) {
      return NextResponse.json(
        { error: 'Модель отказалась отвечать на этот запрос.' },
        { status: 422 },
      )
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: 'Неверный ключ API на сервере.' },
        { status: 502 },
      )
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: 'Превышен лимит запросов. Попробуйте позже.' },
        { status: 429 },
      )
    }
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `Ошибка API (${error.status}).` },
        { status: 502 },
      )
    }
    console.error('[tutor]', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера.' },
      { status: 500 },
    )
  }
}

/** История приходит от клиента: оставляем только корректные реплики и начинаем с реплики ученика. */
function sanitizeHistory(raw: unknown): TutorRequest['history'] {
  if (!Array.isArray(raw)) return []
  const clean = raw
    .filter(
      (m): m is { role: 'user' | 'assistant'; content: string } =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0,
    )
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }))
  while (clean.length && clean[0].role !== 'user') clean.shift()
  // Последней должна быть реплика ассистента: новое сообщение ученика добавит сервер.
  while (clean.length && clean[clean.length - 1].role !== 'assistant')
    clean.pop()
  return clean
}
