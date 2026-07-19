import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  DictationLevelData,
  DictationItem,
  speak,
  stopLoop,
  startLoop,
  findNextDictation,
} from '../data/dictations'
import { TypingStats, calculateWPM, calculateAccuracy } from '../utils/calculateStats'
import { ResultModal } from './ResultModal'
import { useAudioFeedback } from '../hooks/useAudioFeedback'

interface DictationPracticeViewProps {
  level: DictationLevelData
  onBack: () => void
  onComplete: (stats: TypingStats) => void
  onNextLevel?: (next: DictationLevelData) => void
}

type AnswerState = 'idle' | 'correct' | 'wrong'

interface ItemResult {
  itemId: string
  blank: string
  userAnswer: string
  correct: boolean
  attempts: number
}

export const DictationPracticeView: React.FC<DictationPracticeViewProps> = ({
  level,
  onBack,
  onComplete,
  onNextLevel,
}) => {
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [state, setState] = useState<AnswerState>('idle')
  const [attempts, setAttempts] = useState(0)
  const [results, setResults] = useState<ItemResult[]>([])
  const [showAnswer, setShowAnswer] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [totalTyped, setTotalTyped] = useState(0)
  const [correctChars, setCorrectChars] = useState(0)
  const [done, setDone] = useState(false)
  const [finalStats, setFinalStats] = useState<TypingStats | null>(null)
  /** 是否在循环播放（默认开启：进入模块即自动开始，仅「暂停」按钮可停止） */
  const [looping, setLooping] = useState(false)
  const audio = useAudioFeedback()

  const startTimeRef = useRef<number | null>(null)
  const tickRef = useRef<number | null>(null)
  const advanceTimerRef = useRef<number | null>(null)
  const autoReadOnceRef = useRef(true)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const currentItem: DictationItem | undefined = level.items[index]
  const nextLevel = findNextDictation(level.id)
  const hasNextLevel = Boolean(nextLevel)

  /** 用 ref 同步最新状态，供一次性事件回调（自动播放兜底）安全读取 */
  const loopingRef = useRef(looping)
  loopingRef.current = looping
  const currentItemRef = useRef<DictationItem | undefined>(undefined)
  currentItemRef.current = currentItem

  /* ---------- 关卡/挂载：清状态 + 启动循环 ---------- */
  useEffect(() => {
    setIndex(0)
    setInput('')
    setState('idle')
    setAttempts(0)
    setResults([])
    setShowAnswer(false)
    setElapsed(0)
    setTotalTyped(0)
    setCorrectChars(0)
    setDone(false)
    setFinalStats(null)
    setLooping(false)
    autoReadOnceRef.current = true
    startTimeRef.current = null
    if (tickRef.current !== null) clearInterval(tickRef.current)
    if (advanceTimerRef.current !== null) clearTimeout(advanceTimerRef.current)

    return () => {
      stopLoop()
      if (advanceTimerRef.current !== null) clearTimeout(advanceTimerRef.current)
    }
  }, [level.id])

  /* ---------- 进入新题：重置输入与答题状态（不含播放控制） ---------- */
  useEffect(() => {
    if (!currentItem) return
    setInput('')
    setState('idle')
    setAttempts(0)
    setShowAnswer(false)
    autoReadOnceRef.current = true
    window.setTimeout(() => inputRef.current?.focus(), 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, currentItem?.id])

  /* ---------- 播放控制：默认单次朗读，用户可手动切换为循环 ---------- */
  useEffect(() => {
    if (done || !currentItem) return
    if (looping) {
      const sentence = currentItem.sentence
      const t = window.setTimeout(() => {
        startLoop(sentence, { rate: 0.85 })
      }, 250)
      return () => clearTimeout(t)
    }
    if (!autoReadOnceRef.current) {
      stopLoop()
      return
    }
    autoReadOnceRef.current = false
    const t = window.setTimeout(() => {
      speak(currentItem.sentence, { rate: 0.85 })
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, currentItem?.id, done, looping])

  /* ---------- 自动播放兜底 ----------
     部分浏览器（Chrome/Edge）在没有任何用户交互前会静默拒绝首次朗读。
     这里监听一次「首次用户交互」（点击/按键），若此时本应循环却没在朗读，
     就重新启动循环。仅作启动，绝不主动停止（停止仅由「暂停」按钮触发）。
     若首次交互落在播放/暂停控件上，则跳过，避免与按钮逻辑互相打架。
  ---------- */
  useEffect(() => {
    const recover = () => {
      if (
        loopingRef.current &&
        currentItemRef.current &&
        !window.speechSynthesis.speaking
      ) {
        startLoop(currentItemRef.current.sentence, { rate: 0.85 })
      }
    }
    const onPointer = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest?.('[data-audio-control]')) return
      recover()
    }
    const onKey = () => recover()
    window.addEventListener('pointerdown', onPointer, { once: true, capture: true })
    window.addEventListener('keydown', onKey, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', onPointer, { capture: true } as EventListenerOptions)
      window.removeEventListener('keydown', onKey, { capture: true } as EventListenerOptions)
    }
  }, [])

  /* ---------- 计时 ---------- */
  useEffect(() => {
    if (done) return
    if (tickRef.current !== null) clearInterval(tickRef.current)
    tickRef.current = window.setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsed(
          Math.floor((Date.now() - startTimeRef.current) / 1000),
        )
      }
    }, 250)
    return () => {
      if (tickRef.current !== null) clearInterval(tickRef.current)
    }
  }, [done])

  /* ---------- 完成时弹出结果 ---------- */
  useEffect(() => {
    if (!done) return
    if (finalStats) return
    stopLoop()
    audio.playLevelComplete()
    const finalElapsed = startTimeRef.current
      ? (Date.now() - startTimeRef.current) / 1000
      : 0
    const stats: TypingStats = {
      wpm: calculateWPM(correctChars, finalElapsed),
      accuracy: calculateAccuracy(correctChars, totalTyped),
      correctChars,
      totalTyped,
      elapsedTime: finalElapsed,
    }
    setFinalStats(stats)
    onComplete(stats)
  }, [done, finalStats, correctChars, totalTyped, onComplete])

  /* ---------- 校验答案 ---------- */
  const submit = useCallback(() => {
    if (!currentItem || state !== 'idle') return
    const trimmed = input.trim()
    if (!trimmed) return
    if (startTimeRef.current === null) startTimeRef.current = Date.now()

    const expected = currentItem.blank.toLowerCase().replace(/[^a-z]/g, '')
    const got = trimmed.toLowerCase().replace(/[^a-z]/g, '')
    const isCorrect = expected === got

    setTotalTyped((c) => c + trimmed.length)
    if (isCorrect) {
      setCorrectChars((c) => c + expected.length)
    }
    setAttempts((a) => a + 1)

    if (isCorrect) {
      audio.playCorrect()
      setState('correct')
      setResults((prev) => [
        ...prev,
        {
          itemId: currentItem.id,
          blank: currentItem.blank,
          userAnswer: trimmed,
          correct: true,
          attempts: attempts + 1,
        },
      ])
      // 1.2s 后进入下一题
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null
        if (index + 1 >= level.items.length) {
          stopLoop()
          setDone(true)
        } else {
          setIndex((i) => i + 1)
        }
      }, 1200)
    } else {
      audio.playError()
      setState('wrong')
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null
        setInput('')
        setState('idle')
      }, 1500)
    }
  }, [input, currentItem, index, level.items.length, attempts, audio, state])

  /* ---------- 播放控制 ---------- */
  const togglePlay = useCallback(() => {
    if (!currentItem) return
    if (looping) {
      stopLoop()
      setLooping(false)
    } else {
      startLoop(currentItem.sentence, { rate: 0.85 })
      setLooping(true)
    }
  }, [currentItem, looping])

  const replayOnce = useCallback(() => {
    if (!currentItem) return
    // 单次播放（不打断循环）
    speak(currentItem.sentence, { rate: 0.85 })
  }, [currentItem])

  /* ---------- 全局快捷键 ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onBack()
        return
      }
      if (e.key === 'Enter') {
        if ((e.target as HTMLElement)?.tagName?.toLowerCase() === 'textarea') return
        e.preventDefault()
        submit()
        return
      }
      if ((e.key === ' ' || e.code === 'Space') && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault()
        togglePlay()
        return
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [currentItem, onBack, submit, togglePlay])

  /* ---------- 输入 ---------- */
  const handleInput = (v: string) => {
    if (state === 'correct' || state === 'wrong') return
    if (startTimeRef.current === null && v.length > 0) {
      startTimeRef.current = Date.now()
    }
    setInput(v)
  }

  if (!currentItem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">该练习暂无内容</p>
      </div>
    )
  }

  const expectedLen = currentItem.blank.replace(/[^a-z]/gi, '').length
  const inputLen = input.replace(/\s/g, '').length
  const wpmNow =
    elapsed > 0 ? calculateWPM(correctChars, elapsed) : 0
  const accuracyNow =
    totalTyped > 0 ? calculateAccuracy(correctChars, totalTyped) : 100
  const progress = `${Math.min(inputLen, expectedLen)}/${expectedLen}`

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white flex flex-col">
      <header className="bg-brand-500 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-brand-600/40 transition text-gray-800"
            title="返回 (Esc)"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h1 className="text-sm sm:text-base font-medium text-gray-800 truncate">
            雅思机考打字｜听写 {level.title}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            {/* 播放/暂停 按钮：循环状态切换（data-audio-control 让自动播放兜底逻辑忽略它） */}
            <button
              data-audio-control
              onClick={togglePlay}
              className={`h-8 px-3 rounded-md flex items-center gap-1.5 text-xs font-medium transition ${
                looping
                  ? 'bg-red-500/90 text-white hover:bg-red-500'
                  : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
              title={looping ? '暂停循环 (Space)' : '开始循环 (Space)'}
            >
              {looping ? (
                <>
                  <PauseIcon /> 暂停
                </>
              ) : (
                <>
                  <PlayIcon /> 播放
                </>
              )}
            </button>
            <div className="text-xs text-gray-700 pl-1">
              {index + 1} / {level.items.length}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6 mb-5">
          <div className="flex items-center flex-wrap gap-2 mb-4">
            <span className="px-2 py-0.5 text-xs rounded bg-yellow-200 text-yellow-800 font-medium">
              例句填空
            </span>
            <span className="px-2 py-0.5 text-xs rounded bg-brand-100 text-gray-700 font-medium">
              {currentItem.hint}
            </span>
            <span className="px-2 py-0.5 text-xs rounded bg-gray-100 text-gray-600">
              {currentItem.partOfSpeech}
            </span>
            {/* 循环状态指示 */}
            {looping && (
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-red-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                循环播放中
              </span>
            )}
            {/* 单次重听 */}
            <button
              onClick={replayOnce}
              className={`h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium transition ${
                looping
                  ? 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  : 'ml-auto bg-brand-500 text-gray-800 hover:bg-brand-600'
              }`}
              title="再听一次"
            >
              <SpeakerIcon />
              再听
            </button>
          </div>

          <div className="text-2xl sm:text-3xl font-serif font-medium leading-relaxed text-gray-800 select-none">
            {renderSentenceWithBlank(currentItem.sentence, currentItem.blank, input, state)}
          </div>

          <div className="mt-5 flex items-center gap-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => handleInput(e.target.value)}
              disabled={done || state !== 'idle'}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder={`输入你听到的单词（${expectedLen} 个字母）`}
              className={`flex-1 px-4 py-3 text-lg rounded-xl border-2 outline-none transition ${
                state === 'correct'
                  ? 'border-green-400 bg-green-50'
                  : state === 'wrong'
                  ? 'border-red-300 bg-red-50'
                  : 'border-gray-200 focus:border-brand-500'
              }`}
            />
            <button
              onClick={submit}
              disabled={!input.trim() || done || state !== 'idle'}
              className="px-5 py-3 rounded-xl bg-brand-500 text-gray-800 font-medium hover:bg-brand-600 disabled:opacity-50 transition"
            >
              提交
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <KeyHint label="Space" text="播放/暂停" />
            <KeyHint label="Enter" text="提交" />
            <KeyHint label="Esc" text="退出" />
            <span className="ml-auto">进度 {progress}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
          <div className="grid grid-cols-5 gap-3 text-center">
            <Stat label="时间" value={`${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`} />
            <Stat label="输入数" value={`${totalTyped}`} />
            <Stat label="WPM" value={`${wpmNow}`} bold />
            <Stat label="正确数" value={`${correctChars}`} highlight />
            <Stat label="正确率" value={`${accuracyNow}%`} highlight />
          </div>
        </div>

        <div className="mt-5 text-center select-none">
          <button
            type="button"
            onClick={() => setShowAnswer((v) => !v)}
            className={`inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-full transition border ${
              showAnswer
                ? 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
            }`}
            aria-pressed={showAnswer}
          >
            <EyeIcon />
            {showAnswer ? `隐藏答案` : '不会就看答案'}
          </button>
          {showAnswer && (
            <div className="mt-3 text-base font-medium text-red-700">
              答案：{currentItem.blank}
            </div>
          )}
        </div>
      </main>

      {finalStats && (
        <ResultModal
          stats={finalStats}
          textTitle={`听写 ${level.title}`}
          hasNextLevel={hasNextLevel}
          onNextLevel={() => {
            if (nextLevel && onNextLevel) onNextLevel(nextLevel)
            setFinalStats(null)
          }}
          onTryAgain={() => {
            setFinalStats(null)
            setIndex(0)
            setInput('')
            setState('idle')
            setAttempts(0)
            setResults([])
            setShowAnswer(false)
            setElapsed(0)
            setTotalTyped(0)
            setCorrectChars(0)
            setDone(false)
            startTimeRef.current = null
          }}
          onChooseNew={() => {
            setFinalStats(null)
            onBack()
          }}
        />
      )}
    </div>
  )
}

/* ============== 渲染：句子 + 下划线空格 ============== */

function renderSentenceWithBlank(
  sentence: string,
  blank: string,
  input: string,
  state: AnswerState,
): React.ReactNode {
  const idx = sentence.toLowerCase().indexOf(blank.toLowerCase())
  if (idx < 0) {
    return <span>{sentence}</span>
  }
  const before = sentence.slice(0, idx)
  const after = sentence.slice(idx + blank.length)

  const blankChars = blank.split('')
  const inputChars = input.padEnd(blankChars.length, ' ').split('')
  const cells = blankChars.map((ch, i) => {
    const got = inputChars[i] ?? ''
    const isSpace = got.trim() === '' && state === 'idle'
    let className =
      'inline-flex items-center justify-center min-w-[0.6em] mx-[0.04em] border-b-2 '
    if (state === 'correct') {
      className += 'text-green-600 border-green-400 bg-green-50 rounded-md'
    } else if (state === 'wrong') {
      className += got
        ? 'text-red-500 border-red-300 bg-red-50 rounded-md'
        : 'text-gray-300 border-gray-300'
    } else if (isSpace) {
      className += 'text-gray-300 border-gray-300'
    } else {
      className +=
        got === ch
          ? 'text-gray-800 border-brand-500 bg-brand-50 rounded-md'
          : 'text-red-500 border-red-300 bg-red-50 rounded-md'
    }
    return (
      <span
        key={i}
        className={className}
        style={{ height: '1.05em' }}
      >
        {got === ' ' ? '\u00A0' : got}
      </span>
    )
  })

  return (
    <>
      <span>{before}</span>
      {cells}
      <span>{after}</span>
    </>
  )
}

const KeyHint: React.FC<{ label: string; text: string }> = ({ label, text }) => (
  <span className="inline-flex items-center gap-1">
    <kbd className="px-1.5 py-0.5 rounded bg-gray-100 border border-gray-200 text-[10px] font-mono text-gray-600">
      {label}
    </kbd>
    <span>{text}</span>
  </span>
)

const Stat: React.FC<{
  label: string
  value: string
  highlight?: boolean
  bold?: boolean
}> = ({ label, value, highlight, bold }) => (
  <div>
    <div
      className={`text-2xl font-bold leading-none ${
        highlight ? 'text-brand-600' : 'text-gray-800'
      } ${bold ? 'text-3xl' : ''}`}
    >
      {value}
    </div>
    <div className="text-[10px] text-gray-500 mt-1">{label}</div>
  </div>
)

const SpeakerIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
)

const EyeIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const PlayIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="none"
  >
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
)

const PauseIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="none"
  >
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </svg>
)
