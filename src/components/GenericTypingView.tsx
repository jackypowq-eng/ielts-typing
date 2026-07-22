import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { Word } from '../data/words'
import { ContentDisplay, PlaybackMode, WordCard } from './WordCard'
import { VirtualKeyboard } from './VirtualKeyboard'
import { StatsPanel } from './StatsPanel'
import { WordList } from './WordList'
import { ResultModal } from './ResultModal'
import { ModeSelector } from './ModeSelector'
import { useWordPractice, PracticeMode } from '../hooks/useWordPractice'
import { useAudioFeedback } from '../hooks/useAudioFeedback'
import { TypingStats } from '../utils/calculateStats'
import { getIntervalSec, setIntervalSec } from '../utils/storage'
import { speakText, startLoop, stopLoop, stopSpeaking } from '../utils/speech'

export interface GenericPracticeProps {
  /** 顶部面包屑，例如 "雅思机考打字｜写作成文 / 关56-Task1·趋势描述范文" */
  headerTitle: string
  /** 词/句列表，引擎按 queue 顺序练习 */
  units: Word[]
  /** 关卡 id，用于下一关逻辑 */
  levelId: string
  levelIndex: number
  /** 完成回调 */
  onComplete: (stats: TypingStats) => void
  /** 退出回调 */
  onBack: () => void
  /** 下一关回调（无则不显示按钮） */
  onNextLevel?: () => void
  /** 是否有下一关 */
  hasNextLevel: boolean
  /** 是否显示"再来一次"按钮（默认 true） */
  showTryAgain?: boolean
  /** 自定义头部额外 UI（面包屑右侧） */
  headerExtra?: React.ReactNode
  /** 顶部说明区（题图/提示），会显示在 WordCard 上方 */
  infoPanel?: React.ReactNode
  /** 重置时是否同时重置为顺序模式（默认 false） */
  resetMode?: boolean
  /** 是否自动循环朗读当前词/句（默认 true；长文如写作成文可设为 false 仅朗读一次） */
  autoRepeat?: boolean
  /** 练习开始时的出词顺序 */
  initialMode?: PracticeMode
  /** 根据内容长度选择展示密度 */
  contentDisplay?: ContentDisplay
  /** 朗读语言（默认 en-US；拼音模块传 zh-CN） */
  speakLang?: string
  /** 自定义朗读文本（默认朗读 word.word；拼音模块朗读汉字） */
  getSpeakText?: (word: Word) => string
  /** 是否启用朗读（默认 true；拼音模块无需朗读，传 false 关闭自动朗读与朗读控件） */
  enableSpeech?: boolean
  /** 主提示大字文本（拼音模块传汉字）；同时用于顶部词表预览与打字卡片主展示 */
  getPromptText?: (word: Word) => string
  /** 遮罩打字内容（拼音模块：隐藏拼音答案，只在打对后显示字母） */
  maskContent?: boolean
}

