import React, { useState } from 'react'
import { Word } from '../data/words'
import { CharState } from '../hooks/useWordPractice'

export type PlaybackMode = 'once' | 'twice' | 'loop'
export type ContentDisplay = 'word' | 'sentence' | 'passage'

interface WordCardProps {
  word: Word
  chars: CharState[]
  intervalSec: number
  onIntervalChange: (sec: number) => void
  onPlayPronunciation?: (word: Word) => void
  playbackMode: PlaybackMode
  onPlaybackModeChange: (mode: PlaybackMode) => void
  contentDisplay?: ContentDisplay
}

export const WordCard: React.FC<WordCardProps> = ({
  word,
  chars,
  intervalSec,
  onIntervalChange,
  onPlayPronunciation,
  playbackMode,
  onPlaybackModeChange,
  contentDisplay = 'word',
}) => {
  const [showIntervalMenu, setShowIntervalMenu] = useState(false)
  const contentClass =
    contentDisplay === 'word'
      ? 'text-6xl md:text-7xl leading-none justify-center'
      : contentDisplay === 'sentence'
      ? 'w-full text-2xl sm:text-3xl leading-relaxed justify-center'
      : 'w-full text-base sm:text-lg leading-8 justify-start text-left'

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-8 py-10">
      {/* 单词主显示区 */}
      <div className={`flex flex-col ${contentDisplay === 'passage' ? 'items-start text-left' : 'items-center text-center'}`}>
        <div className={`font-serif font-medium ${contentDisplay === 'word' ? 'tracking-wider' : 'tracking-normal'} mb-5 select-none flex flex-wrap items-center ${contentClass}`}>
          {chars.map((c, i) => {
            const base =
              c.char === ' '
                ? 'inline-block w-[0.35em] shrink-0'
                : 'inline-flex items-center justify-center transition-colors duration-100 min-w-[0.6em] mx-[0.025em] rounded-md'
            if (c.state === 'current') {
              return (
                <span
                  key={i}
                  className={`${base} text-accent-500 border-[2.5px] border-accent-500`}
                  style={{ height: '1.05em' }}
                >
                  {c.char}
                </span>
              )
            }
            if (c.state === 'error') {
              return (
                <span
                  key={i}
                  className={`${base} text-red-500 bg-red-50`}
                  style={{ height: '1.05em' }}
                >
                  {c.char}
                </span>
              )
            }
            if (c.state === 'correct') {
              return (
                <span
                  key={i}
                  className={`${base} text-gray-800`}
                  style={{ height: '1.05em' }}
                >
                  {c.char}
                </span>
              )
            }
            return (
              <span
                key={i}
                className={`${base} text-gray-300`}
                style={{ height: '1.05em' }}
              >
                {c.char}
              </span>
            )
          })}
        </div>

        {/* 音标（可选） */}
        {word.phonetic && (
          <div className="text-gray-500 text-base mb-3 font-mono">{word.phonetic}</div>
        )}

        {/* 词性 + 释义 */}
        <div className="text-gray-700 text-lg mb-4">
          <span className="font-medium">{word.partOfSpeech}</span>{' '}
          <span>{word.translation}</span>
        </div>

        {/* 词根词缀（可选） */}
        {word.etymology && (
          <div className="text-sm text-brand-700 bg-brand-50 rounded-lg px-4 py-2 max-w-xl">
            <span className="mr-1">💡</span>
            {word.etymology}
          </div>
        )}
      </div>

      <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center justify-center gap-2 text-sm">
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700">
          <LoopIcon />
          <span className="sr-only">朗读方式</span>
          <select
            value={playbackMode}
            onChange={(event) => onPlaybackModeChange(event.target.value as PlaybackMode)}
            className="bg-transparent font-medium outline-none cursor-pointer"
            aria-label="朗读方式"
          >
            <option value="once">读一次</option>
            <option value="twice">读两次</option>
            <option value="loop">循环读</option>
          </select>
        </label>
        <ToolButton icon={<SpeakerIcon />} label="重新朗读" onClick={() => onPlayPronunciation?.(word)} />

        {/* 间隔下拉 */}
        <div className="relative">
          <button
            onClick={() => setShowIntervalMenu((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50 transition"
          >
            <ClockIcon />
            <span>间隔</span>
            <span className="font-medium text-gray-800">{intervalSec}s</span>
            <ChevronIcon />
          </button>
          {showIntervalMenu && (
            <div className="absolute right-0 mt-1 bg-white shadow-soft border border-gray-100 rounded-lg py-1 w-24 z-10">
              {[0, 1, 2, 3, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    onIntervalChange(s)
                    setShowIntervalMenu(false)
                  }}
                  className={`block w-full text-left px-3 py-1.5 text-sm hover:bg-brand-50 ${
                    intervalSec === s ? 'text-brand-700 font-medium' : 'text-gray-600'
                  }`}
                >
                  {s === 0 ? '无间隔' : `${s}s`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface ToolButtonProps {
  icon: React.ReactNode
  label: string
  onClick?: () => void
}
const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition"
  >
    {icon}
    <span>{label}</span>
  </button>
)

/* ============ icons ============ */
const SpeakerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
)
const LoopIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 1l4 4-4 4" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <path d="M7 23l-4-4 4-4" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
)
const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
)
const ChevronIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)
