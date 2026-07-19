import React, { useState } from 'react'
import { GenericTypingView } from './GenericTypingView'
import { Level } from '../data/levels'
import { getLevelEssay, getEssayMeta } from '../data/essays'
import { TypingStats } from '../utils/calculateStats'

interface EssayPracticeViewProps {
  level: Level
  onBack: () => void
  onComplete: (stats: TypingStats) => void
  onNextLevel?: () => void
  hasNextLevel: boolean
}

export const EssayPracticeView: React.FC<EssayPracticeViewProps> = ({
  level,
  onBack,
  onComplete,
  onNextLevel,
  hasNextLevel,
}) => {
  const units = getLevelEssay(level)
  const meta = getEssayMeta(level.wordIds[0])
  const [showTranslation, setShowTranslation] = useState(false)

  return (
    <GenericTypingView
      key={level.id}
      headerTitle={`雅思机考打字｜写作成文 / ${level.title}`}
      levelId={level.id}
      levelIndex={level.index}
      units={units}
      onComplete={onComplete}
      onBack={onBack}
      onNextLevel={onNextLevel}
      hasNextLevel={hasNextLevel}
      autoRepeat={false}
      contentDisplay="passage"
      headerExtra={
        <button
          onClick={() => setShowTranslation((v) => !v)}
          className={`text-xs px-3 py-1 rounded-md font-medium transition ${
            showTranslation
              ? 'bg-white text-gray-800'
              : 'text-gray-700 hover:bg-brand-600/40'
          }`}
        >
          {showTranslation ? '隐藏译文' : '查看译文'}
        </button>
      }
      infoPanel={
        meta ? (
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-700 font-medium">
                {meta.task} · {meta.words}词
              </span>
              <span className="text-xs text-gray-500">
                仿写练习：先理解结构，再逐字打出
              </span>
            </div>
            <div className="text-sm text-gray-800 leading-relaxed">
              <span className="text-gray-400 mr-1">题目：</span>
              {meta.prompt}
            </div>
            <details className="mt-2 group">
              <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700 select-none">
                ▸ 段落结构提示
              </summary>
              <pre className="mt-2 text-xs text-gray-600 whitespace-pre-wrap font-sans">
                {meta.outline}
              </pre>
            </details>
            {showTranslation && (
              <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-700 whitespace-pre-wrap">
                {meta.translation}
              </div>
            )}
          </div>
        ) : null
      }
    />
  )
}
