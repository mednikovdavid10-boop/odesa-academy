/**
 * Доменные типы ODESA.
 * Контент курса (src/content) типизирован этими интерфейсами и отделён от UI:
 * чтобы добавить урок, слово или упражнение, достаточно дописать данные.
 */

/** Уровень достоверности утверждения. */
export type Confidence =
  | 'confirmed' // описано в научных источниках
  | 'probable' // вероятное влияние, происхождение обсуждается
  | 'literary' // литературная стилизация / засвидетельствовано в художественном тексте
  | 'popular' // популярное выражение, достоверность не установлена
  | 'insufficient' // данных недостаточно

/** Источник языкового влияния. */
export type Influence = 'yiddish' | 'ukrainian' | 'russian' | 'ambiguous'

export type SourceKind =
  | 'monograph'
  | 'article'
  | 'chapter'
  | 'proceedings'
  | 'review'
  | 'encyclopedia'
  | 'literary'
  | 'dictionary'
  | 'popular'
  | 'reference'

export type SourceReliability = 'academic' | 'secondary' | 'primary' | 'popular'

export interface Source {
  id: string
  title: string
  authors: string
  year: string
  kind: SourceKind
  reliability: SourceReliability
  url?: string
  publication?: string
  /** Какие особенности источник подтверждает или описывает. */
  confirms: string[]
  /** Комментарий: что именно мы смогли проверить, ограничения. */
  note?: string
}

export interface Example {
  odessa: string
  standard: string
  note?: string
  /** Происхождение примера. */
  origin: 'source' | 'literature' | 'course'
  sourceId?: string
}

export interface Mistake {
  wrong: string
  right: string
  why: string
}

export interface Construction {
  id: string
  slug: string
  title: string
  short: string
  category: GrammarCategory
  confidence: Confidence
  influence: Influence
  /** Обычная русская конструкция. */
  standard: string
  /** Конструкция с идишским (или иным) влиянием. */
  marked: string
  /** Теоретическое объяснение (абзацы через \n\n). */
  theory: string
  /** Сравнение: в чём разница по смыслу и форме. */
  comparison: { aspect: string; standard: string; marked: string }[]
  /** Модель в языке-источнике, если есть. */
  model?: { language: string; text: string; gloss: string; note?: string }
  /** Лингвистический комментарий: что известно, что спорно. */
  commentary: string
  examples: Example[]
  mistakes: Mistake[]
  /** Как использовать в собственной речи. */
  usage: string
  sourceIds: string[]
}

export type GrammarCategory =
  | 'verbal'
  | 'possession'
  | 'prepositions'
  | 'particles'
  | 'word-order'
  | 'infinitive'
  | 'phraseology'
  | 'government'
  | 'agreement'
  | 'questions'

export type LessonBlock =
  | { type: 'text'; title?: string; body: string }
  | {
      type: 'note'
      tone: 'research' | 'warning' | 'tip'
      title: string
      body: string
    }
  | {
      type: 'compare'
      title?: string
      rows: { standard: string; marked: string; note?: string }[]
    }
  | { type: 'examples'; title?: string; items: Example[] }
  | {
      type: 'dialogue'
      title: string
      setting: string
      lines: { speaker: string; text: string; gloss?: string }[]
      note: string
    }
  | {
      type: 'quote'
      text: string
      author: string
      work: string
      comment: string
      sourceId?: string
    }
  | {
      type: 'terms'
      title?: string
      items: { term: string; definition: string }[]
    }
  | { type: 'image'; src: string; alt: string; caption: string; credit: string }

export interface Lesson {
  id: string
  moduleId: string
  title: string
  summary: string
  minutes: number
  /** Если задано — урок строится по грамматической карточке (11 частей). */
  constructionSlug?: string
  blocks: LessonBlock[]
  exerciseIds: string[]
  sourceIds: string[]
  /** Конструкции и слова, которые урок вводит (для прогресса и повторения). */
  teaches?: string[]
}

