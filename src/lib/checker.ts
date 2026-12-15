import type {
  AssembleExercise,
  ErrorExercise,
  Exercise,
  GapExercise,
  Pattern,
  ReverseExercise,
  TransformExercise,
  WriteExercise,
} from './types'

/**
 * Нормализация пользовательского ввода: нижний регистр, «ё» → «е»,
 * без кавычек и знаков препинания (кроме «?» и дефиса), сжатые пробелы.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"“”„'’.,!;:()…]/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Граница слова, работающая с кириллицей (стандартный \b — только ASCII). */
// Дефис считается частью слова: «всё-таки» — одно слово, а не «таки».
const W = '[\\p{L}\\p{N}-]'
const UNICODE_BOUNDARY = `(?:(?<!${W})(?=${W})|(?<=${W})(?!${W}))`

const cache = new Map<string, RegExp>()

export function compilePattern(re: string): RegExp {
  const cached = cache.get(re)
  if (cached) return cached
  const compiled = new RegExp(re.replaceAll('\\b', UNICODE_BOUNDARY), 'iu')
  cache.set(re, compiled)
  return compiled
}

export function matches(text: string, re: string): boolean {
  return compilePattern(re).test(normalize(text))
}

export interface CheckResult {
  correct: boolean
  /** Частично верно: часть признаков найдена. */
  partial: boolean
  matched: Pattern[]
  missing: Pattern[]
  violated: Pattern[]
  message: string
}

const ok = (message: string): CheckResult => ({
  correct: true,
  partial: false,
  matched: [],
  missing: [],
  violated: [],
  message,
})

const fail = (message: string): CheckResult => ({
  correct: false,
  partial: false,
  matched: [],
  missing: [],
  violated: [],
  message,
})

function splitPatterns(text: string, patterns: Pattern[]) {
  const matched: Pattern[] = []
  const missing: Pattern[] = []
  for (const p of patterns) (matches(text, p.re) ? matched : missing).push(p)
  return { matched, missing }
}

export function checkTransform(
  ex: TransformExercise,
  input: string,
): CheckResult {
  if (!input.trim()) return fail('Введите ответ.')
  const n = normalize(input)
  if (ex.answers.some((a) => normalize(a) === n))
    return ok('Совпадает с эталонным ответом.')
  const { matched, missing } = splitPatterns(input, ex.patterns)
  if (missing.length === 0)
    return { ...ok('Все нужные признаки конструкции на месте.'), matched }
  return {
    correct: false,
    partial: matched.length > 0,
    matched,
    missing,
    violated: [],
    message: matched.length
      ? 'Почти: часть конструкции построена верно.'
      : 'Конструкция пока не построена.',
  }
}

export function checkReverse(ex: ReverseExercise, input: string): CheckResult {
  if (!input.trim()) return fail('Введите ответ.')
  const { matched, missing } = splitPatterns(input, ex.patterns)
  const violated = (ex.forbidden ?? []).filter((p) => matches(input, p.re))
  const correct = matched.length > 0 && violated.length === 0
  return {
    correct,
    partial: !correct && (matched.length > 0 || violated.length === 0),
    matched,
    missing: matched.length ? [] : missing,
    violated,
    message: correct
      ? 'Смысл передан литературным языком.'
      : violated.length
        ? 'В ответе осталась характерная конструкция — замените её нормативной.'
        : 'Смысл передан не полностью.',
  }
}

export function checkAssemble(
  ex: AssembleExercise,
  order: string[],
): CheckResult {
  const n = order.map((w) => normalize(w)).join(' ')
  const correct = ex.answers.some(
    (a) => a.map((w) => normalize(w)).join(' ') === n,
  )
  return correct
    ? ok('Порядок слов верный.')
    : fail('Порядок слов не совпадает с моделью.')
}

export function checkGap(ex: GapExercise, input: string): CheckResult {
  const n = normalize(input)
  if (!n) return fail('Заполните пропуск.')
  return ex.answers.some((a) => normalize(a) === n)
    ? ok('Верно.')
    : fail(
        ex.whyWrong?.[input.trim()] ??
          ex.whyWrong?.[n] ??
          'Эта форма здесь не подходит.',
      )
}

export function checkError(
  ex: ErrorExercise,
  selected: number | null,
  correction: string,
): CheckResult {
  if (selected === null) return fail('Выберите фрагмент с ошибкой.')
  if (selected !== ex.wrongIndex)
    return fail('Ошибка находится в другом фрагменте.')
  const n = normalize(correction)
  if (!n)
    return {
      ...fail('Фрагмент найден верно. Теперь введите исправление.'),
      partial: true,
    }
  const correct = ex.correctionPatterns.some((p) => compilePattern(p).test(n))
  return correct
    ? ok('Ошибка найдена и исправлена.')
    : {
        ...fail('Фрагмент найден верно, но исправление не подходит.'),
        partial: true,
      }
}

export function checkWrite(ex: WriteExercise, input: string): CheckResult {
  if (!input.trim()) return fail('Напишите фразу.')
  const { matched, missing } = splitPatterns(input, ex.patterns)
  const correct = matched.length >= ex.minMatches
  return {
    correct,
    partial: !correct && matched.length > 0,
    matched,
    missing,
    violated: [],
    message: correct
      ? `Использовано конструкций: ${matched.length}. Задание выполнено.`
      : `Найдено конструкций: ${matched.length} из ${ex.minMatches} необходимых.`,
  }
}

export function isTextExercise(ex: Exercise): boolean {
  return ex.type === 'transform' || ex.type === 'reverse' || ex.type === 'write'
}

export function shuffle<T>(items: T[], seed = Math.random()): T[] {
  const arr = [...items]
  let s = Math.floor(seed * 2 ** 31) || 1
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2 ** 31
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Детерминированное зерно из строки (одинаково на сервере и клиенте — без расхождений гидратации). */
export function seedFrom(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 1_000_003) / 1_000_003
}
