'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUp,
  ClipboardCheck,
  Cpu,
  Dumbbell,
  HelpCircle,
  Loader2,
  MessagesSquare,
  SpellCheck2,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import type { Exercise } from '@/lib/types'
import type {
  SentenceCheck,
  TutorMessage,
  TutorMode,
  TutorResponse,
} from '@/lib/tutor/types'
import {
  analyzeSentence,
  evaluateScriptReply,
  explainLocally,
  pickExercisesForWeakTopics,
  privozScript,
} from '@/lib/tutor/local'
import {
  getState,
  recordTutorUse,
  useHydrated,
  useProgress,
  weakTopics,
} from '@/lib/progress'
import { constructionBySlug } from '@/content/grammar'
import { exercises } from '@/content/exercises'
import { shuffle } from '@/lib/checker'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/field'
import { ExerciseSession } from '@/components/exercises/exercise-session'
import { CheckResult, EngineBadge } from './check-result'
import { RichText } from './rich-text'
import { cn } from '@/utils/tailwind'

type Tab = 'check' | 'explain' | 'exercise' | 'dialogue' | 'test'

const tabs: {
  id: Tab
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: 'check', label: 'Проверка', icon: SpellCheck2 },
  { id: 'explain', label: 'Объяснить', icon: HelpCircle },
  { id: 'exercise', label: 'Упражнения', icon: Dumbbell },
  { id: 'dialogue', label: 'Диалог', icon: MessagesSquare },
  { id: 'test', label: 'Тест', icon: ClipboardCheck },
]

const checkSamples = [
  'Я имею вам сказать за эту рыбу.',
  'Он таки пришёл вовремя.',
  'Мы говорили за Беню весь вечер.',
  'Я имею сказать вам за то, шо он таки имеет иметь.',
]

async function callTutor(
  mode: TutorMode,
  message: string,
  history: TutorMessage[] = [],
): Promise<TutorResponse> {
  const res = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode,
      message,
      history,
      weakTopics: weakTopics(getState()).map((t) => t.slug),
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `Ошибка ${res.status}`)
  return data as TutorResponse
}

export function Tutor() {
  const [tab, setTab] = useState<Tab>('check')
  const [configured, setConfigured] = useState<boolean | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/api/tutor')
      .then((r) => r.json())
      .then((d) => alive && setConfigured(Boolean(d.configured)))
      .catch(() => alive && setConfigured(false))
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <ModeBanner configured={configured} />
      <div
        role="tablist"
        aria-label="Режимы преподавателя"
        className="border-line -mx-4 flex gap-1 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
            className={cn(
              '-mb-px flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm font-semibold transition-colors',
              tab === id
                ? 'border-accent text-primary'
                : 'text-muted hover:text-primary border-transparent',
            )}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'check' && <CheckPanel ai={configured === true} />}
        {tab === 'explain' && <ExplainPanel ai={configured === true} />}
        {tab === 'exercise' && <ExercisePanel ai={configured === true} />}
        {tab === 'dialogue' &&
          (configured ? <AiDialogue /> : <ScriptDialogue />)}
        {tab === 'test' && <TestPanel />}
      </div>
    </div>
  )
}

function ModeBanner({ configured }: { configured: boolean | null }) {
  if (configured === null)
    return (
      <p className="text-muted flex items-center gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" /> Проверяем подключение…
      </p>
    )
  return configured ? (
    <div className="border-primary/20 bg-surface flex items-start gap-3 rounded-lg border px-4 py-3.5">
      <Sparkles className="text-accent mt-0.5 size-5 shrink-0" />
      <p className="text-sm leading-relaxed">
        <span className="text-primary font-semibold">
          Подключён Claude через сервер.
        </span>{' '}
        Ответы генерирует языковая модель с базой знаний курса. Модель может
        ошибаться: сверяйтесь со справочником и уровнем достоверности.
      </p>
    </div>
  ) : (
    <div className="border-warn/30 bg-warn-soft/60 flex items-start gap-3 rounded-lg border px-4 py-3.5">
      <Cpu className="text-warn mt-0.5 size-5 shrink-0" />
      <p className="text-sm leading-relaxed">
        <span className="text-warn font-semibold">
          Локальный режим (без ИИ).
        </span>{' '}
        ИИ не подключён, поэтому работают правила и сценарии курса: анализатор
        ищет известные конструкции по шаблонам, диалог идёт по заготовленному
        сценарию. Это не языковая модель. Чтобы подключить Claude, задайте{' '}
        <code className="bg-surface rounded-sm px-1">ANTHROPIC_API_KEY</code> на
        сервере (см. README).
      </p>
    </div>
  )
}

