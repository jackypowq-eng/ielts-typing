import { ieltsWords } from './words'

export interface Level {
  id: string             // 'L01' ~ 'L30'
  index: number          // 1 ~ 30
  title: string
  /** 关联的词 id 列表 */
  wordIds: string[]
  /** 是否默认解锁 */
  defaultUnlocked: boolean
}

const WORDS_PER_LEVEL = 10
const TOTAL_LEVELS = 30

/**
 * 把所有雅思高频词均匀分配到 30 关，每关 10 词。
 * 所有关卡默认全部解锁，用户可任意选择。
 */
function buildLevels(): Level[] {
  const totalWords = ieltsWords.length
  const levels: Level[] = []

  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    const start = (i - 1) * WORDS_PER_LEVEL
    const end = Math.min(start + WORDS_PER_LEVEL, totalWords)
    const wordIds =
      start < totalWords
        ? ieltsWords.slice(start, end).map((w) => w.id)
        : []

    levels.push({
      id: `L${String(i).padStart(2, '0')}`,
      index: i,
      title: `高频词 Day${i}`,
      wordIds,
      defaultUnlocked: true,
    })
  }
  return levels
}

export const levels: Level[] = buildLevels()

/** 取得关卡对应的完整词对象列表 */
export function getLevelWords(level: Level) {
  return level.wordIds
    .map((id) => ieltsWords.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
}
