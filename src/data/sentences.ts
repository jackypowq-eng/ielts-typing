import { Word } from './words'
import { Level } from './levels'

/**
 * 雅思句型模块
 *
 * 每条句型是一条"可被打字练习的字符串"，封装在 Word 类型里复用打字引擎：
 *  - `word`：需要打字的例句
 *  - `partOfSpeech`：句型标签（如"连接词·递进"、"Task1·趋势"）
 *  - `translation`：句型结构 + 适用场景说明
 *  - `etymology`：用法要点/提示
 */

export interface SentenceMeta {
  /** 例句要打的字符串 */
  example: string
  /** 句型标题（如"递进与对比"） */
  pattern: string
  /** 适用类别（写作/口语/Task1/Task2...） */
  category: '写作' | '口语' | 'Task1' | 'Task2'
  /** 结构说明 */
  structure: string
  /** 适用场景 */
  scenario: string
}

/** 句型元数据（id -> meta） */
const META: Record<string, SentenceMeta> = {
  S47: {
    example: 'Not only does exercise improve physical health, but it also boosts mental well-being.',
    pattern: '连接词·递进与对比',
    category: '写作',
    structure: 'Not only ... but (also) ...  / 不仅……而且……',
    scenario: '用于引出两个并列的事实，强调后者',
  },
  S48: {
    example: 'The rise in unemployment is largely attributed to the rapid development of automation.',
    pattern: '连接词·因果与举例',
    category: '写作',
    structure: 'A is attributed to B / A 的原因是 B',
    scenario: '用于分析现象背后的原因',
  },
  S49: {
    example: 'The line graph clearly illustrates a steady increase in the number of overseas students over the decade.',
    pattern: 'Task1·趋势描述',
    category: 'Task1',
    structure: 'illustrate / indicate / show + 趋势名词',
    scenario: '小作文图表开头概述段',
  },
  S50: {
    example: 'In contrast, the percentage of rural residents dropped significantly, from 60% to just 35%.',
    pattern: 'Task1·比较与占比',
    category: 'Task1',
    structure: 'In contrast / By contrast + 数据对比',
    scenario: '用于对比两个群体或时间段',
  },
  S51: {
    example: 'The process begins with raw materials being collected and ends with the finished product being delivered.',
    pattern: 'Task1·流程与被动',
    category: 'Task1',
    structure: 'The process begins with ... and ends with ...',
    scenario: '流程图描述常用句型',
  },
  S52: {
    example: 'While some people argue that technology isolates individuals, I believe it actually creates more opportunities for connection.',
    pattern: 'Task2·引出观点',
    category: 'Task2',
    structure: 'While ... , I believe / I would argue that ...',
    scenario: '大作文开头段让步-表态',
  },
  S53: {
    example: 'Furthermore, this argument overlooks several important issues that deserve closer attention.',
    pattern: 'Task2·让步与反驳',
    category: 'Task2',
    structure: 'Furthermore / Moreover + 反方观点',
    scenario: '对反方观点进行补充反驳',
  },
  S54: {
    example: 'A compelling example is the success of online education, which has enabled millions to access quality resources.',
    pattern: 'Task2·举例与论证',
    category: 'Task2',
    structure: 'A compelling example is ..., which ...',
    scenario: '主题句之后给出具体例证',
  },
  S55: {
    example: 'In conclusion, while challenges remain, the benefits of remote work clearly outweigh its drawbacks.',
    pattern: 'Task2·结论与立场',
    category: 'Task2',
    structure: 'In conclusion, ... outweigh ...',
    scenario: '结尾段总结并重申立场',
  },
}

/** 句型题库：每关一条，按 id 顺序 */
export const sentenceWords: Word[] = Object.entries(META).map(([id, meta]) => ({
  id,
  word: meta.example,
  partOfSpeech: meta.category,
  translation: meta.structure,
  etymology: meta.scenario,
  level: 'high',
}))

/**
 * 生成句型关卡列表。沿用词汇模块的 Level 抽象：
 *  - 1 关 = 1 个例句
 *  - index 从 47 起，匹配参考 UI
 */
export function buildSentenceLevels(): Level[] {
  return sentenceWords.map((w, i) => {
    const id = `S${String(i + 47).padStart(2, '0')}`
    return {
      id,
      index: i + 47,
      title: META[w.id]?.pattern ?? w.id,
      wordIds: [w.id],
      defaultUnlocked: true,
    }
  })
}

export const sentenceLevels: Level[] = buildSentenceLevels()

/** 取句型关卡对应的 Word 列表 */
export function getLevelSentences(level: Level): Word[] {
  return level.wordIds
    .map((id) => sentenceWords.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
}

/** 取单条句型的元数据（用于练习页头部展示） */
export function getSentenceMeta(id: string): SentenceMeta | undefined {
  return META[id]
}
