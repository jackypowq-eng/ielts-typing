import React, { useState } from 'react'
import { Level, levels as vocabLevels } from '../data/levels'
import { sentenceLevels } from '../data/sentences'
import { essayLevels } from '../data/essays'
import { dictationLevels, DictationLevelData } from '../data/dictations'
import { pinyinLevels } from '../data/pinyin'
import { chineseLevels } from '../data/chinese'
import { LevelProgressMap, ModuleKey } from '../utils/storage'
import { LevelCard } from './LevelSelect'

export type AnyLevel = Level | DictationLevelData
export type RandomPracticeSize = 20 | 50 | 100 | 'all'

interface ModuleHomeProps {
  progressMap: LevelProgressMap
  onSelectVocab: (level: Level) => void
  onStartVocabRandom: (size: RandomPracticeSize) => void
  onSelectSentence: (level: Level) => void
  onSelectEssay: (level: Level) => void
  onSelectDictation: (level: DictationLevelData) => void
  onSelectPinyin: (level: Level) => void
  onSelectChinese: (level: Level) => void
}

const TABS: { key: ModuleKey; label: string; sub: string }[] = [
  { key: 'vocab', label: '雅思高频词', sub: '30 关 · 词汇' },
  { key: 'sentences', label: '雅思句型', sub: '高分句式' },
  { key: 'essays', label: '写作成文', sub: 'Task 1/2 范文' },
  { key: 'dictation', label: '听力拼写', sub: '听录音写单词' },
  { key: 'pinyin', label: '拼音打字', sub: '汉语拼音' },
  { key: 'chinese', label: '中文输入', sub: '打完整汉字' },
]

