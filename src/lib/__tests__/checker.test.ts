import { describe, expect, it } from 'vitest'
import { exercises } from '@/content/exercises'
import {
  checkAssemble,
  checkError,
  checkGap,
  checkReverse,
  checkTransform,
  checkWrite,
  compilePattern,
  matches,
  normalize,
  shuffle,
} from '@/lib/checker'

describe('normalize', () => {
  it('приводит к нижнему регистру, заменяет ё и убирает пунктуацию', () => {
    expect(normalize('  Ёлки, «Беня» — Король!  ')).toBe('елки беня король')
  })
  it('сохраняет вопросительный знак и дефис', () => {
    expect(normalize('Кто-нибудь?')).toBe('кто-нибудь?')
  })
})

describe('кириллическая граница слова', () => {
  it('\\b работает с кириллицей', () => {
    expect(compilePattern('\\bза\\b').test('говорили за беню')).toBe(true)
    expect(compilePattern('\\bза\\b').test('заходите')).toBe(false)
    expect(compilePattern('\\bтаки\\b').test('он таки пришел')).toBe(true)
    expect(compilePattern('\\bтаки\\b').test('такие дела')).toBe(false)
  })
  it('matches нормализует текст перед проверкой', () => {
    expect(matches('Я ИМЕЮ вам сказать!', '\\bимею\\b')).toBe(true)
  })
})

describe('банк упражнений согласован с проверкой', () => {
  for (const ex of exercises) {
    it(`${ex.id} (${ex.type})`, () => {
      switch (ex.type) {
        case 'choice':
          expect(ex.options.filter((o) => o.correct)).toHaveLength(1)
          break
        case 'transform':
          for (const a of ex.answers) {
            expect(checkTransform(ex, a).correct).toBe(true)
            // Эталон должен удовлетворять и всем признакам, а не только совпадать дословно.
            for (const p of ex.patterns)
              expect(matches(a, p.re), `${a} / ${p.label}`).toBe(true)
          }
          expect(checkTransform(ex, ex.source).correct).toBe(false)
          break
        case 'reverse':
          for (const a of ex.answers)
            expect(checkReverse(ex, a).correct, a).toBe(true)
          if (ex.forbidden?.length)
            expect(checkReverse(ex, ex.source).correct).toBe(false)
          break
        case 'assemble':
          for (const a of ex.answers)
            expect(checkAssemble(ex, a).correct).toBe(true)
          expect([...ex.words].sort()).toEqual([...ex.answers[0]].sort())
          break
        case 'gap':
          expect(ex.text).toContain('___')
          for (const a of ex.answers) expect(checkGap(ex, a).correct).toBe(true)
          if (ex.options)
            for (const a of ex.answers) expect(ex.options).toContain(a)
          break
        case 'error':
          expect(ex.wrongIndex).toBeLessThan(ex.segments.length)
          expect(
            checkError(ex, ex.wrongIndex, ex.correction).correct,
            ex.correction,
          ).toBe(true)
          expect(
            checkError(
              ex,
              (ex.wrongIndex + 1) % ex.segments.length,
              ex.correction,
            ).correct,
          ).toBe(false)
          break
        case 'write':
          for (const s of ex.samples)
            expect(checkWrite(ex, s).correct, s).toBe(true)
          break
        case 'recognize':
          expect(Object.keys(ex.why).sort()).toEqual([
            'ambiguous',
            'russian',
            'ukrainian',
            'yiddish',
          ])
          break
      }
    })
  }
})

describe('shuffle', () => {
  it('сохраняет элементы и детерминирован при одинаковом seed', () => {
    const a = shuffle([1, 2, 3, 4, 5], 0.42)
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5])
    expect(shuffle([1, 2, 3, 4, 5], 0.42)).toEqual(a)
  })
})
