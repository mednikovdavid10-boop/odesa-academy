import { constructionBySlug, constructions } from '@/content/grammar'
import { exercises } from '@/content/exercises'
import { words } from '@/content/lexicon'
import { compilePattern, normalize } from '@/lib/checker'
import type { Confidence } from '@/lib/types'
import type { SentenceCheck } from './types'

/**
 * Локальный режим преподавателя: детерминированный анализатор на правилах.
 * Это НЕ языковая модель. Он распознаёт конструкции из базы курса
 * по шаблонам и честно сообщает об ограничениях.
 */

interface Detector {
  slug: string
  /** Шаблон признака (по нормализованному тексту). */
  re: string
  ok: boolean
  comment: string
  fix?: (text: string) => string
}

const INF = '\\p{L}+(?:ть|ти|чь)(?:ся)?'

const detectors: Detector[] = [
  // «Иметь» + инфинитив
  {
    slug: 'imet-infinitive',
    re: `\\b(?:имею|имеешь|имеет|имеем|имеете|имеют)\\b(?:\\s+\\p{L}+){0,2}?\\s+${INF}\\b`,
    ok: true,
    comment:
      '«Иметь» + инфинитив: торжественное объявление («я имею вам сказать»).',
  },
  {
    slug: 'imet-infinitive',
    re: '\\b(?:имею|имеете|имеет)\\b(?:\\s+\\p{L}+){0,2}?\\s+(?:сказал|сказала|рассказал|рассказала|сообщил|сообщила)\\b',
    ok: false,
    comment: 'После «иметь» нужен инфинитив: «сказать», а не «сказал».',
    fix: (t) =>
      t.replace(/(сказал|рассказал|сообщил)а?/iu, (m) =>
        m.replace(/а?$/u, '').replace(/л$/u, 'ть'),
      ),
  },
  {
    slug: 'imet-infinitive',
    re: '\\bмне имеется\\b',
    ok: false,
    comment:
      'Смешение моделей: либо «я имею что сказать», либо литературное «мне есть что сказать».',
    fix: (t) => t.replace(/мне имеется/iu, 'я имею'),
  },
  // Обладание
  {
    slug: 'imet-possession',
    re: '\\bбуду иметь\\b|\\bс этого (?:имею|имеете|имеет|иметь)\\b',
    ok: true,
    comment: '«Иметь» в значении выгоды («что я с этого буду иметь?»).',
  },
  {
    slug: 'imet-possession',
    re: '\\bу (?:меня|него|нее|нас|вас) (?:имею|имеет|имеете)\\b',
    ok: false,
    comment: 'Смешение «у меня есть» и «я имею». Выберите одну модель.',
  },
  // «За» вместо «о»
  {
    slug: 'za-instead-of-o',
    re: '\\b(?:говор|расска|сказ|скаж|знае|знаю|знает|знать|дума|спрос|спраш|поговор|слыша)\\p{L}*(?:\\s+\\p{L}+){0,2}?\\s+за\\s+\\p{L}+',
    ok: true,
    comment:
      '«За» + винительный в значении «о, про» — основной кандидат: украинская модель.',
  },
  {
    slug: 'za-instead-of-o',
    re: '\\b(?:говор|расска|сказ|скаж|знае|знаю|знает|дума|поговор)\\p{L}*(?:\\s+\\p{L}+){0,2}?\\s+за\\s+(?:\\p{L}+ )?\\p{L}+(?:е|ом|ах|ии)\\b',
    ok: false,
    comment:
      'Похоже, после «за» стоит предложный падеж. В значении «о» нужен винительный: «за Одессу», «за жизнь».',
  },
  // Украинское управление
  {
    slug: 'ukrainian-government',
    re: '\\bскуча\\p{L}*\\s+за\\s+\\p{L}+',
    ok: true,
    comment:
      '«Скучать за кем» — украинская модель управления (укр. сумувати за).',
  },
  {
    slug: 'ukrainian-government',
    re: '\\bсме[ея]\\p{L}*\\s+с[о]?\\s+\\p{L}+',
    ok: true,
    comment: '«Смеяться с кого» — украинская модель (укр. сміятися з).',
  },
  {
    slug: 'ukrainian-government',
    re: '\\bхочете\\b',
    ok: true,
    comment: '«Хочете» — украинская форма спряжения (ви хочете).',
  },
  {
    slug: 'ukrainian-government',
    re: '\\bшо\\b',
    ok: true,
    comment: '«Шо» — украинское/южнорусское «что».',
  },
  // Предложный инфинитив
  {
    slug: 'prepositional-infinitive',
    re: `\\bоб\\s+${INF}\\b`,
    ok: true,
    comment:
      'Предлог + инфинитив («думать об выпить») — модель из прозы Бабеля.',
  },
  // Таки
  {
    slug: 'taki',
    re: '\\bтаки\\s+(?:да|нет)\\b',
    ok: true,
    comment:
      '«Таки да / таки нет» — энергичный ответ; модель возводится к идишскому take jo.',
  },
  {
    slug: 'taki',
    re: '\\bтаки\\s+(?!да\\b|нет\\b)\\p{L}+',
    ok: true,
    comment: '«Таки» перед сказуемым: подтверждение вопреки сомнениям.',
  },
  {
    slug: 'taki',
    re: '\\p{L}+(?:л|ла|ли|ет|ит|ут|ют|ат|ят)\\s+таки\\s*\\??$',
    ok: false,
    comment:
      'Отдельное «таки» ставится перед сказуемым («он таки пришёл»). После глагола — только «пришёл-таки» через дефис.',
  },
  {
    slug: 'taki',
    re: '^таки\\s+(?:здравствуй|привет|добр)',
    ok: false,
    comment:
      '«Таки» подтверждает или противопоставляет; в приветствии оно звучит как пародия.',
  },
  // Кальки и формулы
  {
    slug: 'phraseological-calques',
    re: '\\bчтоб\\s+(?:я|ты|вы|он|она|они)\\s+(?:так\\s+)?(?:жил|жила|были?|была|был)\\b',
    ok: true,
    comment: 'Формула «чтоб + прошедшее время» (клятва или пожелание).',
  },
  {
    slug: 'phraseological-calques',
    re: '\\bчтоб\\s+(?:я|ты|вы|он|она)\\s+(?:так\\s+)?(?:живу|живешь|будешь|будете|есть)\\b',
    ok: false,
    comment:
      'После «чтоб» в формуле пожелания нужно прошедшее время: «чтоб я так жил».',
    fix: (t) => t.replace(/так живу/iu, 'так жил'),
  },
  // Риторический вопрос
  {
    slug: 'rhetorical-questions',
    re: '\\bоно мне надо\\b|^а шо\\b|\\bа куда (?:я|мне) (?:еще|ещё)\\b',
    ok: true,
    comment:
      'Риторический вопрос: утверждение в форме вопроса (статус — популярное).',
  },
  // Порядок слов (очень грубая эвристика)
  {
    slug: 'word-order',
    re: '^(?:\\p{L}+у|\\p{L}+ю)\\s+(?:вы|ты|он|она)\\s+(?:будете|будешь|будет|уже)\\b',
    ok: true,
    comment: 'Тема вынесена в начало вопроса («Рыбу вы будете брать?»).',
  },
]

