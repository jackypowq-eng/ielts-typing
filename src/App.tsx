import React, { useState, useCallback } from 'react'
import { ModuleHome, RandomPracticeSize } from './components/ModuleHome'
import { GenericTypingView } from './components/GenericTypingView'
import { SentencePracticeView } from './components/SentencePracticeView'
import { EssayPracticeView } from './components/EssayPracticeView'
import { DictationPracticeView } from './components/DictationPracticeView'
import { PinyinPracticeView } from './components/PinyinPracticeView'
import { ChinesePracticeView } from './components/ChinesePracticeView'
import { Level, levels as vocabLevels, getLevelWords } from './data/levels'
import { sentenceLevels, getLevelSentences } from './data/sentences'
import { essayLevels, getLevelEssay } from './data/essays'
import { pinyinLevels } from './data/pinyin'
import { chineseLevels } from './data/chinese'
import {
  DictationLevelData,
  dictationLevels,
  findNextDictation,
} from './data/dictations'
import {
  LevelProgressMap,
  getAllLevelProgress,
  markLevelComplete,
} from './utils/storage'
import { TypingStats } from './utils/calculateStats'
import { ieltsWords, Word } from './data/words'

type ModuleKey = 'vocab' | 'sentences' | 'essays' | 'dictation' | 'pinyin' | 'chinese' | 'vocab-random'

type PracticeTarget =
  | { module: Exclude<ModuleKey, 'vocab-random'>; level: Level | DictationLevelData }
  | { module: 'vocab-random'; size: RandomPracticeSize; words: Word[] }