export const GenericTypingView: React.FC<GenericPracticeProps> = ({
  headerTitle,
  units,
  levelId,
  levelIndex,
  onComplete,
  onBack,
  onNextLevel,
  hasNextLevel,
  showTryAgain = true,
  headerExtra,
  infoPanel,
  resetMode = false,
  autoRepeat = false,
  initialMode = 'sequential',
  contentDisplay = 'word',
  speakLang = 'en-US',
  getSpeakText,
  enableSpeech = true,
  getPromptText,
  maskContent = false,
}) => {
  const [intervalSec, setIntervalSecState] = useState<number>(() => getIntervalSec())
  // 写入 storage，确保所有关卡共享
  const updateInterval = useCallback((sec: number) => {
    setIntervalSec(sec)
    setIntervalSecState(sec)
  }, [])
  const [capsLock, setCapsLock] = useState(false)
  const [shiftHeld, setShiftHeld] = useState(false)
  const [modeState, setModeState] = useState<PracticeMode>(initialMode)
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>(
    autoRepeat ? 'loop' : 'once',
  )
  const [finalStats, setFinalStats] = useState<TypingStats | null>(null)
  const [lastKey, setLastKey] = useState<{ key: string; ok: boolean } | null>(null)
  const keyFeedbackTimerRef = useRef<number | null>(null)

  const audio = useAudioFeedback()

  const handleAllComplete = useCallback(
    (stats: TypingStats & { mode: PracticeMode }) => {
      audio.playLevelComplete()
      setFinalStats(stats)
      onComplete(stats)
    },
    [audio, onComplete],
  )

  const practice = useWordPractice({
    words: units,
    mode: modeState,
    nextWordDelay: intervalSec * 1000,
    audio,
    onAllComplete: handleAllComplete,
  })

  const {
    currentWord,
    chars,
    cursor,
    hasError,
    wordDone,
    allDone,
    remaining,
    firstTryCount,
    wpm,
    accuracy,
    elapsed,
    reset,
    skip,
    bindGlobalKey,
  } = practice

  // 大小写状态
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'CapsLock') setCapsLock((v) => !v)
      if (e.key === 'Shift') setShiftHeld(true)
    }
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftHeld(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onUp)
    }
  }, [])

  // Esc 退出（直接退出，无需二次确认）
  useEffect(() => {
    const onEsc = () => {
      onBack()
    }
    window.addEventListener('practice-escape', onEsc)
    return () => window.removeEventListener('practice-escape', onEsc)
  }, [onBack])

  // 全局键盘
  useEffect(() => {
    return bindGlobalKey()
  }, [bindGlobalKey])

  useEffect(() => {
    return () => {
      if (keyFeedbackTimerRef.current !== null) {
        clearTimeout(keyFeedbackTimerRef.current)
      }
    }
  }, [])

  const allDoneRef = useRef(allDone)
  allDoneRef.current = allDone

  const playText = useCallback(
    (text: string, mode: PlaybackMode, restartLoop = false) => {
      const options = { rate: 0.85, lang: speakLang }
      if (mode === 'loop') {
        if (restartLoop) stopLoop()
        startLoop(text, options)
        return
      }

      stopLoop()
      if (mode === 'once') {
        speakText(text, options)
        return
      }

      speakText(text, {
        ...options,
        onEnd: () => speakText(text, options),
      })
    },
    [speakLang],
  )

  // 当前内容的朗读文本（默认 word.word）
  const speakTextFor = useCallback(
    (word: typeof currentWord) =>
      word ? (getSpeakText ? getSpeakText(word) : word.word) : '',
    [getSpeakText],
  )

  // 切换内容或朗读方式时重新播放，并在离开时停止语音。
  useEffect(() => {
    if (!currentWord || !enableSpeech) return
    const text = speakTextFor(currentWord)
    let cancelled = false
    let lastReadAt = 0

    const speakCurrent = () => {
      if (cancelled || allDoneRef.current) return
      lastReadAt = Date.now()
      playText(text, playbackMode)
    }

    speakCurrent()

    // 首次用户交互后，如果浏览器拦截了自动播放，则补播一次。
    let gestureFired = false
    const ensureSpoken = () => {
      if (gestureFired) return
      gestureFired = true
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        !window.speechSynthesis.speaking &&
        Date.now() - lastReadAt > 1500
      ) {
        speakCurrent()
      }
    }

    window.addEventListener('keydown', ensureSpoken, { once: true })
    window.addEventListener('pointerdown', ensureSpoken, { once: true })

    return () => {
      cancelled = true
      window.removeEventListener('keydown', ensureSpoken)
      window.removeEventListener('pointerdown', ensureSpoken)
      stopLoop()
      stopSpeaking()
    }
    // 切换单词、朗读方式或离开页面时都会正确重启或清理。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWord?.id, playbackMode, playText, enableSpeech])

  useEffect(() => {
    if (allDone) {
      stopLoop()
    }
  }, [allDone])

  // 键盘反馈
  useEffect(() => {
    if (!currentWord) return
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.length !== 1) return
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return

      const expected = currentWord.word[cursor]?.toLowerCase()
      const actual = e.key.toLowerCase()
      if (expected !== undefined) {
        const ok = expected === actual
        setLastKey({ key: expected, ok })
        if (keyFeedbackTimerRef.current !== null) {
          clearTimeout(keyFeedbackTimerRef.current)
        }
        const t = window.setTimeout(() => setLastKey(null), 250)
        keyFeedbackTimerRef.current = t
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWord, cursor])

  const previewUnits = useMemo(() => {
    return units.map((u) => {
      const raw = getPromptText ? getPromptText(u) : u.word
      const w = raw.trim()
      if (w.length <= 18) return w
      return w.slice(0, 16) + '…'
    })
  }, [units, getPromptText])

  if (!currentWord) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">该练习暂无内容</p>
      </div>
    )
  }

  const expectedChar = hasError ? null : chars[cursor]?.char ?? null
  const upperCase = capsLock !== shiftHeld
  const playbackLabel =
    playbackMode === 'once'
      ? '读一次'
      : playbackMode === 'twice'
      ? '读两次'
      : '循环读'

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="bg-brand-500 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center gap-3">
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
            {headerTitle}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            {headerExtra}
            <div className="w-px h-5 bg-brand-600/40 mx-1" />
            <button
              onClick={audio.toggle}
              className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-brand-600/40 transition text-gray-800"
              title={audio.enabled ? '关闭音效' : '开启音效'}
            >
              {audio.enabled ? <SoundOnIcon /> : <SoundOffIcon />}
            </button>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto">
          <WordList
            words={previewUnits}
            activeIndex={Math.max(0, practice.originalIndex)}
            doneIndices={new Set()}
            onSelect={() => {
              /* 顺序练习 */
            }}
          />
        </div>
      </div>

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-6">
          <div className="space-y-5">
            {infoPanel}
            <WordCard
              word={currentWord}
              chars={chars}
              intervalSec={intervalSec}
              onIntervalChange={updateInterval}
              onPlayPronunciation={(w) => playText(speakTextFor(w), playbackMode, true)}
              playbackMode={playbackMode}
              onPlaybackModeChange={setPlaybackMode}
              contentDisplay={contentDisplay}
              promptText={getPromptText ? getPromptText(currentWord) : undefined}
              maskContent={maskContent}
              showAudioControls={enableSpeech}
            />
            <VirtualKeyboard
              expectedChar={expectedChar}
              upperCase={upperCase}
              lastKeyFeedback={lastKey}
            />
            <div className="text-center text-xs text-gray-400 pt-1">
              {allDone
                ? '🎉 全部完成！'
                : wordDone
                ? `即将进入下一段… (${intervalSec}s)`
                : `剩余 ${remaining} 段 · 一次打对 ${firstTryCount} 段 · ${playbackLabel}`}
            </div>
            <button
              onClick={skip}
              disabled={allDone}
              className="self-end px-4 py-2 rounded-full bg-brand-500 text-gray-800 shadow-lg hover:bg-brand-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 text-sm font-medium lg:fixed lg:bottom-6 lg:right-6 lg:z-20"
              title="跳过当前段"
            >
              <SkipIcon />
              <span>跳过</span>
            </button>
          </div>

          <aside className="lg:sticky lg:top-20 self-start">
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 space-y-5">
              <StatsPanel
                wpm={wpm}
                accuracy={accuracy}
                elapsed={elapsed}
                totalWords={units.length}
                completedWords={firstTryCount}
              />
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <div className="text-xs text-gray-400">练习模式</div>
                <ModeSelector
                  mode={modeState}
                  onChange={setModeState}
                  disabled={wordDone || allDone}
                />
              </div>
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <button
                  onClick={() => {
                    if (resetMode) {
                      setModeState('sequential')
                      return
                    }
                    reset()
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                >
                  重新开始
                </button>
                <div className="text-[10px] text-gray-400 text-center">
                  输入会自动开始；Esc 返回首页
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {finalStats && (
        <ResultModal
          stats={finalStats}
          textTitle={headerTitle}
          hasNextLevel={hasNextLevel}
          onNextLevel={() => {
            setFinalStats(null)
            onNextLevel?.()
          }}
          onTryAgain={
            showTryAgain
              ? () => {
                  setFinalStats(null)
                  if (resetMode) {
                    setModeState('sequential')
                    return
                  }
                  reset()
                }
              : undefined
          }
          onChooseNew={() => {
            setFinalStats(null)
            onBack()
          }}
        />
      )}
    </div>
  )
}

const SoundOnIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
  </svg>
)
const SkipIcon = () => (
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
    <polygon points="5 4 15 12 5 20 5 4" />
    <line x1="19" y1="5" x2="19" y2="19" />
  </svg>
)
const SoundOffIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
)