const confidenceRank: Confidence[] = [
  'confirmed',
  'probable',
  'literary',
  'popular',
  'insufficient',
]

function weakest(levels: Confidence[]): Confidence {
  if (!levels.length) return 'confirmed'
  return levels.reduce((a, b) =>
    confidenceRank.indexOf(b) > confidenceRank.indexOf(a) ? b : a,
  )
}

function findLexicon(text: string) {
  const n = normalize(text)
  return words.filter((w) => {
    const base = normalize(w.word)
    if (base.includes(' ')) return n.includes(base)
    const stem = base.length > 5 ? base.slice(0, base.length - 1) : base
    return compilePattern(
      `\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\p{L}*`,
    ).test(n)
  })
}

export function analyzeSentence(sentence: string): SentenceCheck {
  const original = sentence.trim()
  const n = normalize(original)
  const features: SentenceCheck['features'] = []
  let corrected = original

  for (const d of detectors) {
    const m = compilePattern(d.re).exec(n)
    if (!m) continue
    // не дублируем позитивную находку той же конструкции
    if (d.ok && features.some((f) => f.construction === d.slug && f.ok))
      continue
    features.push({
      fragment: m[0],
      construction: d.slug,
      comment: d.comment,
      ok: d.ok,
    })
    if (!d.ok && d.fix) corrected = d.fix(corrected)
  }

  // Ошибка падежа после «за» отменяет позитивную находку
  const errorSlugs = new Set(
    features.filter((f) => !f.ok).map((f) => f.construction),
  )
  const cleaned = features.filter(
    (f) => f.ok === false || !errorSlugs.has(f.construction),
  )

  const lex = findLexicon(original)
  for (const w of lex) {
    cleaned.push({
      fragment: w.word,
      construction: 'lexicon',
      comment: `${w.meaning} (${w.originLanguage}; достоверность: ${w.confidence}).`,
      ok: true,
    })
  }

  const grammarFeatures = cleaned.filter((f) => f.construction !== 'lexicon')
  const errors = grammarFeatures.filter((f) => !f.ok)
  const goods = cleaned.filter((f) => f.ok)
  const wordCount = n.split(' ').filter(Boolean).length
  const slugs = [...new Set(grammarFeatures.map((f) => f.construction))]

  let verdict: SentenceCheck['verdict']
  if (errors.length) verdict = 'errors'
  else if (goods.length === 0) verdict = 'neutral'
  else if (goods.length >= 4 && goods.length / Math.max(wordCount, 1) > 0.3)
    verdict = 'pastiche'
  else verdict = 'good'

  const explanationParts: string[] = []
  if (verdict === 'neutral')
    explanationParts.push(
      'Характерных конструкций из базы курса не найдено: это обычный русский язык. Попробуйте добавить одну конструкцию — например, «я имею вам сказать» или «таки» перед сказуемым.',
    )
  if (verdict === 'good')
    explanationParts.push(
      `Найдено характерных черт: ${goods.length}. Употребление соответствует описанным моделям.`,
    )
  if (verdict === 'pastiche')
    explanationParts.push(
      'Черт слишком много для одной короткой фразы — так звучит пародия. В живой речи достаточно одной-двух.',
    )
  if (errors.length)
    explanationParts.push(errors.map((e) => e.comment).join(' '))
  explanationParts.push(
    'Локальный анализатор работает по шаблонам и может пропустить конструкцию или ошибиться; для свободного разбора подключите ИИ.',
  )

  const levels = slugs
    .map((s) => constructionBySlug[s]?.confidence)
    .filter(Boolean) as Confidence[]
  for (const w of lex) levels.push(w.confidence)

  return {
    original,
    verdict,
    corrected,
    explanation: explanationParts.join(' '),
    features: cleaned,
    rules: slugs,
    confidence: weakest(levels),
  }
}

