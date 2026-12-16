import { describe, expect, it } from 'vitest'
import { lessons, modules, orderedLessons } from '@/content/course'
import {
  constructionBySlug,
  constructions,
  researchMap,
} from '@/content/grammar'
import { exerciseById, exercises } from '@/content/exercises'
import { words } from '@/content/lexicon'
import { libraryTexts } from '@/content/library'
import { sourceById, sources } from '@/content/sources'

const unique = (xs: string[]) => new Set(xs).size === xs.length

describe('целостность контента', () => {
  it('идентификаторы уникальны', () => {
    expect(unique(lessons.map((l) => l.id))).toBe(true)
    expect(unique(exercises.map((e) => e.id))).toBe(true)
    expect(unique(words.map((w) => w.id))).toBe(true)
    expect(unique(sources.map((s) => s.id))).toBe(true)
    expect(unique(constructions.map((c) => c.slug))).toBe(true)
  })

  it('курс содержит не менее 5 модулей, и каждый урок принадлежит модулю', () => {
    expect(modules.length).toBeGreaterThanOrEqual(5)
    expect(orderedLessons).toHaveLength(lessons.length)
    for (const l of lessons)
      expect(modules.find((m) => m.id === l.moduleId)?.lessonIds).toContain(
        l.id,
      )
  })

  it('все ссылки на упражнения, конструкции и источники существуют', () => {
    for (const l of lessons) {
      for (const id of l.exerciseIds)
        expect(exerciseById[id], `${l.id} → ${id}`).toBeDefined()
      for (const id of l.sourceIds)
        expect(sourceById[id], `${l.id} → ${id}`).toBeDefined()
      if (l.constructionSlug)
        expect(constructionBySlug[l.constructionSlug]).toBeDefined()
    }
    for (const c of constructions)
      for (const id of c.sourceIds)
        expect(sourceById[id], `${c.slug} → ${id}`).toBeDefined()
    for (const e of exercises)
      if (e.constructionSlug)
        expect(constructionBySlug[e.constructionSlug], e.id).toBeDefined()
    for (const w of words)
      for (const id of w.sourceIds)
        expect(sourceById[id], `${w.id} → ${id}`).toBeDefined()
    for (const t of libraryTexts)
      for (const id of t.sourceIds) expect(sourceById[id]).toBeDefined()
    for (const r of researchMap)
      for (const s of r.slugs) expect(constructionBySlug[s]).toBeDefined()
  })

  it('у каждого подтверждённого утверждения есть научный источник', () => {
    for (const c of constructions.filter((x) => x.confidence === 'confirmed')) {
      expect(
        c.sourceIds.some((id) => sourceById[id].reliability === 'academic'),
        c.slug,
      ).toBe(true)
    }
  })

  it('в библиотеке все фрагменты аннотаций присутствуют в тексте', () => {
    for (const t of libraryTexts)
      for (const s of t.segments)
        for (const a of s.annotations)
          expect(s.text, a.fragment).toContain(a.fragment)
  })

  it('в тренажёре представлены все 8 типов упражнений', () => {
    expect(new Set(exercises.map((e) => e.type)).size).toBe(8)
  })
})
