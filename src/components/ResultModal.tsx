import React, { useEffect } from 'react'
import { TypingStats } from '../utils/calculateStats'

interface ResultModalProps {
  stats: TypingStats
  textTitle: string
  /** 是否存在下一关 */
  hasNextLevel?: boolean
  /** 进入下一关 */
  onNextLevel?: () => void
  onTryAgain?: () => void
  onChooseNew: () => void
}

export const ResultModal: React.FC<ResultModalProps> = ({
  stats,
  textTitle,
  hasNextLevel = false,
  onNextLevel,
  onTryAgain,
  onChooseNew,
}) => {
  // Enter：进入下一关（无下一关时再来一次）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (hasNextLevel && onNextLevel) onNextLevel()
        else if (onTryAgain) onTryAgain()
      }
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () =>
      window.removeEventListener('keydown', onKey, { capture: true } as any)
  }, [hasNextLevel, onNextLevel, onTryAgain])

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-brand-100 flex items-center justify-center mb-4 text-3xl">
            🎉
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">练习完成！</h2>
          <p className="text-gray-500">{textTitle}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <ResultStat label="速度" value={`${stats.wpm}`} unit="字/分" />
          <ResultStat
            label="准确率"
            value={`${stats.accuracy}`}
            unit="%"
            highlight
          />
          <ResultStat label="用时" value={`${Math.round(stats.elapsedTime)}`} unit="秒" />
        </div>

        <div className="text-center text-sm text-gray-500 mb-6">
          共输入 <span className="font-bold text-gray-700">{stats.correctChars}</span> 个正确字符
        </div>

        {hasNextLevel && onNextLevel && (
          <button
            onClick={onNextLevel}
            className="w-full mb-3 px-4 py-3 bg-brand-500 text-gray-800 rounded-xl font-semibold hover:bg-brand-600 transition-all flex items-center justify-center gap-2"
          >
            <span>下一关</span>
            <kbd className="text-xs font-normal px-1.5 py-0.5 rounded bg-black/10 border border-black/10">
              Enter
            </kbd>
          </button>
        )}

        <div className="flex gap-3">
          {onTryAgain && (
            <button
              onClick={onTryAgain}
              className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all ${
                hasNextLevel && onNextLevel
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  : 'bg-brand-500 text-gray-800 hover:bg-brand-600'
              }`}
            >
              再来一次
            </button>
          )}
          <button
            onClick={onChooseNew}
            className={`${
              onTryAgain ? 'flex-1' : 'w-full'
            } px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all`}
          >
            返回首页
          </button>
        </div>

        {!hasNextLevel && (
          <p className="text-center text-xs text-gray-400 mt-4">
            🏆 已经是最后一关啦
          </p>
        )}
      </div>
    </div>
  )
}

const ResultStat: React.FC<{
  label: string
  value: string
  unit: string
  highlight?: boolean
}> = ({ label, value, unit, highlight }) => (
  <div className="text-center p-3 bg-gray-50 rounded-xl">
    <div
      className={`text-2xl font-bold ${
        highlight ? 'text-brand-600' : 'text-gray-800'
      }`}
    >
      {value}
      <span className="text-sm font-normal text-gray-400 ml-0.5">{unit}</span>
    </div>
    <div className="text-xs text-gray-500 mt-1">{label}</div>
  </div>
)
