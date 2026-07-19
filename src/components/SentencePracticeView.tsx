import React from 'react'
import { GenericTypingView } from './GenericTypingView'
import { Level } from '../data/levels'
import { getLevelSentences, getSentenceMeta } from '../data/sentences'
import { TypingStats } from '../utils/calculateStats'

interface SentencePracticeViewProps {
  level: Level
  onBack: () => void
  onComplete: (stats: TypingStats) => void
  onNextLevel?: () => void
  hasNextLevel: boolean
}

export const SentencePracticeView: React.FC<SentencePracticeViewProps> = ({
  level,
  onBack,
  onComplete,
  onNextLevel,
  hasNextLevel,
}) => {
  const units = getLevelSentences(level)
  const meta = getSentenceMeta(level.wordIds[0])

  return (
    <GenericTypingView
      key={level.id}
      headerTitle={`雅思机考打字｜句型 / ${level.title}`}
      levelId={level.id}
      levelIndex={level.index}
      units={units}
      onComplete={onComplete}
      onBack={onBack}
      onNextLevel={onNextLevel}
      hasNextLevel={hasNextLevel}
      contentDisplay="sentence"
      infoPanel={
        meta ? (
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2 py-0.5 text-xs rounded-full bg-brand-100 text-brand-800 font-medium">
                {meta.category}
              </span>
              <span className="text-sm font-medium text-gray-700">
                {meta.pattern}
              </span>
            </div>
            <div className="text-sm text-gray-700">
              <span className="text-gray-400 mr-1">结构：</span>
              <span className="font-mono">{meta.structure}</span>
            </div>
            <div className="text-sm text-gray-700 mt-1">
              <span className="text-gray-400 mr-1">场景：</span>
              {meta.scenario}
            </div>
          </div>
        ) : null
      }
    />
  )
}
