'use client'

import { useSyncExternalStore } from 'react'
import type { ExerciseType } from './types'
import { constructionBySlug } from '@/content/grammar'

/**
 * Хранилище прогресса. Работает локально (localStorage) и не требует
 * сервера. Синхронизация с Supabase — опциональна (см. lib/sync.ts).
 */

export const STORAGE_KEY = 'odesa:progress:v1'

export interface Attempt {
  exerciseId: string
  type: ExerciseType
  slug?: string
  correct: boolean
  ts: number
}

export interface ReviewItem {
  /** «c:slug» — конструкция, «w:id» — слово. */
  key: string
  box: number
  due: number
  lastTs: number
}

export interface ProgressState {
  version: 1
  name: string
  xp: number
  completedLessons: Record<string, number>
  lastLessonId: string | null
  attempts: Attempt[]
  review: Record<string, ReviewItem>
  favorites: string[]
  activity: Record<string, number>
  tutorChecks: number
  createdAt: number
}

export const DEFAULT_STATE: ProgressState = Object.freeze({
  version: 1,
  name: 'Студент академии',
  xp: 0,
  completedLessons: {},
  lastLessonId: null,
  attempts: [],
  review: {},
  favorites: [],
  activity: {},
  tutorChecks: 0,
  createdAt: 0,
}) as ProgressState

const DAY = 24 * 60 * 60 * 1000
/** Интервалы системы Лейтнера по коробкам (в днях). */
export const BOX_INTERVALS = [0, 1, 2, 4, 8, 16]

export const XP = {
  lesson: 30,
  correct: 10,
  attempt: 2,
  review: 5,
  tutor: 3,
}

let state: ProgressState = DEFAULT_STATE
let loaded = false
const listeners = new Set<() => void>()

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressState>
      if (parsed && parsed.version === 1)
        state = { ...DEFAULT_STATE, ...parsed }
    } else {
      state = { ...DEFAULT_STATE, createdAt: Date.now() }
    }
  } catch {
    state = { ...DEFAULT_STATE, createdAt: Date.now() }
  }
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        state = { ...DEFAULT_STATE, ...JSON.parse(e.newValue) }
        emit()
      } catch {
        /* повреждённые данные другой вкладки игнорируем */
      }
    }
  })
}

function emit() {
  listeners.forEach((l) => l())
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* приватный режим или переполнение — работаем в памяти */
  }
}

function update(fn: (s: ProgressState) => ProgressState) {
  load()
  state = fn(state)
  persist()
  emit()
}

export function getState(): ProgressState {
  load()
  return state
}

function subscribe(listener: () => void) {
  load()
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Хук прогресса. На сервере и при гидратации возвращает DEFAULT_STATE. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getState, () => DEFAULT_STATE)
}

