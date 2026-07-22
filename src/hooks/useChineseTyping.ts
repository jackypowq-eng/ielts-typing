import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { Word } from '../data/words'
import { TypingStats, calculateWPM, calculateAccuracy } from '../utils/calculateStats'
import { UseAudioFeedbackReturn } from './useAudioFeedback'

/**
 * 中文输入练习引擎（支持输入法合成事件）
 *
 * 与 useWordPractice 的关键区别：
 *  - useWordPractice 逐个拦截 keydown（e.key 长度为 1），比对单个英文字母/拼音字母；
 *  - 本引擎面向「中文输入法」：真正的汉字只有在合成结束（compositionend）后才会上屏，
 *    keydown 阶段拿到的是拼音字母，无法代表最终字符。
 *
 * 因此本引擎不拦截 keydown，而是绑定一个真实 <input>/<textarea>：
 *  - 读取「已上屏」的完整字符串，与目标文本逐字符比对；
 *  - 合成进行中（composing）时，末尾的拼音候选串不参与比对，仅作提示；
 *  - 只有当上屏文本与目标完全一致（含标点）时，才算当前段完成。
 *
 * 这样用户即使用拼音简拼联想，只要最终上屏的是正确的汉字/标点即可通过；
 * 若只留下拼音字母（未上屏成汉字），则与中文目标不匹配，无法完成。
 */

export type ChineseCharState = 'pending' | 'current' | 'correct' | 'error'

export interface ChineseChar {
  char: string
  state: ChineseCharState
}

export interface UseChineseTypingOptions {
  /** 关卡练习条目（顺序练习） */
  units: Word[]
  /** 切换下一段的延迟（毫秒） */
  nextUnitDelay?: number
  /** 音频反馈 */
  audio: UseAudioFeedbackReturn
  /** 全部完成回调 */
  onAllComplete?: (stats: TypingStats) => void
}

export interface UseChineseTypingReturn {
  /** 当前练习条目 */
  currentUnit: Word | null
  /** 当前段在关卡中的下标 */
  unitIndex: number
  /** 目标文本逐字符状态（用于高亮） */
  chars: ChineseChar[]
  /** 已上屏并参与比对的字符数（即光标位置） */
  committedLength: number
  /** 是否正在使用输入法合成 */
  composing: boolean
  /** 合成中的拼音候选串（仅提示，不参与比对） */
  composingBuffer: string
  /** 当前上屏文本中是否存在错误（与目标不一致或多输入） */
  hasError: boolean
  /** 上屏文本里出现的、疑似未转换的拼音/英文字母（用于提示"请用中文输入法"） */
  hasLatinLeftover: boolean
  /** 当前段是否完成 */
  unitDone: boolean
  /** 是否全部完成 */
  allDone: boolean
  /** 剩余段数 */
  remaining: number
  /** 一次性打对（中途无错误）的段数 */
  firstTryCount: number
  elapsed: number
  wpm: number
  accuracy: number
  /** 处理输入框内容变化（受控 value 的原始字符串） */
  handleChange: (rawValue: string) => void
  /** 合成开始 */
  handleCompositionStart: () => void
  /** 合成结束（传入合成结束后输入框的完整字符串） */
  handleCompositionEnd: (rawValue: string) => void
  /** 当前输入框应显示的受控字符串 */
  rawValue: string
  /** 手动跳过当前段 */
  skip: () => void
  /** 重新开始整个关卡 */
  reset: () => void
}

/** 是否为 CJK 汉字 / 中文标点（用于识别"未转换的拼音字母"） */
function isCjkOrCjkPunct(ch: string): boolean {
  return /[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch)
}

/** 上屏文本里是否残留拉丁字母（在需要中文的位置留下了拼音/英文） */
function containsLatinLetters(text: string): boolean {
  return /[A-Za-z]/.test(text)
}

