import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { Word } from '../data/words'
import { TypingStats, calculateWPM, calculateAccuracy } from '../utils/calculateStats'
import { UseAudioFeedbackReturn } from './useAudioFeedback'

export interface CharState {
  char: string
  state: 'pending' | 'current' | 'correct' | 'error'
}

export type PracticeMode = 'sequential' | 'random' | 'infinite'

export interface UseWordPracticeOptions {
  /** 关卡候选词 */
  words: Word[]
  /** 练习模式 */
  mode: PracticeMode
  /** 切换下一词的延迟（毫秒） */
  nextWordDelay?: number
  /** 音频反馈 */
  audio: UseAudioFeedbackReturn
  /** 单个词完成回调 */
  onWordComplete?: (info: {
    word: Word
    index: number
    elapsed: number
    /** true = 一次性打对（中间没按错过任何键） */
    isFirstTry: boolean
    /** 当前累计尝试次数（包含本次） */
    attempts: number
  }) => void
  /** 全部完成回调（仅当无法继续出词时触发） */
  onAllComplete?: (stats: TypingStats & { mode: PracticeMode }) => void
}

export interface UseWordPracticeReturn {
  /** 当前练习词 */
  currentWord: Word | null
  chars: CharState[]
  cursor: number
  hasError: boolean
  wordDone: boolean
  allDone: boolean
  /** 当前模式下剩余可练习的词数 */
  remaining: number
  /** 一次性打对的词数 */
  firstTryCount: number
  /** 总正确字符（跨词） */
  correctCount: number
  /** 总键入数（跨词） */
  totalCount: number
  elapsed: number
  wpm: number
  accuracy: number
  /** 当前词在关卡候选词中的原始下标 */
  originalIndex: number
  /** 当前模式 */
  mode: PracticeMode
  setMode: (m: PracticeMode) => void
  /** 重新开始整个关卡 */
  reset: () => void
  /** 手动切到下一个 */
  skip: () => void
  /** 处理键盘 */
  handleKey: (key: string) => boolean
  bindGlobalKey: () => void
}

/* ============= 队列管理 ============= */

/**
 * 排序模式：按单词首字母排
 */
function makeSequentialQueue(words: Word[]): Word[] {
  return [...words].sort((a, b) => a.word.localeCompare(b.word))
}

/**
 * 随机模式：洗牌
 */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * 无限模式：把每个词都加进去（由 attempts 状态过滤）
 */
function makeInfiniteQueue(words: Word[]): Word[] {
  return shuffle(words)
}

