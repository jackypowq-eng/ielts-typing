import { Word } from './words'
import { Level } from './levels'

/**
 * 中文输入练习模块
 *
 * 与「拼音打字」模块不同：拼音模块让用户敲 a-z 拼音字母，字符级引擎逐键比对。
 * 本模块要求用户使用「中文输入法」真正输入完整的中文字符（汉字 + 标点），
 * 系统比对的是最终「上屏」的中文字符，而不是拼音字母：
 *
 *  - 用户看目标文本，用输入法把拼音（可含首字母简拼）联想成汉字后上屏；
 *  - 只有上屏的汉字/标点与目标完全一致才算正确，仅输入拼音字母无法通过；
 *  - 标点符号（，。！？、；：等）同样必须正确输入才算完成。
 *
 * 每条练习封装为 Word 复用现有关卡/进度体系：
 *  - `word`：需要输入的完整目标文本（含标点）
 *  - `translation`：释义 / 说明（练习页信息区展示）
 *  - `partOfSpeech`：难度分类标签（词语 / 标点 / 短句 / 名句 / 段落）
 */

export interface ChineseMeta {
  /** 释义或说明 */
  meaning: string
  /** 难度分类标签 */
  category: string
  /** 该条包含的标点符号（用于练习页高亮提示，无则为空串） */
  punctuation: string
}

interface ChineseItemInput {
  /** 目标文本（含标点，用户需完整输入） */
  text: string
  /** 释义 / 说明 */
  meaning: string
}

interface ChineseGroup {
  /** 关卡标题 */
  title: string
  /** 难度分类 */
  category: string
  /** 复用 Word.level 字段的难度档 */
  tier: 'high' | 'mid' | 'low'
  items: ChineseItemInput[]
}

/** 中文标点集合（用于识别一条文本里出现的标点） */
const CJK_PUNCTUATION = '，。！？、；：（）《》“”‘’……—·「」【】'

function extractPunctuation(text: string): string {
  const seen = new Set<string>()
  for (const ch of text) {
    if (CJK_PUNCTUATION.includes(ch)) seen.add(ch)
  }
  return Array.from(seen).join(' ')
}

/**
 * 由易到难的进阶阶梯：
 *  词语（无标点） → 标点入门（短句 + 单一标点） → 日常短句 → 名句谚语 → 段落
 */