/** true после гидратации — для элементов, зависящих от localStorage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}
const noopSubscribe = () => () => {}

export function todayKey(ts = Date.now()): string {
  const d = new Date(ts)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function bumpActivity(s: ProgressState, n = 1): Record<string, number> {
  const key = todayKey()
  return { ...s.activity, [key]: (s.activity[key] ?? 0) + n }
}

function scheduleItem(
  review: Record<string, ReviewItem>,
  key: string,
  success: boolean | null,
): Record<string, ReviewItem> {
  const now = Date.now()
  const prev = review[key]
  let box: number
  if (success === null) box = prev?.box ?? 1
  else if (success) box = Math.min((prev?.box ?? 0) + 1, 5)
  else box = 1
  return {
    ...review,
    [key]: { key, box, due: now + BOX_INTERVALS[box] * DAY, lastTs: now },
  }
}

// ───────────── Действия ─────────────

export function setLastLesson(lessonId: string) {
  update((s) =>
    s.lastLessonId === lessonId ? s : { ...s, lastLessonId: lessonId },
  )
}

export function completeLesson(lessonId: string, teaches: string[] = []) {
  update((s) => {
    if (s.completedLessons[lessonId]) return { ...s, lastLessonId: lessonId }
    let review = s.review
    for (const t of teaches) {
      const key = constructionBySlug[t] ? `c:${t}` : `w:${t}`
      if (!review[key]) review = scheduleItem(review, key, null)
    }
    return {
      ...s,
      xp: s.xp + XP.lesson,
      lastLessonId: lessonId,
      completedLessons: { ...s.completedLessons, [lessonId]: Date.now() },
      review,
      activity: bumpActivity(s),
    }
  })
}

export function recordAttempt(a: Omit<Attempt, 'ts'>) {
  update((s) => ({
    ...s,
    xp: s.xp + (a.correct ? XP.correct : XP.attempt),
    attempts: [...s.attempts, { ...a, ts: Date.now() }].slice(-1000),
    review: a.slug
      ? scheduleItem(s.review, `c:${a.slug}`, a.correct)
      : s.review,
    activity: bumpActivity(s),
  }))
}

export function toggleFavorite(wordId: string) {
  update((s) => {
    const has = s.favorites.includes(wordId)
    const review = { ...s.review }
    if (has) delete review[`w:${wordId}`]
    return {
      ...s,
      favorites: has
        ? s.favorites.filter((f) => f !== wordId)
        : [...s.favorites, wordId],
      review: has ? review : scheduleItem(review, `w:${wordId}`, null),
    }
  })
}

export function reviewWord(wordId: string, remembered: boolean) {
  update((s) => ({
    ...s,
    xp: s.xp + (remembered ? XP.review : 1),
    review: scheduleItem(s.review, `w:${wordId}`, remembered),
    activity: bumpActivity(s),
  }))
}

export function recordTutorUse() {
  update((s) => ({
    ...s,
    xp: s.xp + XP.tutor,
    tutorChecks: s.tutorChecks + 1,
    activity: bumpActivity(s),
  }))
}

export function setName(name: string) {
  update((s) => ({
    ...s,
    name: name.trim().slice(0, 40) || DEFAULT_STATE.name,
  }))
}

export function resetProgress() {
  update(() => ({ ...DEFAULT_STATE, createdAt: Date.now() }))
}

export function importProgress(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as ProgressState
    if (parsed?.version !== 1) return false
    update(() => ({ ...DEFAULT_STATE, ...parsed }))
    return true
  } catch {
    return false
  }
}

export function exportProgress(): string {
  return JSON.stringify(getState(), null, 2)
}

// ───────────── Производные метрики ─────────────

export interface TopicStat {
  slug: string
  attempts: number
  correct: number
  accuracy: number
}

export function topicStats(s: ProgressState): TopicStat[] {
  const map = new Map<string, TopicStat>()
  for (const a of s.attempts) {
    if (!a.slug) continue
    const t = map.get(a.slug) ?? {
      slug: a.slug,
      attempts: 0,
      correct: 0,
      accuracy: 0,
    }
    t.attempts++
    if (a.correct) t.correct++
    map.set(a.slug, t)
  }
  return [...map.values()].map((t) => ({
    ...t,
    accuracy: t.correct / t.attempts,
  }))
}

/** Слабые темы: точность ниже 70 % при хотя бы двух попытках. */
export function weakTopics(s: ProgressState): TopicStat[] {
  return topicStats(s)
    .filter((t) => t.attempts >= 2 && t.accuracy < 0.7)
    .sort((a, b) => a.accuracy - b.accuracy)
}

export function dueReviews(s: ProgressState, now = Date.now()): ReviewItem[] {
  return Object.values(s.review)
    .filter((r) => r.due <= now)
    .sort((a, b) => a.due - b.due)
}

export function accuracy(s: ProgressState): number | null {
  if (!s.attempts.length) return null
  return s.attempts.filter((a) => a.correct).length / s.attempts.length
}

export function streak(s: ProgressState, now = Date.now()): number {
  let count = 0
  let day = now
  if (!s.activity[todayKey(day)]) day -= DAY
  while (s.activity[todayKey(day)]) {
    count++
    day -= DAY
  }
  return count
}

export const LEVELS = [
  { xp: 0, title: 'Новичок' },
  { xp: 150, title: 'Ученик' },
  { xp: 400, title: 'Знаток двора' },
  { xp: 800, title: 'Завсегдатай Привоза' },
  { xp: 1400, title: 'Одесский рассказчик' },
  { xp: 2200, title: 'Мудрец Молдаванки' },
]

export function levelInfo(xp: number) {
  let i = 0
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++
  const cur = LEVELS[i]
  const next = LEVELS[i + 1]
  const progress = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1
  return { index: i + 1, title: cur.title, next, progress }
}