/** Ответ на вопрос «объясни»: поиск по базе знаний. */
export function explainLocally(question: string): string {
  const n = normalize(question)
  const scored = constructions
    .map((c) => {
      const hay = normalize(
        `${c.title} ${c.short} ${c.marked} ${c.standard} ${c.slug}`,
      )
      const score = n
        .split(' ')
        .filter((w) => w.length > 2)
        .reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0)
      return { c, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)

  const lex = findLexicon(question)

  if (!scored.length && !lex.length)
    return 'В базе знаний курса не нашлось подходящей темы. Попробуйте спросить о конкретной конструкции: «иметь + инфинитив», «за вместо о», «таки», «порядок слов», «чтоб я так жил» — или о слове из словаря.'

  const parts: string[] = []
  if (scored.length) {
    const c = scored[0].c
    const ex = c.examples[0]
    parts.push(
      `**${c.title}.** ${c.short}`,
      `Норма: «${c.standard}» → одесский вариант: «${c.marked}».`,
      c.usage,
      ex ? `Пример: «${ex.odessa}» = «${ex.standard}».` : '',
      `Достоверность: ${confidenceLabelRu(c.confidence)}. Подробнее — в справочнике: /grammar/${c.slug}`,
    )
  }
  if (lex.length) {
    const w = lex[0]
    parts.push(`**${w.word}** — ${w.meaning} Происхождение: ${w.origin}`)
  }
  return parts.filter(Boolean).join('\n\n')
}

export function confidenceLabelRu(c: Confidence): string {
  return {
    confirmed: 'подтверждено исследованиями',
    probable: 'вероятное влияние',
    literary: 'литературная стилизация',
    popular: 'популярное, не подтверждено',
    insufficient: 'данных недостаточно',
  }[c]
}

/** Подбор упражнений по слабым темам. */
export function pickExercisesForWeakTopics(weak: string[], count = 5) {
  const pool = weak.length
    ? exercises.filter(
        (e) => e.constructionSlug && weak.includes(e.constructionSlug),
      )
    : exercises
  return [...pool].sort(() => Math.random() - 0.5).slice(0, count)
}

// ───────────── Учебный диалог (сценарий) ─────────────

export interface ScriptStep {
  speaker: string
  line: string
  task: string
  expect: string[]
}

export const privozScript: ScriptStep[] = [
  {
    speaker: 'Торговка Хая',
    line: 'Мадам, вы будете брать рыбу или вы будете на неё смотреть?',
    task: 'Спросите о рыбе, используя «за» + винительный падеж.',
    expect: ['za-instead-of-o'],
  },
  {
    speaker: 'Торговка Хая',
    line: 'Шо вы мне делаете нервы? Она свежая, как утро на Ланжероне!',
    task: 'Подтвердите, что рыба действительно хорошая, — используйте «таки».',
    expect: ['taki'],
  },
  {
    speaker: 'Торговка Хая',
    line: 'Ну так берите! Я вам скажу, какую цену, — вы будете смеяться.',
    task: 'Объявите торжественно, что хотите что-то сказать: «я имею вам…».',
    expect: ['imet-infinitive'],
  },
  {
    speaker: 'Торговка Хая',
    line: 'Сорок копеек, и я вам заворачиваю.',
    task: 'Поблагодарите формулой пожелания («чтоб вы были…»).',
    expect: ['phraseological-calques'],
  },
]

export function evaluateScriptReply(step: ScriptStep, reply: string) {
  const res = analyzeSentence(reply)
  const used = res.rules
  const hit = step.expect.some((s) => used.includes(s))
  return { hit, res }
}