export const ModuleHome: React.FC<ModuleHomeProps> = ({
  progressMap,
  onSelectVocab,
  onStartVocabRandom,
  onSelectSentence,
  onSelectEssay,
  onSelectDictation,
  onSelectPinyin,
  onSelectChinese,
}) => {
  const [active, setActive] = useState<ModuleKey>('vocab')

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-white">
      {/* 顶部条 */}
      <header className="bg-brand-500 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center">
          <h1 className="text-base sm:text-lg font-bold text-gray-800">雅思机考打字</h1>
          <div className="ml-auto flex items-center gap-2 text-xs text-gray-700">
            <span>选模块开练</span>
          </div>
        </div>
        {/* tab 切换 */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-2">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const isActive = active === t.key
              return (
                <button
                  key={t.key}
                  onClick={() => setActive(t.key)}
                  className={`flex-shrink-0 px-4 py-2 rounded-t-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white text-gray-800 shadow-sm'
                      : 'text-gray-700 hover:bg-brand-400/40'
                  }`}
                >
                  {t.label}
                  <span
                    className={`ml-2 text-xs ${
                      isActive ? 'text-gray-500' : 'text-gray-600/80'
                    }`}
                  >
                    {t.sub}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {active === 'vocab' && (
          <VocabSection
            progressMap={progressMap}
            onSelect={onSelectVocab}
            onStartRandom={onStartVocabRandom}
          />
        )}
        {active === 'sentences' && (
          <SentenceSection
            progressMap={progressMap}
            onSelect={onSelectSentence}
          />
        )}
        {active === 'essays' && (
          <EssaySection
            progressMap={progressMap}
            onSelect={onSelectEssay}
          />
        )}
        {active === 'dictation' && (
          <DictationSection
            progressMap={progressMap}
            onSelect={onSelectDictation}
          />
        )}
        {active === 'pinyin' && (
          <PinyinSection
            progressMap={progressMap}
            onSelect={onSelectPinyin}
          />
        )}
        {active === 'chinese' && (
          <ChineseSection
            progressMap={progressMap}
            onSelect={onSelectChinese}
          />
        )}
      </main>
    </div>
  )
}

/* ============== 各模块网格 ============== */

interface SectionProps {
  progressMap: LevelProgressMap
  onSelect: (level: Level) => void
}

interface VocabSectionProps extends SectionProps {
  onStartRandom: (size: RandomPracticeSize) => void
}

const RANDOM_OPTIONS: { value: RandomPracticeSize; label: string }[] = [
  { value: 20, label: '20 词' },
  { value: 50, label: '50 词' },
  { value: 100, label: '100 词' },
  { value: 'all', label: '不限' },
]

const VocabSection: React.FC<VocabSectionProps> = ({
  progressMap,
  onSelect,
  onStartRandom,
}) => {
  const [randomSize, setRandomSize] = useState<RandomPracticeSize>(20)

  return (
    <>
      <SectionHeader title="雅思高频词汇" hint="每关 10 词 · 30 关共 300 词" />
      <div className="mb-6 py-4 border-y border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="text-sm font-medium text-gray-800">随机练习</div>
        <div className="grid grid-cols-4 gap-1 p-1 bg-gray-100 rounded-lg sm:w-72">
          {RANDOM_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRandomSize(option.value)}
              aria-pressed={randomSize === option.value}
              className={`px-2 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition ${
                randomSize === option.value
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onStartRandom(randomSize)}
          className="sm:ml-auto px-4 py-2 rounded-md bg-brand-500 text-gray-800 text-sm font-semibold hover:bg-brand-600 transition"
        >
          开始随机练习
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {vocabLevels.map((lv) => {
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
    </>
  )
}

const SentenceSection: React.FC<SectionProps> = ({ progressMap, onSelect }) => {
  return (
    <>
      <SectionHeader title="雅思句型" hint="连接词、Task 1/Task 2 常用高分句式" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {sentenceLevels.map((lv) => {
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
    </>
  )
}

const EssaySection: React.FC<SectionProps> = ({ progressMap, onSelect }) => {
  return (
    <>
      <SectionHeader
        title="写作成文"
        hint="Task 1 / Task 2 完整范文 · 仿写练习"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {essayLevels.map((lv) => {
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
    </>
  )
}

interface DictationSectionProps {
  progressMap: LevelProgressMap
  onSelect: (level: DictationLevelData) => void
}

const DictationSection: React.FC<DictationSectionProps> = ({
  progressMap,
  onSelect,
}) => {
  return (
    <>
      <SectionHeader
        title="听力拼写"
        hint="听雅思真题原句 · 写出空格处的单词"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {dictationLevels.map((lv) => {
          const unlocked =
            lv.defaultUnlocked || Boolean(progressMap[lv.id]?.unlocked)
          const progress = progressMap[lv.id]
          return (
            <button
              key={lv.id}
              onClick={() => unlocked && onSelect(lv)}
              disabled={!unlocked}
              className={`group relative text-left p-3 rounded-xl border-2 transition-all overflow-hidden ${
                unlocked
                  ? 'bg-white border-white hover:border-brand-400 hover:shadow-card cursor-pointer'
                  : 'bg-gray-50 border-gray-100 cursor-not-allowed opacity-90'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span
                  className={`text-2xl font-bold ${
                    unlocked ? 'text-gray-800' : 'text-gray-300'
                  }`}
                >
                  {lv.index}
                </span>
                {!unlocked && <LockIcon />}
                {unlocked && progress?.stars ? (
                  <span className="text-xs text-brand-700 font-medium">
                    {progress.bestWpm} wpm
                  </span>
                ) : null}
              </div>
              <div className="w-14 h-14 mx-auto my-3 rounded-lg flex items-center justify-center text-2xl bg-gradient-to-br from-purple-100 to-purple-50">
                🎧
              </div>
              <div className="h-4 flex items-center justify-center gap-0.5">
                {progress?.stars
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <StarIcon key={i} filled={i < progress.stars} />
                    ))
                  : unlocked
                  ? <span className="text-[10px] text-gray-300">未挑战</span>
                  : null}
              </div>
              <div
                className={`mt-2 text-xs font-medium text-center ${
                  unlocked ? 'text-gray-700' : 'text-gray-400'
                }`}
              >
                {lv.title}
              </div>
              {unlocked && (
                <div className="mt-2 text-[10px] text-center font-medium text-brand-700">
                  {progress?.stars ? '继续练习' : '开始练习'}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </>
  )
}

const PinyinSection: React.FC<SectionProps> = ({ progressMap, onSelect }) => {
  return (
    <>
      <SectionHeader
        title="拼音打字"
        hint="看汉字打无声调拼音 · 单字 → 词语 → 短语 → 短句"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {pinyinLevels.map((lv) => {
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
    </>
  )
}

const ChineseSection: React.FC<SectionProps> = ({ progressMap, onSelect }) => {
  return (
    <>
      <SectionHeader
        title="中文输入"
        hint="用中文输入法打完整汉字与标点 · 词语 → 短句 → 名句 → 段落"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {chineseLevels.map((lv) => {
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
    </>
  )
}

const SectionHeader: React.FC<{ title: string; hint: string }> = ({
  title,
  hint,
}) => (
  <div className="mb-4">
    <h2 className="text-lg font-bold text-gray-800">{title}</h2>
    <p className="text-xs text-gray-500 mt-0.5">{hint}</p>
  </div>
)

const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? '#F8C90C' : '#E5E7EB'}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

const LockIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#9CA3AF"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)