const GROUPS: ChineseGroup[] = [
  {
    title: '常用词语 · 无标点',
    category: '词语',
    tier: 'high',
    items: [
      { text: '你好', meaning: 'hello' },
      { text: '谢谢', meaning: 'thanks' },
      { text: '再见', meaning: 'goodbye' },
      { text: '朋友', meaning: 'friend' },
      { text: '老师', meaning: 'teacher' },
      { text: '学生', meaning: 'student' },
      { text: '中国', meaning: 'China' },
      { text: '汉字', meaning: 'Chinese character' },
      { text: '电脑', meaning: 'computer' },
      { text: '学校', meaning: 'school' },
    ],
  },
  {
    title: '标点入门 · 逗号句号',
    category: '标点',
    tier: 'high',
    items: [
      { text: '你好，世界。', meaning: 'Hello, world.' },
      { text: '今天，我很开心。', meaning: 'Today, I am happy.' },
      { text: '我爱学习，也爱运动。', meaning: 'I love studying and sports.' },
      { text: '春天来了，花开了。', meaning: 'Spring is here, flowers bloom.' },
      { text: '天气很好，适合散步。', meaning: 'Nice weather, good for a walk.' },
    ],
  },
  {
    title: '标点入门 · 问号叹号',
    category: '标点',
    tier: 'high',
    items: [
      { text: '你叫什么名字？', meaning: "What's your name?" },
      { text: '今天真是太棒了！', meaning: 'What a great day!' },
      { text: '你吃饭了吗？', meaning: 'Have you eaten?' },
      { text: '快过来看看！', meaning: 'Come and look!' },
      { text: '这是真的吗？太好了！', meaning: 'Is it true? Great!' },
    ],
  },
  {
    title: '标点进阶 · 顿号分号冒号',
    category: '标点',
    tier: 'mid',
    items: [
      { text: '我喜欢苹果、香蕉和橙子。', meaning: 'I like apples, bananas and oranges.' },
      { text: '他说：“明天见。”', meaning: 'He said: "See you tomorrow."' },
      { text: '风停了；雨也停了。', meaning: 'The wind stopped; the rain too.' },
      { text: '记住：坚持就是胜利。', meaning: 'Remember: persistence is victory.' },
      { text: '书桌上有笔、纸、尺子。', meaning: 'On the desk are pens, paper, a ruler.' },
    ],
  },
  {
    title: '日常短句',
    category: '短句',
    tier: 'mid',
    items: [
      { text: '很高兴认识你。', meaning: 'Nice to meet you.' },
      { text: '请问洗手间在哪里？', meaning: 'Where is the restroom?' },
      { text: '我想喝一杯热茶。', meaning: 'I want a cup of hot tea.' },
      { text: '这个多少钱？', meaning: 'How much is this?' },
      { text: '祝你生日快乐！', meaning: 'Happy birthday to you!' },
      { text: '慢走，路上小心。', meaning: 'Take care on your way.' },
    ],
  },
  {
    title: '名句谚语',
    category: '名句',
    tier: 'low',
    items: [
      { text: '书山有路勤为径，学海无涯苦作舟。', meaning: 'Diligence is the path up the mountain of knowledge.' },
      { text: '千里之行，始于足下。', meaning: 'A journey of a thousand miles begins with a single step.' },
      { text: '不积跬步，无以至千里。', meaning: 'Without small steps, one cannot reach a thousand miles.' },
      { text: '海内存知己，天涯若比邻。', meaning: 'A bosom friend afar brings a distant land near.' },
      { text: '业精于勤，荒于嬉。', meaning: 'Mastery comes from diligence, ruin from idleness.' },
    ],
  },
  {
    title: '段落 · 朱自清《春》',
    category: '段落',
    tier: 'low',
    items: [
      { text: '盼望着，盼望着，东风来了，春天的脚步近了。', meaning: 'Longing, longing — the east wind has come, spring draws near.' },
      { text: '一切都像刚睡醒的样子，欣欣然张开了眼。', meaning: 'Everything looks freshly awakened, joyfully opening its eyes.' },
      { text: '山朗润起来了，水涨起来了，太阳的脸红起来了。', meaning: 'The hills turn bright, the water rises, the sun turns rosy.' },
    ],
  },
]

/* ============= 由 GROUPS 生成 META / words / levels ============= */

const META: Record<string, ChineseMeta> = {}
const words: Word[] = []
const levels: Level[] = []

GROUPS.forEach((group, groupIdx) => {
  const levelIndex = groupIdx + 1
  const levelId = `ZH${String(levelIndex).padStart(2, '0')}`
  const wordIds: string[] = []

  group.items.forEach((item, itemIdx) => {
    const id = `zh${String(levelIndex).padStart(2, '0')}${String(itemIdx + 1).padStart(2, '0')}`
    META[id] = {
      meaning: item.meaning,
      category: group.category,
      punctuation: extractPunctuation(item.text),
    }
    words.push({
      id,
      word: item.text,
      translation: item.meaning,
      partOfSpeech: group.category,
      level: group.tier,
    })
    wordIds.push(id)
  })

  levels.push({
    id: levelId,
    index: levelIndex,
    title: group.title,
    wordIds,
    defaultUnlocked: true,
  })
})

/** 中文输入题库 */
export const chineseWords: Word[] = words

/** 中文输入关卡列表 */
export const chineseLevels: Level[] = levels

/** 取中文关卡对应的 Word 列表 */
export function getLevelChinese(level: Level): Word[] {
  return level.wordIds
    .map((id) => chineseWords.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
}

/** 取单条中文练习的元数据（用于练习页说明展示） */
export function getChineseMeta(id: string): ChineseMeta | undefined {
  return META[id]
}