function useSubmitOnCmdEnter(onSubmit: () => void) {
  return (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      onSubmit()
    }
  }
}

function ErrorNote({
  message,
  onLocal,
}: {
  message: string
  onLocal?: () => void
}) {
  return (
    <div
      role="alert"
      className="border-err/30 bg-err-soft text-err flex flex-wrap items-center gap-3 rounded-md border px-4 py-3 text-sm"
    >
      <TriangleAlert className="size-4" /> {message}
      {onLocal && (
        <button
          type="button"
          onClick={onLocal}
          className="font-semibold underline underline-offset-2"
        >
          Проверить локальным анализатором
        </button>
      )}
    </div>
  )
}

function CheckPanel({ ai }: { ai: boolean }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{
    r: SentenceCheck
    engine: 'ai' | 'local'
  } | null>(null)

  const runLocal = () => {
    setError(null)
    setResult({ r: analyzeSentence(text.trim()), engine: 'local' })
    recordTutorUse()
  }
  const submit = async () => {
    if (!text.trim() || busy) return
    if (!ai) return runLocal()
    setBusy(true)
    setError(null)
    try {
      const res = await callTutor('check', text.trim())
      if (res.kind === 'check') setResult({ r: res.result, engine: res.engine })
      recordTutorUse()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const onKey = useSubmitOnCmdEnter(submit)

  return (
    <div className="space-y-5">
      <p className="text-muted text-[0.9375rem]">
        Напишите фразу с одесскими конструкциями — преподаватель оценит её,
        исправит и объяснит, на какие правила она опирается.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="space-y-3"
      >
        <label htmlFor="check-input" className="sr-only">
          Ваше предложение
        </label>
        <Textarea
          id="check-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          rows={3}
          maxLength={500}
          placeholder="Например: Я имею вам сказать за эту рыбу."
          className="font-serif text-xl"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            size="lg"
            disabled={!text.trim() || busy}
            className="w-full sm:w-auto"
          >
            {busy ? <Loader2 className="animate-spin" /> : <SpellCheck2 />}{' '}
            Проверить
          </Button>
          <span className="text-faint text-xs">или Ctrl+Enter</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-muted w-full text-xs">Примеры:</span>
          {checkSamples.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setText(s)}
              className="border-line bg-surface text-secondary hover:border-secondary hover:text-primary rounded-md border px-3 py-1.5 text-left font-serif text-[0.975rem] transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </form>
      {error && <ErrorNote message={error} onLocal={runLocal} />}
      {result && <CheckResult result={result.r} engine={result.engine} />}
    </div>
  )
}

function ExplainPanel({ ai }: { ai: boolean }) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [answer, setAnswer] = useState<{
    text: string
    engine: 'ai' | 'local'
  } | null>(null)
  const topics = [
    'Когда говорят «за» вместо «о»?',
    'Что значит «я имею вам сказать»?',
    'Откуда частица «таки»?',
    'Что такое гешефт?',
  ]

  const submit = async (question = q) => {
    if (!question.trim() || busy) return
    setError(null)
    if (!ai) {
      setAnswer({ text: explainLocally(question), engine: 'local' })
      recordTutorUse()
      return
    }
    setBusy(true)
    try {
      const res = await callTutor('explain', question.trim())
      if (res.kind === 'text') setAnswer({ text: res.text, engine: res.engine })
      recordTutorUse()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex gap-2"
      >
        <label htmlFor="explain-input" className="sr-only">
          Вопрос
        </label>
        <input
          id="explain-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={500}
          enterKeyHint="send"
          placeholder="Спросите о конструкции или слове"
          className="border-line-strong bg-surface focus:border-secondary h-12 min-w-0 flex-1 rounded-md border px-4 focus:outline-none"
        />
        <Button
          type="submit"
          size="icon"
          className="size-12"
          disabled={!q.trim() || busy}
          aria-label="Спросить"
        >
          {busy ? <Loader2 className="animate-spin" /> : <ArrowUp />}
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {topics.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setQ(t)
              submit(t)
            }}
            className="border-line bg-surface text-secondary hover:border-secondary hover:text-primary rounded-md border px-3 py-1.5 text-sm transition-colors"
          >
            {t}
          </button>
        ))}
      </div>
      {error && <ErrorNote message={error} />}
      {answer && (
        <div className="animate-rise border-line bg-surface rounded-lg border p-5">
          <div className="mb-3 flex justify-end">
            <EngineBadge engine={answer.engine} />
          </div>
          <RichText text={answer.text} />
          {answer.engine === 'local' && (
            <p className="border-line text-muted mt-4 border-t pt-3 text-xs">
              Ответ собран из базы знаний курса поиском по ключевым словам.
              Свободных вопросов локальный режим не понимает.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function ExercisePanel({ ai }: { ai: boolean }) {
  const s = useProgress()
  const hydrated = useHydrated()
  const weak = hydrated ? weakTopics(s) : []
  const [set, setSet] = useState<{ items: Exercise[]; key: number } | null>(
    null,
  )
  const [generated, setGenerated] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generate = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await callTutor('exercise', 'Составь упражнения.')
      if (res.kind === 'text') setGenerated(res.text)
      recordTutorUse()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (set)
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSet(null)}
          className="text-secondary hover:text-primary text-sm font-semibold"
        >
          ← Назад
        </button>
        <ExerciseSession
          key={set.key}
          exercises={set.items}
          onExit={() => setSet(null)}
        />
      </div>
    )

  return (
    <div className="space-y-5">
      <div className="border-line bg-surface rounded-lg border p-5">
        <p className="eyebrow mb-2">Ваши слабые темы</p>
        {weak.length ? (
          <ul className="space-y-1.5">
            {weak.map((w) => (
              <li
                key={w.slug}
                className="flex items-center justify-between gap-3 text-[0.9375rem]"
              >
                <span>{constructionBySlug[w.slug]?.title ?? w.slug}</span>
                <span className="text-err text-sm tabular-nums">
                  {Math.round(w.accuracy * 100)}%
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted text-sm">
            Пока не выявлены: тема становится «слабой» при точности ниже 70 %
            хотя бы в двух попытках. Подберём смешанный набор.
          </p>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            size="lg"
            onClick={() =>
              setSet({
                items: pickExercisesForWeakTopics(
                  weak.map((w) => w.slug),
                  6,
                ),
                key: Date.now(),
              })
            }
          >
            <Dumbbell /> Подобрать из банка курса
          </Button>
          {ai && (
            <Button
              size="lg"
              variant="secondary"
              onClick={generate}
              disabled={busy}
            >
              {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}{' '}
              Сгенерировать новые с Claude
            </Button>
          )}
        </div>
        <p className="text-muted mt-3 text-xs">
          Упражнения из банка курса проверяются автоматически и учитываются в
          прогрессе.
          {ai && ' Сгенерированные ИИ — для самопроверки: ответы в конце.'}
        </p>
      </div>
      {error && <ErrorNote message={error} />}
      {generated && (
        <div className="animate-rise border-line bg-surface rounded-lg border p-5">
          <div className="mb-3 flex justify-end">
            <EngineBadge engine="ai" />
          </div>
          <RichText text={generated} />
        </div>
      )}
    </div>
  )
}

function ScriptDialogue() {
  const [step, setStep] = useState(0)
  const [log, setLog] = useState<
    { who: 'npc' | 'me' | 'note'; text: string; ok?: boolean }[]
  >([{ who: 'npc', text: privozScript[0].line }])
  const [reply, setReply] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const current = privozScript[step]

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [log])

  const send = () => {
    if (!reply.trim() || !current) return
    const { hit, res } = evaluateScriptReply(current, reply.trim())
    const expected = current.expect
      .map((s) => constructionBySlug[s]?.title)
      .join(', ')
    const note = hit
      ? `Получилось: использована конструкция «${expected}».${res.verdict === 'errors' ? ' Но есть недочёт: ' + res.explanation : ''}`
      : `Не нашёл в ответе конструкцию «${expected}». Задание: ${current.task} Попробуйте ещё раз или продолжите.`
    const nextStep = hit ? step + 1 : step
    setLog((l) => [
      ...l,
      { who: 'me', text: reply.trim() },
      { who: 'note', text: note, ok: hit },
      ...(hit && privozScript[nextStep]
        ? [{ who: 'npc' as const, text: privozScript[nextStep].line }]
        : []),
    ])
    setStep(nextStep)
    setReply('')
    recordTutorUse()
  }

  const skip = () => {
    const nextStep = step + 1
    setLog((l) => [
      ...l,
      ...(privozScript[nextStep]
        ? [{ who: 'npc' as const, text: privozScript[nextStep].line }]
        : []),
    ])
    setStep(nextStep)
  }

  return (
    <div className="space-y-4">
      <p className="text-muted text-sm">
        <span className="text-secondary font-semibold">
          Учебный сценарий «На Привозе»
        </span>{' '}
        — заготовленные реплики, а не ИИ. Анализатор проверяет, использовали ли
        вы нужную конструкцию.
      </p>
      <div className="border-line bg-surface space-y-3 rounded-lg border p-4 sm:p-5">
        {log.map((m, i) =>
          m.who === 'note' ? (
            <p
              key={i}
              className={cn(
                'rounded-md px-3 py-2 text-sm',
                m.ok ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn',
              )}
            >
              {m.text}
            </p>
          ) : (
            <div
              key={i}
              className={cn(
                'max-w-[85%]',
                m.who === 'me' && 'ml-auto text-right',
              )}
            >
              <p className="eyebrow mb-1">
                {m.who === 'npc' ? 'Торговка Хая' : 'Вы'}
              </p>
              <p
                className={cn(
                  'inline-block rounded-lg px-4 py-2.5 text-left font-serif text-lg leading-snug',
                  m.who === 'npc'
                    ? 'bg-paper-deep text-primary'
                    : 'bg-primary text-surface',
                )}
              >
                {m.text}
              </p>
            </div>
          ),
        )}
        <div ref={end} />
      </div>
      {current ? (
        <>
          <p className="bg-paper-deep/70 rounded-md px-4 py-2.5 text-sm">
            <span className="text-primary font-semibold">
              Задание {step + 1}/{privozScript.length}:
            </span>{' '}
            {current.task}
          </p>
          <ChatInput
            value={reply}
            onChange={setReply}
            onSend={send}
            placeholder="Ваша реплика"
          />
          <button
            type="button"
            onClick={skip}
            className="text-muted hover:text-primary text-sm"
          >
            Пропустить шаг →
          </button>
        </>
      ) : (
        <div className="border-line bg-surface rounded-lg border p-5 text-center">
          <p className="text-primary font-serif text-2xl font-semibold">
            Сделка состоялась
          </p>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => {
              setStep(0)
              setLog([{ who: 'npc', text: privozScript[0].line }])
            }}
          >
            Сыграть ещё раз
          </Button>
        </div>
      )}
    </div>
  )
}

function AiDialogue() {
  const [history, setHistory] = useState<TutorMessage[]>([])
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scene, setScene] = useState(
    'На Привозе: вы покупаете рыбу у торговки.',
  )
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [history, busy])

  const send = async (text: string) => {
    if (!text.trim() || busy) return
    setBusy(true)
    setError(null)
    const message = history.length
      ? text.trim()
      : `Сцена: ${scene}\n\nМоя первая реплика: ${text.trim()}`
    try {
      const res = await callTutor('dialogue', message, history)
      if (res.kind === 'text') {
        setHistory((h) => [
          ...h,
          { role: 'user', content: message },
          { role: 'assistant', content: res.text },
        ])
        setReply('')
      }
      recordTutorUse()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      {history.length === 0 && (
        <div className="space-y-2">
          <label htmlFor="scene" className="eyebrow">
            Сцена
          </label>
          <select
            id="scene"
            value={scene}
            onChange={(e) => setScene(e.target.value)}
            className="border-line-strong bg-surface h-12 w-full rounded-md border px-3"
          >
            <option>На Привозе: вы покупаете рыбу у торговки.</option>
            <option>
              Во дворе на Молдаванке: соседка расспрашивает о новостях.
            </option>
            <option>В лавке: вы торгуетесь за отрез ткани.</option>
          </select>
        </div>
      )}
      <div className="border-line bg-surface space-y-3 rounded-lg border p-4 sm:p-5">
        {history.length === 0 && (
          <p className="text-muted text-sm">
            Начните разговор — Claude ответит в роли персонажа и прокомментирует
            ваши конструкции.
          </p>
        )}
        {history.map((m, i) => (
          <div
            key={i}
            className={cn(
              'max-w-[90%]',
              m.role === 'user' && 'ml-auto text-right',
            )}
          >
            <p className="eyebrow mb-1">
              {m.role === 'user' ? 'Вы' : 'Собеседник · Claude'}
            </p>
            <div
              className={cn(
                'inline-block rounded-lg px-4 py-2.5 text-left',
                m.role === 'user'
                  ? 'bg-primary text-surface'
                  : 'bg-paper-deep text-ink',
              )}
            >
              {m.role === 'user' ? (
                <p className="whitespace-pre-line">
                  {m.content.replace(/^Сцена:[\s\S]*?Моя первая реплика: /, '')}
                </p>
              ) : (
                <RichText text={m.content} />
              )}
            </div>
          </div>
        ))}
        {busy && (
          <p className="text-muted flex items-center gap-2 text-sm">
            <Loader2 className="size-4 animate-spin" /> Собеседник отвечает…
          </p>
        )}
        <div ref={end} />
      </div>
      {error && <ErrorNote message={error} />}
      <ChatInput
        value={reply}
        onChange={setReply}
        onSend={() => send(reply)}
        disabled={busy}
        placeholder="Ваша реплика"
      />
      {history.length > 0 && (
        <button
          type="button"
          onClick={() => setHistory([])}
          className="text-muted hover:text-primary text-sm"
        >
          Начать заново
        </button>
      )}
    </div>
  )
}

function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  disabled?: boolean
  placeholder: string
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend()
      }}
      className="flex gap-2"
    >
      <label className="sr-only" htmlFor="chat-input">
        {placeholder}
      </label>
      <input
        id="chat-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={500}
        enterKeyHint="send"
        autoComplete="off"
        placeholder={placeholder}
        className="border-line-strong bg-surface focus:border-secondary h-12 min-w-0 flex-1 rounded-md border px-4 font-serif text-lg focus:outline-none"
      />
      <Button
        type="submit"
        size="icon"
        className="size-12"
        disabled={disabled || !value.trim()}
        aria-label="Отправить"
      >
        <ArrowUp />
      </Button>
    </form>
  )
}

function TestPanel() {
  const [run, setRun] = useState<{ items: Exercise[]; key: number } | null>(
    null,
  )
  if (run)
    return (
      <ExerciseSession
        key={run.key}
        exercises={run.items}
        onExit={() => setRun(null)}
        title="Тест"
      />
    )
  return (
    <div className="border-line bg-surface rounded-lg border p-6">
      <p className="text-primary font-serif text-2xl font-semibold">
        Короткий тест
      </p>
      <p className="text-muted mt-2 text-[0.9375rem]">
        8 заданий разных типов из банка курса. После каждого — разбор ответа, в
        конце — темы для повторения. Полный контрольный тест (12 заданий) — в{' '}
        <Link
          href="/practice?mode=test"
          className="text-accent font-semibold hover:underline"
        >
          тренажёре
        </Link>
        .
      </p>
      <Button
        size="lg"
        className="mt-5 w-full sm:w-auto"
        onClick={() =>
          setRun({
            items: shuffle(exercises.filter((e) => e.type !== 'write')).slice(
              0,
              8,
            ),
            key: Date.now(),
          })
        }
      >
        <ClipboardCheck /> Начать тест
      </Button>
    </div>
  )
}
