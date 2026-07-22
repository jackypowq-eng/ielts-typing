import { TypingStats } from './calculateStats'

export interface TestRecord extends TypingStats {
  id: string
  date: string
  textTitle: string
  textCategory: string
  textDifficulty: string
  targetWpm?: number
}

const STORAGE_KEY = 'ielts-typing-history'
const TARGET_WPM_KEY = 'ielts-typing-target-wpm'
const LEVEL_PROGRESS_KEY = 'ielts-typing-level-progress'
const INTERVAL_KEY = 'ielts-typing-interval-sec'

export function saveTestRecord(record: Omit<TestRecord, 'id' | 'date'>): TestRecord {
  const fullRecord: TestRecord = {
    ...record,
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
  }

  const history = getTestHistory()
  history.unshift(fullRecord)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  return fullRecord
}

export function getTestHistory(): TestRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function clearTestHistory(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function getTargetWpm(): number {
  try {
    const data = localStorage.getItem(TARGET_WPM_KEY)
    return data ? parseInt(data, 10) : 40
  } catch {
    return 40
  }
}

export function setTargetWpm(wpm: number): void {
  localStorage.setItem(TARGET_WPM_KEY, wpm.toString())
}

/* =================== 打字间隔 =================== */

/** 允许的间隔档位（秒） */
export const INTERVAL_OPTIONS = [0, 1, 2, 3, 5] as const
export type IntervalSec = (typeof INTERVAL_OPTIONS)[number]

/** 默认无间隔 */
export const DEFAULT_INTERVAL_SEC: IntervalSec = 0

export function getIntervalSec(): IntervalSec {
  try {
    const raw = localStorage.getItem(INTERVAL_KEY)
    if (raw === null) return DEFAULT_INTERVAL_SEC
    const n = parseInt(raw, 10)
    return (INTERVAL_OPTIONS as readonly number[]).includes(n)
      ? (n as IntervalSec)
      : DEFAULT_INTERVAL_SEC
  } catch {
    return DEFAULT_INTERVAL_SEC
  }
}

export function setIntervalSec(sec: number): void {
  const safe = (INTERVAL_OPTIONS as readonly number[]).includes(sec)
    ? sec
    : DEFAULT_INTERVAL_SEC
  localStorage.setItem(INTERVAL_KEY, String(safe))
}

export function getBestWpm(): number {
  const history = getTestHistory()
  if (history.length === 0) return 0
  return Math.max(...history.map((r) => r.wpm))
}

export function getAverageWpm(): number {
  const history = getTestHistory()
  if (history.length === 0) return 0
  const sum = history.reduce((acc, r) => acc + r.wpm, 0)
  return Math.round(sum / history.length)
}

export function getAverageAccuracy(): number {
  const history = getTestHistory()
  if (history.length === 0) return 0
  const sum = history.reduce((acc, r) => acc + r.accuracy, 0)
  return Math.round(sum / history.length)
}

/* =================== 关卡进度（多模块通用） =================== */

export type ModuleKey = 'vocab' | 'sentences' | 'essays' | 'dictation' | 'pinyin' | 'chinese'

export interface LevelProgress {
  /** 0-3 星 */
  stars: 0 | 1 | 2 | 3
  /** 最佳速度 */
  bestWpm: number
  /** 最佳准确率 */
  bestAccuracy: number
  /** 最近一次完成时间 ISO */
  completedAt?: string
  /** 通关后是否解锁了下一关（防止用户跳过） */
  unlocked: boolean
}

export type LevelProgressMap = Record<string, LevelProgress>

function readAll(): LevelProgressMap {
  try {
    const data = localStorage.getItem(LEVEL_PROGRESS_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

function writeAll(map: LevelProgressMap): void {
  localStorage.setItem(LEVEL_PROGRESS_KEY, JSON.stringify(map))
}

export function getLevelProgress(levelId: string): LevelProgress | undefined {
  return readAll()[levelId]
}

export function getAllLevelProgress(): LevelProgressMap {
  return readAll()
}

/**
 * 关卡完成结算。
 *  - 1 星：完成（任何准确率）
 *  - 2 星：准确率 ≥ 85
 *  - 3 星：准确率 ≥ 95
 * 同时自动解锁下一关。
 */
export function markLevelComplete(
  levelId: string,
  nextLevelId: string | null,
  stats: { wpm: number; accuracy: number },
): LevelProgress {
  const all = readAll()
  const prev = all[levelId]
  const stars: 0 | 1 | 2 | 3 =
    stats.accuracy >= 95 ? 3 : stats.accuracy >= 85 ? 2 : 1
  const prevStars = (prev?.stars ?? 0) as 0 | 1 | 2 | 3
  const mergedStars: 0 | 1 | 2 | 3 =
    prevStars >= stars ? prevStars : stars
  const next: LevelProgress = {
    stars: mergedStars,
    bestWpm: Math.max(prev?.bestWpm ?? 0, stats.wpm),
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, stats.accuracy),
    completedAt: new Date().toISOString(),
    unlocked: true,
  }
  all[levelId] = next
  // 解锁下一关
  if (nextLevelId && !all[nextLevelId]?.unlocked) {
    all[nextLevelId] = { ...(all[nextLevelId] ?? defaultProgress()), unlocked: true }
  }
  writeAll(all)
  return next
}

export function isLevelUnlocked(
  levelId: string,
  defaultUnlocked: boolean,
  progress: LevelProgressMap,
): boolean {
  if (defaultUnlocked) return true
  return Boolean(progress[levelId]?.unlocked)
}

function defaultProgress(): LevelProgress {
  return { stars: 0, bestWpm: 0, bestAccuracy: 0, unlocked: false }
}

export function resetAllProgress(): void {
  localStorage.removeItem(LEVEL_PROGRESS_KEY)
}