function App() {
  const [target, setTarget] = useState<PracticeTarget | null>(null)
  const [progressMap, setProgressMap] = useState<LevelProgressMap>(() =>
    getAllLevelProgress(),
  )

  const refreshProgress = useCallback(() => {
    setProgressMap(getAllLevelProgress())
  }, [])

  const goHome = useCallback(() => {
    setTarget(null)
    refreshProgress()
  }, [refreshProgress])

  /* ============== 词汇模块 ============== */

  const startVocab = useCallback((level: Level) => {
    if (level.wordIds.length === 0) return
    setTarget({ module: 'vocab', level })
  }, [])

  const startVocabNext = useCallback((current: Level) => {
    const next = vocabLevels.find(
      (l) => l.index === current.index + 1 && l.wordIds.length > 0,
    )
    if (next) setTarget({ module: 'vocab', level: next })
  }, [])

  const startVocabRandom = useCallback((size: RandomPracticeSize) => {
    const count = size === 'all' ? ieltsWords.length : size
    setTarget({
      module: 'vocab-random',
      size,
      words: sampleWords(ieltsWords, count),
    })
  }, [])

  /* ============== 句型模块 ============== */

  const startSentence = useCallback((level: Level) => {
    if (level.wordIds.length === 0) return
    setTarget({ module: 'sentences', level })
  }, [])

  const startSentenceNext = useCallback((current: Level) => {
    const next = sentenceLevels.find(
      (l) => l.index === current.index + 1 && l.wordIds.length > 0,
    )
    if (next) setTarget({ module: 'sentences', level: next })
  }, [])

  /* ============== 写作模块 ============== */

  const startEssay = useCallback((level: Level) => {
    if (level.wordIds.length === 0) return
    setTarget({ module: 'essays', level })
  }, [])

  const startEssayNext = useCallback((current: Level) => {
    const next = essayLevels.find(
      (l) => l.index === current.index + 1 && l.wordIds.length > 0,
    )
    if (next) setTarget({ module: 'essays', level: next })
  }, [])

  /* ============== 听力模块 ============== */

  const startDictation = useCallback((level: DictationLevelData) => {
    if (level.items.length === 0) return
    setTarget({ module: 'dictation', level })
  }, [])

  const startDictationNext = useCallback((next: DictationLevelData) => {
    setTarget({ module: 'dictation', level: next })
  }, [])

  /* ============== 拼音模块 ============== */

  const startPinyin = useCallback((level: Level) => {
    if (level.wordIds.length === 0) return
    setTarget({ module: 'pinyin', level })
  }, [])

  const startPinyinNext = useCallback((current: Level) => {
    const next = pinyinLevels.find(
      (l) => l.index === current.index + 1 && l.wordIds.length > 0,
    )
    if (next) setTarget({ module: 'pinyin', level: next })
  }, [])

  /* ============== 中文输入模块 ============== */

  const startChinese = useCallback((level: Level) => {
    if (level.wordIds.length === 0) return
    setTarget({ module: 'chinese', level })
  }, [])

  const startChineseNext = useCallback((current: Level) => {
    const next = chineseLevels.find(
      (l) => l.index === current.index + 1 && l.wordIds.length > 0,
    )
    if (next) setTarget({ module: 'chinese', level: next })
  }, [])

  /* ============== 完成回调（统一） ============== */

  const handleComplete = useCallback(
    (levelId: string, nextLevelId: string | null, stats: TypingStats) => {
      markLevelComplete(levelId, nextLevelId, {
        wpm: stats.wpm,
        accuracy: stats.accuracy,
      })
      refreshProgress()
    },
    [refreshProgress],
  )

  /* ============== 路由 ============== */

  if (!target) {
    return (
      <ModuleHome
        progressMap={progressMap}
        onSelectVocab={startVocab}
        onStartVocabRandom={startVocabRandom}
        onSelectSentence={startSentence}
        onSelectEssay={startEssay}
        onSelectDictation={startDictation}
        onSelectPinyin={startPinyin}
        onSelectChinese={startChinese}
      />
    )
  }

  if (target.module === 'vocab-random') {
    const label = target.size === 'all' ? '不限' : `${target.size} 词`
    return (
      <GenericTypingView
        key={`vocab-random-${target.size}-${target.words.map((word) => word.id).join('-')}`}
        headerTitle={`雅思机考打字｜高频词随机练习 / ${label}`}
        levelId={`vocab-random-${target.size}`}
        levelIndex={0}
        units={target.words}
        initialMode="random"
        onBack={goHome}
        onComplete={() => undefined}
        hasNextLevel={false}
      />
    )
  }

  if (target.module === 'vocab') {
    const level = target.level as Level
    const next = vocabLevels.find(
      (l) => l.index === level.index + 1 && l.wordIds.length > 0,
    )
    return (
      <GenericTypingView
        key={level.id}
        headerTitle={`雅思机考打字｜词汇 / ${level.title}`}
        levelId={level.id}
        levelIndex={level.index}
        units={getLevelWords(level)}
        onBack={goHome}
        onComplete={(s) =>
          handleComplete(level.id, next?.id ?? null, s)
        }
        onNextLevel={() => startVocabNext(level)}
        hasNextLevel={Boolean(next)}
      />
    )
  }

  if (target.module === 'sentences') {
    const level = target.level as Level
    const next = sentenceLevels.find(
      (l) => l.index === level.index + 1 && l.wordIds.length > 0,
    )
    return (
      <SentencePracticeView
        key={level.id}
        level={level}
        onBack={goHome}
        onComplete={(s) =>
          handleComplete(level.id, next?.id ?? null, s)
        }
        onNextLevel={() => startSentenceNext(level)}
        hasNextLevel={Boolean(next)}
      />
    )
  }

  if (target.module === 'essays') {
    const level = target.level as Level
    const next = essayLevels.find(
      (l) => l.index === level.index + 1 && l.wordIds.length > 0,
    )
    return (
      <EssayPracticeView
        key={level.id}
        level={level}
        onBack={goHome}
        onComplete={(s) =>
          handleComplete(level.id, next?.id ?? null, s)
        }
        onNextLevel={() => startEssayNext(level)}
        hasNextLevel={Boolean(next)}
      />
    )
  }

  if (target.module === 'pinyin') {
    const level = target.level as Level
    const next = pinyinLevels.find(
      (l) => l.index === level.index + 1 && l.wordIds.length > 0,
    )
    return (
      <PinyinPracticeView
        key={level.id}
        level={level}
        onBack={goHome}
        onComplete={(s) =>
          handleComplete(level.id, next?.id ?? null, s)
        }
        onNextLevel={() => startPinyinNext(level)}
        hasNextLevel={Boolean(next)}
      />
    )
  }

  if (target.module === 'chinese') {
    const level = target.level as Level
    const next = chineseLevels.find(
      (l) => l.index === level.index + 1 && l.wordIds.length > 0,
    )
    return (
      <ChinesePracticeView
        key={level.id}
        level={level}
        onBack={goHome}
        onComplete={(s) =>
          handleComplete(level.id, next?.id ?? null, s)
        }
        onNextLevel={() => startChineseNext(level)}
        hasNextLevel={Boolean(next)}
      />
    )
  }

  // dictation
  const level = target.level as DictationLevelData
  const next = findNextDictation(level.id)
  return (
    <DictationPracticeView
      key={level.id}
      level={level}
      onBack={goHome}
      onComplete={(s) =>
        handleComplete(level.id, next?.id ?? null, s)
      }
      onNextLevel={(lv) => startDictationNext(lv)}
    />
  )
}

export default App

function sampleWords(words: Word[], count: number): Word[] {
  const shuffled = [...words]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ]
  }
  return shuffled.slice(0, Math.min(count, shuffled.length))
}
