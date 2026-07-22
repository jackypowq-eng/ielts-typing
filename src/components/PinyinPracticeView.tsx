import React from 'react'
import { GenericTypingView } from './GenericTypingView'
import { ContentDisplay } from './WordCard'
import { Level } from '../data/levels'
import { getLevelPinyin, getPinyinMeta } from '../data/pinyin'
import { TypingStats } from '../utils/calculateStats'

interface PinyinPracticeViewProps {
  level: Level
  onBack: () => void
  onComplete: (stats: TypingStats) => void
  onNextLevel?: () => void
  hasNextLevel: boolean
}

/** 按分类选择展示密度：文章成段左对齐，短语/短句居中，词/成语大字居中 */
function pickContentDisplay(category?: string): ContentDisplay {
  if (category === '文章') return 'passage'
  if (category === '短句' || category === '短语') return 'sentence'
  return 'word'
}

export const PinyinPracticeView: React.FC<PinyinPracticeViewProps> = ({
  level,
  onBack,
  onComplete,
  onNextLevel,
  hasNextLevel,
}) => {
  const units = getLevelPinyin(level)
  const firstMeta = getPinyinMeta(level.wordIds[0])
  const contentDisplay = pickContentDisplay(firstMeta?.category)

  return (
    <GenericTypingView
      key={level.id}
      headerTitle={`雅思机考打字｜拼音 / ${level.title}`}
      levelId={level.id}
      levelIndex={level.index}
      units={units}
      onComplete={onComplete}
      onBack={onBack}
      onNextLevel={onNextLevel}
      hasNextLevel={hasNextLevel}
      contentDisplay={contentDisplay}
      // 拼音模块无需朗读
      enableSpeech={false}
      // 只展示汉字提示，遮罩拼音答案（打对后才显示字母）
      getPromptText={(w) => getPinyinMeta(w.id)?.hanzi ?? w.word}
      maskContent
      infoPanel={
        firstMeta ? (
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 text-xs rounded-full bg-brand-100 text-brand-800 font-medium">
                {firstMeta.category}
              </span>
              <span className="text-sm text-gray-500">看汉字 · 打拼音</span>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              提示：只显示汉字，请根据汉字输入无声调拼音，音节连续输入、不带空格。
            </div>
          </div>
        ) : null
      }
    />
  )
}