export interface Module {
  id: string
  number: number
  title: string
  subtitle: string
  description: string
  lessonIds: string[]
}

export type ExerciseType =
  | 'choice'
  | 'transform'
  | 'reverse'
  | 'assemble'
  | 'gap'
  | 'error'
  | 'write'
  | 'recognize'

interface ExerciseBase {
  id: string
  type: ExerciseType
  prompt: string
  /** Общее объяснение после ответа. */
  explanation: string
  /** Ссылка на грамматическое правило. */
  constructionSlug?: string
  level: 1 | 2 | 3
}

export interface ChoiceExercise extends ExerciseBase {
  type: 'choice'
  context?: string
  options: { text: string; correct: boolean; why: string }[]
}

/** Проверка свободного ввода: набор обязательных признаков. */
export interface Pattern {
  /** Регулярное выражение (без флагов; проверяется без учёта регистра). */
  re: string
  label: string
  hint: string
}

export interface TransformExercise extends ExerciseBase {
  type: 'transform'
  source: string
  patterns: Pattern[]
  answers: string[]
}

export interface ReverseExercise extends ExerciseBase {
  type: 'reverse'
  source: string
  /** Хотя бы одно из ключевых слов (регулярки) должно быть в ответе. */
  patterns: Pattern[]
  /** Признаки, которые в нейтральном переводе быть не должны. */
  forbidden?: Pattern[]
  answers: string[]
}

export interface AssembleExercise extends ExerciseBase {
  type: 'assemble'
  words: string[]
  answers: string[][]
  translation: string
}

export interface GapExercise extends ExerciseBase {
  type: 'gap'
  /** Текст с одним пропуском «___». */
  text: string
  options?: string[]
  answers: string[]
  whyWrong?: Record<string, string>
}

export interface ErrorExercise extends ExerciseBase {
  type: 'error'
  /** Предложение, разбитое на фрагменты; один из них ошибочный. */
  segments: string[]
  wrongIndex: number
  correction: string
  /** Варианты исправления (регулярки) для проверки ввода. */
  correctionPatterns: string[]
}

export interface WriteExercise extends ExerciseBase {
  type: 'write'
  situation: string
  patterns: Pattern[]
  /** Сколько признаков нужно для зачёта. */
  minMatches: number
  samples: string[]
}

export interface RecognizeExercise extends ExerciseBase {
  type: 'recognize'
  sentence: string
  answer: Influence
  why: Record<Influence, string>
}

export type Exercise =
  | ChoiceExercise
  | TransformExercise
  | ReverseExercise
  | AssembleExercise
  | GapExercise
  | ErrorExercise
  | WriteExercise
  | RecognizeExercise

export type WordCategory =
  | 'yiddishism'
  | 'loan'
  | 'phraseology'
  | 'interjection'
  | 'address'
  | 'colloquial'
  | 'everyday'
  | 'historical'
  | 'emotion'

export interface Word {
  id: string
  word: string
  /** Ударение: гласная под ударением в верхнем регистре, напр. «гЕшефт» → «геше́фт». */
  stressed: string
  transcription?: string
  meaning: string
  origin: string
  originLanguage: string
  category: WordCategory
  example: string
  context: string
  explanation: string
  register: 'neutral' | 'colloquial' | 'rude' | 'historical' | 'argot'
  confidence: Confidence
  sourceIds: string[]
}

export interface Annotation {
  fragment: string
  kind: 'construction' | 'word' | 'syntax' | 'context' | 'yiddish'
  note: string
  constructionSlug?: string
  wordId?: string
}

export interface LibrarySegment {
  text: string
  /** Квалификация текста сегмента. */
  status: 'quote' | 'paraphrase' | 'course'
  annotations: Annotation[]
  translation?: string
}

export interface LibraryText {
  id: string
  author: string
  work: string
  year: string
  kind: 'analysis' | 'overview'
  intro: string
  context: string
  segments: LibrarySegment[]
  legal: string
  readMore: { label: string; url?: string; note?: string }[]
  sourceIds: string[]
}