export function useWordPractice({
  words,
  mode,
  nextWordDelay = 800,
  audio,
  onWordComplete,
  onAllComplete,
}: UseWordPracticeOptions): UseWordPracticeReturn {
  // 模式：外部传入
  const [internalMode, setInternalMode] = useState<PracticeMode>(mode)
  // 当前模式下的活跃队列
  const [queue, setQueue] = useState<Word[]>(() => buildQueue(words, internalMode))
  // 已一次性打对的 word id 集合
  const [firstTryDone, setFirstTryDone] = useState<Set<string>>(new Set())
  // 每个 word 错过的次数
  const [attempts, setAttempts] = useState<Record<string, number>>({})
  // 当前词下标
  const [wordIndex, setWordIndex] = useState(0)
  // 打字状态
  const [cursor, setCursor] = useState(0)
  const [hasError, setHasError] = useState(false)
  const [isFirstTry, setIsFirstTry] = useState(true)
  const [wordDone, setWordDone] = useState(false)
  const [allDone, setAllDone] = useState(false)
  // 统计
  const [correctCount, setCorrectCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  // 计时
  const startTimeRef = useRef<number | null>(null)
  const lastWordStartRef = useRef<number>(0)
  const tickRef = useRef<number | null>(null)
  const nextWordTimerRef = useRef<number | null>(null)
  const completedFlagRef = useRef(false)

  /* ---------- 模式/词变化时重置队列 ---------- */
  useEffect(() => {
    setInternalMode(mode)
    setQueue(buildQueue(words, mode))
    setWordIndex(0)
    setFirstTryDone(new Set())
    setAttempts({})
    setCursor(0)
    setHasError(false)
    setIsFirstTry(true)
    setWordDone(false)
    setAllDone(false)
    setCorrectCount(0)
    setTotalCount(0)
    setElapsed(0)
    startTimeRef.current = null
    completedFlagRef.current = false
  }, [mode, words])

  const currentWord: Word | null = queue[wordIndex] ?? null
  const originalIndex = useMemo(() => {
    if (!currentWord) return -1
    return words.findIndex((w) => w.id === currentWord.id)
  }, [currentWord, words])

  const buildChars = useCallback(
    (word: Word, cur: number, err: boolean): CharState[] => {
      return word.word.split('').map((ch, i) => {
        if (i < cur) return { char: ch, state: 'correct' }
        if (i === cur) return { char: ch, state: err ? 'error' : 'current' }
        return { char: ch, state: 'pending' }
      })
    },
    [],
  )

  const chars = currentWord ? buildChars(currentWord, cursor, hasError) : []

  /* ---------- 计时 ---------- */
  useEffect(() => {
    if (cursor > 0 && startTimeRef.current === null) {
      startTimeRef.current = Date.now()
      lastWordStartRef.current = Date.now()
    }
    if (startTimeRef.current !== null) {
      tickRef.current = window.setInterval(() => {
        if (startTimeRef.current === null) return
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
      }, 250)
      return () => {
        if (tickRef.current !== null) clearInterval(tickRef.current)
      }
    }
  }, [cursor > 0])

  /* ---------- 切词 ---------- */
  useEffect(() => {
    if (!wordDone || !currentWord) return
    if (nextWordTimerRef.current !== null) return
    nextWordTimerRef.current = window.setTimeout(() => {
      advanceToNext()
    }, nextWordDelay)
    return () => {
      if (nextWordTimerRef.current !== null) {
        clearTimeout(nextWordTimerRef.current)
        nextWordTimerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordDone, currentWord, nextWordDelay])

  const advanceToNext = useCallback(() => {
    const nextIdx = wordIndex + 1
    if (nextIdx < queue.length) {
      setWordIndex(nextIdx)
      setCursor(0)
      setHasError(false)
      setIsFirstTry(true)
      setWordDone(false)
      lastWordStartRef.current = Date.now()
    } else {
      // 队列耗尽
      if (internalMode === 'infinite') {
        // 无限模式：把未一次性打对的词重新加入
        const remaining = words.filter((w) => !firstTryDone.has(w.id))
        if (remaining.length === 0) {
          // 真·全部完成
          finishAll()
        } else {
          // 重置：只保留错词
          setQueue(shuffle(remaining))
          setAttempts({})
          setWordIndex(0)
          setCursor(0)
          setHasError(false)
          setIsFirstTry(true)
          setWordDone(false)
          lastWordStartRef.current = Date.now()
        }
      } else {
        finishAll()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordIndex, queue, internalMode, firstTryDone, words])

  const finishAll = useCallback(() => {
    if (completedFlagRef.current) return
    completedFlagRef.current = true
    setAllDone(true)
    const finalElapsed = startTimeRef.current
      ? (Date.now() - startTimeRef.current) / 1000
      : 0
    onAllComplete?.({
      wpm: calculateWPM(correctCount, finalElapsed),
      accuracy: calculateAccuracy(correctCount, totalCount),
      correctChars: correctCount,
      totalTyped: totalCount,
      elapsedTime: finalElapsed,
      mode: internalMode,
    })
  }, [correctCount, totalCount, internalMode, onAllComplete])

  /* ---------- 按键 ---------- */
  const handleKey = useCallback(
    (key: string): boolean => {
      if (allDone || wordDone || !currentWord) return false
      if (key.length !== 1) return false
      const expected = currentWord.word[cursor]
      if (expected === undefined) return false

      if (key === expected) {
        audio.playCorrect()
        setHasError(false)
        setTotalCount((c) => c + 1)
        setCorrectCount((c) => c + 1)
        const nextCursor = cursor + 1
        if (nextCursor >= currentWord.word.length) {
          // 完成
          setCursor(nextCursor)
          setWordDone(true)
          const wordElapsed = startTimeRef.current
            ? (Date.now() - lastWordStartRef.current) / 1000
            : 0
          // 累计尝试次数
          const attemptNum = (attempts[currentWord.id] ?? 0) + 1
          setAttempts((prev) => {
            return { ...prev, [currentWord.id]: attemptNum }
          })
          // 一次性打对：从 firstTryDone 移除该词（如果还不在）
          if (isFirstTry) {
            audio.playWordComplete()
            setFirstTryDone((prev) => {
              const s = new Set(prev)
              s.add(currentWord.id)
              return s
            })
          }
          onWordComplete?.({
            word: currentWord,
            index: originalIndex,
            elapsed: wordElapsed,
            isFirstTry,
            attempts: attemptNum,
          })
        } else {
          setCursor(nextCursor)
        }
        return true
      } else {
        // 错误
        audio.playError()
        setTotalCount((c) => c + 1)
        setHasError(true)
        setIsFirstTry(false)
        return true
      }
    },
    [
      allDone,
      wordDone,
      currentWord,
      cursor,
      hasError,
      isFirstTry,
      audio,
      originalIndex,
      onWordComplete,
      attempts,
    ],
  )

  const bindGlobalKey = useCallback(() => {
    const handler = (e: KeyboardEvent) => {
      // Esc 退出当前关卡
      if (e.key === 'Escape') {
        // 通过自定义事件让外部处理
        window.dispatchEvent(new CustomEvent('practice-escape'))
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.length !== 1) return
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (handleKey(e.key)) e.preventDefault()
    }
    // capture 阶段拦截，确保即使元素 stopPropagation 也能处理
    window.addEventListener('keydown', handler, { capture: true })
    return () => {
      window.removeEventListener('keydown', handler, { capture: true } as any)
    }
  }, [handleKey])

  const setMode = useCallback((m: PracticeMode) => {
    setInternalMode(m)
    setQueue(buildQueue(words, m))
    setWordIndex(0)
    setFirstTryDone(new Set())
    setAttempts({})
    setCursor(0)
    setHasError(false)
    setIsFirstTry(true)
    setWordDone(false)
    setAllDone(false)
    setCorrectCount(0)
    setTotalCount(0)
    setElapsed(0)
    startTimeRef.current = null
    completedFlagRef.current = false
  }, [words])

  const reset = useCallback(() => {
    setMode(internalMode)
  }, [setMode, internalMode])

  const skip = useCallback(() => {
    if (nextWordTimerRef.current !== null) {
      clearTimeout(nextWordTimerRef.current)
      nextWordTimerRef.current = null
    }
    advanceToNext()
  }, [advanceToNext])

  const wpm = elapsed > 0 ? calculateWPM(correctCount, elapsed) : 0
  const accuracy = totalCount > 0 ? calculateAccuracy(correctCount, totalCount) : 100

  return {
    currentWord,
    chars,
    cursor,
    hasError,
    wordDone,
    allDone,
    remaining: Math.max(0, queue.length - wordIndex),
    firstTryCount: firstTryDone.size,
    correctCount,
    totalCount,
    elapsed,
    wpm,
    accuracy,
    originalIndex,
    mode: internalMode,
    setMode,
    reset,
    skip,
    handleKey,
    bindGlobalKey,
  }
}

function buildQueue(words: Word[], mode: PracticeMode): Word[] {
  if (words.length === 0) return []
  if (mode === 'sequential') return makeSequentialQueue(words)
  if (mode === 'random') return shuffle(words)
  return makeInfiniteQueue(words)
}
