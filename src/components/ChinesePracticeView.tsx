import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Level } from '../data/levels'
import { getLevelChinese, getChineseMeta } from '../data/chinese'
import { useChineseTyping } from '../hooks/useChineseTyping'
import { useAudioFeedback } from '../hooks/useAudioFeedback'
import { StatsPanel } from './StatsPanel'
import { WordList } from './WordList'
import { ResultModal } from './ResultModal'
import { TypingStats } from '../utils/calculateStats'

interface ChinesePracticeViewProps {
  level: Level
  onBack: () => void
  onComplete: (stats: TypingStats) => void
  onNextLevel?: () => void
  hasNextLevel: boolean
}

export const ChinesePracticeView: React.FC<ChinesePracticeViewProps> = ({
  level,
  onBack,
  onComplete,
  onNextLevel,
  hasNextLevel,
}) => {
  const units = useMemo(() => getLevelChinese(level), [level])
  const audio = useAudioFeedback()
  const [finalStats, setFinalStats] = useState<TypingStats | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleAllComplete = useCallback(
    (stats: TypingStats) => {
      audio.playLevelComplete()
      setFinalStats(stats)
      onComplete(stats)
    },
    [audio, onComplete],
  )

  const practice = useChineseTyping({
    units,
    audio,
    onAllComplete: handleAllComplete,
  })

  const {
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
    remaining,
    firstTryCount,
    elapsed,
    wpm,
    accuracy,
    handleChange,
    handleCompositionStart,
    handleCompositionEnd,
    rawValue,
    skip,
    reset,
  } = practice

  const meta = currentUnit ? getChineseMeta(currentUnit.id) : undefined

  // Esc 返回；输入框内也能触发
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  // 切段后自动聚焦输入框，清空输入框显示
  useEffect(() => {
    if (allDone) return
    const t = window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => clearTimeout(t)
  }, [unitIndex, allDone])

  const previewUnits = useMemo(() => {
    return units.map((u) => {
      const w = u.word.trim()
      return w.length <= 12 ? w : w.slice(0, 11) + '…'
    })
  }, [units])

  if (!currentUnit) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">该练习暂无内容</p>
      </div>
    )
  }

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
            {`雅思机考打字｜中文输入 / ${level.title}`}
          </h1>
          <div className="ml-auto flex items-center gap-2">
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
            activeIndex={Math.max(0, unitIndex)}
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
            {/* 说明区 */}
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2">
                {meta && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-brand-100 text-brand-800 font-medium">
                    {meta.category}
                  </span>
                )}
                <span className="text-sm text-gray-500">
                  用中文输入法输入下面的文字（含标点）
                </span>
              </div>
              {meta?.meaning && (
                <div className="mt-2 text-sm text-gray-500">{meta.meaning}</div>
              )}
              {meta?.punctuation && (
                <div className="mt-1 text-xs text-gray-400">
                  本段标点：
                  <span className="font-mono text-gray-600">{meta.punctuation}</span>
                  （标点也须正确输入）
                </div>
              )}
            </div>

            {/* 目标文本卡片 */}
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-8">
              <div className="flex flex-wrap items-center gap-x-1 gap-y-2 text-3xl sm:text-4xl leading-relaxed font-medium tracking-wide justify-center">
                {chars.map((c, i) => (
                  <span
                    key={i}
                    className={charClass(c.state)}
                  >
                    {c.char}
                  </span>
                ))}
                {/* 合成中的拼音候选串（不参与比对，仅提示） */}
                {composing && composingBuffer && (
                  <span className="text-2xl sm:text-3xl text-brand-500 underline decoration-dashed underline-offset-4">
                    {composingBuffer}
                  </span>
                )}
              </div>
            </div>

            {/* 输入框 */}
            <div>
              <input
                ref={inputRef}
                type="text"
                autoFocus
                value={rawValue}
                onChange={(e) => handleChange(e.target.value)}
                onCompositionStart={handleCompositionStart}
                onCompositionEnd={(e) => handleCompositionEnd(e.currentTarget.value)}
                disabled={allDone}
                placeholder="在此使用中文输入法输入…"
                className={`w-full px-4 py-3 text-xl rounded-xl border-2 outline-none transition-colors ${
                  hasError
                    ? 'border-red-400 focus:border-red-500 bg-red-50/40'
                    : unitDone
                    ? 'border-green-400 bg-green-50/40'
                    : 'border-gray-200 focus:border-brand-500'
                }`}
                // 关闭浏览器自带纠错/建议，避免干扰比对
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <div className="mt-2 min-h-[1.25rem] text-xs">
                {hasLatinLeftover ? (
                  <span className="text-red-500">
                    检测到英文字母：请用中文输入法把拼音转换成汉字后再上屏
                  </span>
                ) : hasError ? (
                  <span className="text-red-500">
                    有字符与目标不一致，请修正（可退格重输）
                  </span>
                ) : (
                  <span className="text-gray-400">
                    已输入 {committedLength}/{chars.length} 字 · 用退格键可修改
                  </span>
                )}
              </div>
            </div>

            <div className="text-center text-xs text-gray-400 pt-1">
              {allDone
                ? '🎉 全部完成！'
                : unitDone
                ? '本段完成，即将进入下一段…'
                : `剩余 ${remaining} 段 · 一次打对 ${firstTryCount} 段`}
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
                <button
                  onClick={reset}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                >
                  重新开始
                </button>
                <div className="text-[10px] text-gray-400 text-center">
                  用中文输入法输入完整汉字；Esc 返回首页
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {finalStats && (
        <ResultModal
          stats={finalStats}
          textTitle={`中文输入 / ${level.title}`}
          hasNextLevel={hasNextLevel}
          onNextLevel={() => {
            setFinalStats(null)
            onNextLevel?.()
          }}
          onTryAgain={() => {
            setFinalStats(null)
            reset()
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

function charClass(state: 'pending' | 'current' | 'correct' | 'error'): string {
  switch (state) {
    case 'correct':
      return 'text-green-600'
    case 'error':
      return 'text-red-500 bg-red-100 rounded px-0.5'
    case 'current':
      return 'text-gray-800 border-b-2 border-brand-500'
    default:
      return 'text-gray-300'
  }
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