export function useChineseTyping({
  units,
  nextUnitDelay = 800,
  audio,
  onAllComplete,
}: UseChineseTypingOptions): UseChineseTypingReturn {
  const [unitIndex, setUnitIndex] = useState(0)
  // 输入框受控值（逐字原样存储，避免破坏输入法合成）
  const [rawValue, setRawValue] = useState('')
  const [composing, setComposing] = useState(false)
  // 合成开始时的基准长度：[0, baseLen) 为已上屏、参与比对的部分
  const [baseLen, setBaseLen] = useState(0)
  const [unitDone, setUnitDone] = useState(false)
  const [allDone, setAllDone] = useState(false)
  const [firstTryDone, setFirstTryDone] = useState<Set<string>>(new Set())
  const [isFirstTry, setIsFirstTry] = useState(true)

  // 统计
  const [correctCount, setCorrectCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  // 是否已开始计时（首个字符上屏后置为 true，用于驱动计时器）
  const [started, setStarted] = useState(false)

  // 计时
  const startTimeRef = useRef<number | null>(null)
  const tickRef = useRef<number | null>(null)
  const nextUnitTimerRef = useRef<number | null>(null)
  const completedFlagRef = useRef(false)
  // 上一次评估时的已上屏长度（用于计入击键统计，仅在增长时累加）
  const prevLenRef = useRef(0)

  const currentUnit: Word | null = units[unitIndex] ?? null
  const target = currentUnit?.word ?? ''

  /* ---------- 关卡/词表变化时重置 ---------- */
  useEffect(() => {
    setUnitIndex(0)
    setRawValue('')
    setComposing(false)
    setBaseLen(0)
    setUnitDone(false)
    setAllDone(false)
    setFirstTryDone(new Set())
    setIsFirstTry(true)
    setCorrectCount(0)
    setTotalCount(0)
    setElapsed(0)
    setStarted(false)
    prevLenRef.current = 0
    startTimeRef.current = null
    completedFlagRef.current = false
  }, [units])

  /* ---------- 计时 ---------- */
  useEffect(() => {
    if (!started) return
    tickRef.current = window.setInterval(() => {
      if (startTimeRef.current === null) return
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 250)
    return () => {
      if (tickRef.current !== null) clearInterval(tickRef.current)
    }
  }, [started])

  /** 已上屏（参与比对）的字符串 */
  const committed = composing ? rawValue.slice(0, baseLen) : rawValue
  const committedLength = committed.length

  const composingBuffer = composing ? rawValue.slice(baseLen) : ''

  /* ---------- 逐字符状态 ---------- */
  const chars: ChineseChar[] = useMemo(() => {
    return target.split('').map((ch, i) => {
      if (i < committedLength) {
        return { char: ch, state: committed[i] === ch ? 'correct' : 'error' }
      }
      if (i === committedLength && !unitDone) {
        return { char: ch, state: 'current' }
      }
      return { char: ch, state: 'pending' }
    })
  }, [target, committed, committedLength, unitDone])

  const hasError =
    committed.length > target.length ||
    committed.split('').some((ch, i) => ch !== target[i])

  const hasLatinLeftover = containsLatinLetters(committed) && !allTargetLatin(target)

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
    })
  }, [correctCount, totalCount, onAllComplete])

  const advanceToNext = useCallback(() => {
    const nextIdx = unitIndex + 1
    if (nextIdx < units.length) {
      setUnitIndex(nextIdx)
      setRawValue('')
      setComposing(false)
      setBaseLen(0)
      setUnitDone(false)
      setIsFirstTry(true)
      prevLenRef.current = 0
    } else {
      finishAll()
    }
  }, [unitIndex, units.length, finishAll])

  /* ---------- 完成后自动切段 ---------- */
  useEffect(() => {
    if (!unitDone || !currentUnit) return
    if (nextUnitTimerRef.current !== null) return
    nextUnitTimerRef.current = window.setTimeout(() => {
      nextUnitTimerRef.current = null
      advanceToNext()
    }, nextUnitDelay)
    return () => {
      if (nextUnitTimerRef.current !== null) {
        clearTimeout(nextUnitTimerRef.current)
        nextUnitTimerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitDone, currentUnit, nextUnitDelay])

  /**
   * 评估已上屏文本：
   *  - 计入击键统计（仅在长度增长时，对新增字符逐一判定对错）；
   *  - 判断是否完成当前段（完全一致，含标点）。
   */
  // isFirstTry / composing 的最新值引用（供事件回调在最新状态下读取）
  const isFirstTryRef = useRef(isFirstTry)
  isFirstTryRef.current = isFirstTry
  const composingRef = useRef(composing)
  composingRef.current = composing

  const evaluate = useCallback(
    (committedText: string) => {
      if (unitDone || allDone || !currentUnit) return

      // 首次上屏字符启动计时
      if (startTimeRef.current === null && committedText.length > 0) {
        startTimeRef.current = Date.now()
        setStarted(true)
      }

      const prevLen = prevLenRef.current
      const newLen = committedText.length
      if (newLen > prevLen) {
        // 新增字符逐一计入统计
        let addedCorrect = 0
        let anyWrong = false
        for (let i = prevLen; i < newLen; i++) {
          if (committedText[i] === target[i]) addedCorrect++
          else anyWrong = true
        }
        const added = newLen - prevLen
        setTotalCount((c) => c + added)
        setCorrectCount((c) => c + addedCorrect)
        if (anyWrong) {
          setIsFirstTry(false)
          audio.playError()
        } else {
          audio.playCorrect()
        }
      }
      prevLenRef.current = newLen

      // 完成判定：与目标完全一致（含标点）
      if (committedText === target && target.length > 0) {
        setUnitDone(true)
        audio.playWordComplete()
        // 本段内若从未触发过错误，记为一次性打对
        if (isFirstTryRef.current) {
          setFirstTryDone((prev) => {
            const s = new Set(prev)
            s.add(currentUnit.id)
            return s
          })
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [unitDone, allDone, currentUnit, target, audio],
  )

  const handleChange = useCallback(
    (value: string) => {
      setRawValue(value)
      // 合成进行中不比对（末尾为拼音候选串）
      if (composingRef.current) return
      evaluate(value)
    },
    [evaluate],
  )

  const handleCompositionStart = useCallback(() => {
    composingRef.current = true
    setComposing(true)
    setBaseLen(prevLenRef.current)
  }, [])

  const handleCompositionEnd = useCallback(
    (value: string) => {
      composingRef.current = false
      setComposing(false)
      setRawValue(value)
      evaluate(value)
    },
    [evaluate],
  )

  const skip = useCallback(() => {
    if (nextUnitTimerRef.current !== null) {
      clearTimeout(nextUnitTimerRef.current)
      nextUnitTimerRef.current = null
    }
    advanceToNext()
  }, [advanceToNext])

  const reset = useCallback(() => {
    if (nextUnitTimerRef.current !== null) {
      clearTimeout(nextUnitTimerRef.current)
      nextUnitTimerRef.current = null
    }
    setUnitIndex(0)
    setRawValue('')
    setComposing(false)
    setBaseLen(0)
    setUnitDone(false)
    setAllDone(false)
    setFirstTryDone(new Set())
    setIsFirstTry(true)
    setCorrectCount(0)
    setTotalCount(0)
    setElapsed(0)
    prevLenRef.current = 0
    startTimeRef.current = null
    completedFlagRef.current = false
  }, [])

  useEffect(() => {
    if (allDone && tickRef.current !== null) {
      clearInterval(tickRef.current)
    }
  }, [allDone])

  const wpm = elapsed > 0 ? calculateWPM(correctCount, elapsed) : 0
  const accuracy = totalCount > 0 ? calculateAccuracy(correctCount, totalCount) : 100

  return {
    currentUnit,
    unitIndex,
    chars,
    committedLength,
    composing,
    composingBuffer,
    hasError,
    hasLatinLeftover,
    unitDone,
    allDone,
    remaining: Math.max(0, units.length - unitIndex),
    firstTryCount: firstTryDone.size,
    elapsed,
    wpm,
    accuracy,
    handleChange,
    handleCompositionStart,
    handleCompositionEnd,
    rawValue,
    skip,
    reset,
  }
}

/** 目标本身是否全为拉丁字符（则不提示"请用中文输入法"） */
function allTargetLatin(target: string): boolean {
  return target.length > 0 && ![...target].some(isCjkOrCjkPunct)
}
