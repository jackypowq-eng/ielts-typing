import React from 'react'
import { Level, levels } from '../data/levels'
import { LevelProgress, LevelProgressMap } from '../utils/storage'

interface LevelCardProps {
  level: Level
  progress?: LevelProgress
  unlocked: boolean
  onClick: () => void
}

const A_COLOR = '#FCA5A5' // 粉红
const B_COLOR = '#FCD34D' // 黄色
const C_COLOR = '#FB923C' // 橙色
const D_COLOR = '#60A5FA' // 蓝色
const COLORS = [A_COLOR, B_COLOR, C_COLOR, D_COLOR]

export const LevelCard: React.FC<LevelCardProps> = ({ level, progress, unlocked, onClick }) => {
  const stars = progress?.stars ?? 0
  const isDone = stars > 0

  return (
    <button
      onClick={() => unlocked && onClick()}
      disabled={!unlocked}
      className={`group relative text-left p-3 rounded-xl border-2 transition-all overflow-hidden ${
        unlocked
          ? 'bg-white border-white hover:border-brand-400 hover:shadow-card cursor-pointer'
          : 'bg-gray-50 border-gray-100 cursor-not-allowed opacity-90'
      }`}
    >
      {/* 编号 + 锁 */}
      <div className="flex items-start justify-between mb-2">
        <span
          className={`text-2xl font-bold ${
            unlocked ? 'text-gray-800' : 'text-gray-300'
          }`}
        >
          {level.index}
        </span>
        {!unlocked && <LockIcon />}
        {unlocked && isDone && (
          <span className="text-xs text-brand-700 font-medium">
            {progress?.bestWpm ?? 0} wpm
          </span>
        )}
      </div>

      {/* ABCD 四个色块（解锁） 或 灰块（未解锁） */}
      <div className="grid grid-cols-2 gap-1.5 w-14 mx-auto my-3">
        {(unlocked ? COLORS : ['#E5E7EB', '#E5E7EB', '#E5E7EB', '#E5E7EB']).map((c, i) => (
          <div
            key={i}
            className="aspect-square rounded text-[10px] font-bold flex items-center justify-center text-white/0"
            style={{ background: c }}
          >
            {String.fromCharCode(65 + i)}
          </div>
        ))}
      </div>

      {/* 星标（仅已完成） */}
      <div className="h-4 flex items-center justify-center gap-0.5">
        {isDone
          ? Array.from({ length: 3 }).map((_, i) => (
              <StarIcon key={i} filled={i < stars} />
            ))
          : unlocked
          ? <span className="text-[10px] text-gray-300">未挑战</span>
          : null}
      </div>

      {/* 标题 */}
      <div
        className={`mt-2 text-xs font-medium text-center ${
          unlocked ? 'text-gray-700' : 'text-gray-400'
        }`}
      >
        {level.title}
      </div>
      {unlocked && (
        <div className="mt-2 text-[10px] text-center font-medium text-brand-700">
          {isDone ? '继续练习' : '开始练习'}
        </div>
      )}
    </button>
  )
}

const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? '#F8C90C' : '#E5E7EB'}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

const LockIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)

/* ============== 关卡选择视图 ============== */

interface LevelSelectProps {
  progressMap: LevelProgressMap
  onSelect: (level: Level) => void
}

export const LevelSelect: React.FC<LevelSelectProps> = ({ progressMap, onSelect }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-white">
      {/* 顶部条 */}
      <header className="bg-brand-500 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center">
          <h1 className="text-base sm:text-lg font-bold text-gray-800">雅思高频词汇</h1>
          <div className="ml-auto flex items-center gap-2 text-xs text-gray-700">
            <span>每日 3 词</span>
            <span className="text-gray-400">·</span>
            <span>共 30 关</span>
          </div>
        </div>
      </header>

      {/* 网格 */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {levels.map((lv) => {
            const unlocked =
              lv.defaultUnlocked || Boolean(progressMap[lv.id]?.unlocked)
            return (
              <LevelCard
                key={lv.id}
                level={lv}
                progress={progressMap[lv.id]}
                unlocked={unlocked}
                onClick={() => onSelect(lv)}
              />
            )
          })}
        </div>
      </main>
    </div>
  )
}
