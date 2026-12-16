import { describe, expect, it } from 'vitest'
import {
  analyzeSentence,
  evaluateScriptReply,
  explainLocally,
  privozScript,
} from '@/lib/tutor/local'
import { SentenceCheckSchema } from '@/lib/tutor/types'

describe('локальный анализатор', () => {
  it('возвращает ответ, валидный по общей схеме', () => {
    const r = analyzeSentence('Я имею вам сказать за эту рыбу.')
    expect(SentenceCheckSchema.safeParse(r).success).toBe(true)
  })

  it('находит «иметь» + инфинитив и «за» + винительный', () => {
    const r = analyzeSentence('Я имею вам сказать за эту рыбу.')
    expect(r.rules).toContain('imet-infinitive')
    expect(r.rules).toContain('za-instead-of-o')
  })

  it('находит «таки»', () => {
    expect(analyzeSentence('Он таки пришёл вовремя.').rules).toContain('taki')
  })

  it('обычную фразу оценивает как нейтральную', () => {
    expect(analyzeSentence('Сегодня хорошая погода.').verdict).toBe('neutral')
  })

  it('исправляет «имею сказал» → «имею сказать»', () => {
    const r = analyzeSentence('Я имею вам сказал новость.')
    expect(r.verdict).toBe('errors')
    expect(r.corrected).toMatch(/сказать/)
  })

  it('честно говорит, что это не ИИ', () => {
    expect(analyzeSentence('Он таки пришёл.').explanation).toMatch(
      /правил|шаблон|не ИИ|без ИИ/i,
    )
  })

  it('объясняет известную тему и признаётся, если темы нет', () => {
    expect(explainLocally('что такое таки')).toMatch(/таки/i)
    expect(explainLocally('квантовая хромодинамика')).toMatch(/не нашлось/)
  })

  it('сценарий диалога принимает ожидаемую конструкцию', () => {
    expect(
      evaluateScriptReply(privozScript[0], 'Расскажите мне за эту рыбу').hit,
    ).toBe(true)
    expect(evaluateScriptReply(privozScript[1], 'Она таки хорошая').hit).toBe(
      true,
    )
  })
})
