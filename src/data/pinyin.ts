import { Word } from './words'
import { Level } from './levels'

/**
 * 中文拼音打字模块
 *
 * 用户看「汉字」、打「无声调小写拼音」（音节之间不带空格，连续输入，如 `nihao`），
 * 复用字符级打字引擎 useWordPractice 与现有 a-z 虚拟键盘。
 *
 * 交互设计（见 PinyinPracticeView）：
 *  - 界面只展示汉字提示，不展示拼音答案；拼音在打字区被遮罩，只有打对的字母才显示。
 *  - 不做任何自动朗读（拼音模块无需中文语音）。
 *
 * 每条拼音项封装在 Word 类型里复用打字引擎：
 *  - `word`：需要打字的无声调拼音（小写、连续无空格；由 `pinyin` 去空格生成）
 *  - `phonetic`：带声调拼音（数据留存，UI 不展示）
 *  - `translation`：`汉字 · 释义`
 *  - `partOfSpeech`：难度分类标签（常用词 / 成语 / 短语 / 短句 / 文章）
 *
 * 说明：源数据 `pinyin` 字段仍以空格分隔音节以便阅读，生成 `word` 时会去除所有空格。
 * 文章素材取自网络真实的经典中文散文/名篇节选（已在关卡标题标注出处）。
 */

export interface PinyinMeta {
  /** 汉字（作为主要提示展示） */
  hanzi: string
  /** 带声调拼音（数据留存，UI 不展示） */
  toneMarked: string
  /** 中文/英文释义 */
  meaning: string
  /** 难度分类标签 */
  category: string
}

interface PinyinItemInput {
  /** 无声调拼音，音节以空格分隔（生成 word 时会去空格） */
  pinyin: string
  hanzi: string
  toneMarked: string
  meaning: string
}

interface PinyinGroup {
  /** 关卡标题 */
  title: string
  /** 难度分类 */
  category: string
  /** 复用 Word.level 字段的难度档 */
  tier: 'high' | 'mid' | 'low'
  items: PinyinItemInput[]
}

/**
 * 词语 → 短语 → 短句 → 文章 的进阶阶梯（由易到难）：
 *  Tier 1 常用词（含常用单字、复合词） → 成语 → 短语 → 短句 → 文章（网络真实名篇节选 5 篇）
 */
const GROUPS: PinyinGroup[] = [
  {
    title: '常用词 · 一',
    category: '常用词',
    tier: 'high',
    items: [
      // 常用单字（并入词语练习）
      { pinyin: 'wo', hanzi: '我', toneMarked: 'wǒ', meaning: 'I / me' },
      { pinyin: 'ni', hanzi: '你', toneMarked: 'nǐ', meaning: 'you' },
      { pinyin: 'hao', hanzi: '好', toneMarked: 'hǎo', meaning: 'good' },
      { pinyin: 'shi', hanzi: '是', toneMarked: 'shì', meaning: 'to be' },
      { pinyin: 'you', hanzi: '有', toneMarked: 'yǒu', meaning: 'to have' },
      { pinyin: 'ai', hanzi: '爱', toneMarked: 'ài', meaning: 'to love' },
      // 常用双字词
      { pinyin: 'zhong guo', hanzi: '中国', toneMarked: 'zhōng guó', meaning: 'China' },
      { pinyin: 'peng you', hanzi: '朋友', toneMarked: 'péng you', meaning: 'friend' },
      { pinyin: 'lao shi', hanzi: '老师', toneMarked: 'lǎo shī', meaning: 'teacher' },
      { pinyin: 'xue sheng', hanzi: '学生', toneMarked: 'xué sheng', meaning: 'student' },
      { pinyin: 'xie xie', hanzi: '谢谢', toneMarked: 'xiè xie', meaning: 'thanks' },
      { pinyin: 'zai jian', hanzi: '再见', toneMarked: 'zài jiàn', meaning: 'goodbye' },
    ],
  },
  {
    title: '常用词 · 二（复合词）',
    category: '常用词',
    tier: 'mid',
    items: [
      { pinyin: 'ma ma', hanzi: '妈妈', toneMarked: 'mā ma', meaning: 'mom' },
      { pinyin: 'xue xiao', hanzi: '学校', toneMarked: 'xué xiào', meaning: 'school' },
      { pinyin: 'yi yuan', hanzi: '医院', toneMarked: 'yī yuàn', meaning: 'hospital' },
      { pinyin: 'dian nao', hanzi: '电脑', toneMarked: 'diàn nǎo', meaning: 'computer' },
      { pinyin: 'tu shu guan', hanzi: '图书馆', toneMarked: 'tú shū guǎn', meaning: 'library' },
      { pinyin: 'ji suan ji', hanzi: '计算机', toneMarked: 'jì suàn jī', meaning: 'computer' },
      { pinyin: 'huo che zhan', hanzi: '火车站', toneMarked: 'huǒ chē zhàn', meaning: 'train station' },
      { pinyin: 'dian ying yuan', hanzi: '电影院', toneMarked: 'diàn yǐng yuàn', meaning: 'cinema' },
      { pinyin: 'chu zu che', hanzi: '出租车', toneMarked: 'chū zū chē', meaning: 'taxi' },
    ],
  },
  {
    title: '成语积累',
    category: '成语',
    tier: 'low',
    items: [
      { pinyin: 'ma ma hu hu', hanzi: '马马虎虎', toneMarked: 'mǎ ma hū hū', meaning: 'so-so / careless' },
      { pinyin: 'yi xin yi yi', hanzi: '一心一意', toneMarked: 'yì xīn yí yì', meaning: 'wholeheartedly' },
      { pinyin: 'ru xiang sui su', hanzi: '入乡随俗', toneMarked: 'rù xiāng suí sú', meaning: 'when in Rome' },
      { pinyin: 'ming fu qi shi', hanzi: '名副其实', toneMarked: 'míng fù qí shí', meaning: 'true to its name' },
      { pinyin: 'hua she tian zu', hanzi: '画蛇添足', toneMarked: 'huà shé tiān zú', meaning: 'to overdo it' },
      { pinyin: 'jing jing you tiao', hanzi: '井井有条', toneMarked: 'jǐng jǐng yǒu tiáo', meaning: 'in perfect order' },
    ],
  },
  {
    title: '常用短语',
    category: '短语',
    tier: 'mid',
    items: [
      { pinyin: 'xie xie ni', hanzi: '谢谢你', toneMarked: 'xiè xie nǐ', meaning: 'thank you' },
      { pinyin: 'mei guan xi', hanzi: '没关系', toneMarked: 'méi guān xi', meaning: 'never mind' },
      { pinyin: 'dui bu qi', hanzi: '对不起', toneMarked: 'duì bu qǐ', meaning: 'sorry' },
      { pinyin: 'bu ke qi', hanzi: '不客气', toneMarked: 'bù kè qi', meaning: "you're welcome" },
      { pinyin: 'hao jiu bu jian', hanzi: '好久不见', toneMarked: 'hǎo jiǔ bù jiàn', meaning: 'long time no see' },
      { pinyin: 'mei wen ti', hanzi: '没问题', toneMarked: 'méi wèn tí', meaning: 'no problem' },
    ],
  },
  {
    title: '日常短句',
    category: '短句',
    tier: 'low',
    items: [
      { pinyin: 'wo shi xue sheng', hanzi: '我是学生。', toneMarked: 'wǒ shì xué sheng', meaning: 'I am a student.' },
      { pinyin: 'jin tian tian qi hen hao', hanzi: '今天天气很好。', toneMarked: 'jīn tiān tiān qì hěn hǎo', meaning: 'The weather is nice today.' },
      { pinyin: 'ni jiao shen me ming zi', hanzi: '你叫什么名字？', toneMarked: 'nǐ jiào shén me míng zi', meaning: "What's your name?" },
      { pinyin: 'wo xi huan xue zhong wen', hanzi: '我喜欢学中文。', toneMarked: 'wǒ xǐ huan xué zhōng wén', meaning: 'I like learning Chinese.' },
      { pinyin: 'hen gao xing ren shi ni', hanzi: '很高兴认识你。', toneMarked: 'hěn gāo xìng rèn shi nǐ', meaning: 'Nice to meet you.' },
    ],
  },
  {
    // 真实文章素材：朱自清《春》开篇（网络公开经典散文）
    title: '文章 · 朱自清《春》',
    category: '文章',
    tier: 'mid',
    items: [
      { pinyin: 'pan wang zhe pan wang zhe dong feng lai le chun tian de jiao bu jin le', hanzi: '盼望着，盼望着，东风来了，春天的脚步近了。', toneMarked: 'pàn wàng zhe pàn wàng zhe dōng fēng lái le chūn tiān de jiǎo bù jìn le', meaning: 'Longing, longing — the east wind has come, and spring is drawing near.' },
      { pinyin: 'yi qie dou xiang gang shui xing de yang zi xin xin ran zhang kai le yan', hanzi: '一切都像刚睡醒的样子，欣欣然张开了眼。', toneMarked: 'yī qiè dōu xiàng gāng shuì xǐng de yàng zi xīn xīn rán zhāng kāi le yǎn', meaning: 'Everything looks freshly awakened, joyfully opening its eyes.' },
      { pinyin: 'shan lang run qi lai le shui zhang qi lai le tai yang de lian hong qi lai le', hanzi: '山朗润起来了，水涨起来了，太阳的脸红起来了。', toneMarked: 'shān lǎng rùn qǐ lái le shuǐ zhǎng qǐ lái le tài yáng de liǎn hóng qǐ lái le', meaning: 'The hills turn moist and bright, the water rises, and the sun turns rosy.' },
    ],
  },
  {
    // 真实文章素材：朱自清《匆匆》开篇（网络公开经典散文）
    title: '文章 · 朱自清《匆匆》',
    category: '文章',
    tier: 'mid',
    items: [
      { pinyin: 'yan zi qu le you zai lai de shi hou', hanzi: '燕子去了，有再来的时候；', toneMarked: 'yàn zi qù le yǒu zài lái de shí hou', meaning: 'Swallows may go, but they return again;' },
      { pinyin: 'yang liu ku le you zai qing de shi hou', hanzi: '杨柳枯了，有再青的时候；', toneMarked: 'yáng liǔ kū le yǒu zài qīng de shí hou', meaning: 'Willows may wither, but they turn green again;' },
      { pinyin: 'tao hua xie le you zai kai de shi hou', hanzi: '桃花谢了，有再开的时候。', toneMarked: 'táo huā xiè le yǒu zài kāi de shí hou', meaning: 'Peach blossoms may fall, but they bloom again.' },
      { pinyin: 'dan shi cong ming de ni gao su wo wo men de ri zi wei shen me yi qu bu fu fan ne', hanzi: '但是，聪明的，你告诉我，我们的日子为什么一去不复返呢？', toneMarked: 'dàn shì cōng míng de nǐ gào su wǒ wǒ men de rì zi wèi shén me yī qù bù fù fǎn ne', meaning: 'But tell me, wise one, why do our days never return?' },
    ],
  },
  {
    // 真实文章素材：老舍《济南的冬天》节选（网络公开经典散文）
    title: '文章 · 老舍《济南的冬天》',
    category: '文章',
    tier: 'low',
    items: [
      { pinyin: 'ji nan de dong tian shi mei you feng sheng de', hanzi: '济南的冬天是没有风声的。', toneMarked: 'jǐ nán de dōng tiān shì méi yǒu fēng shēng de', meaning: 'Winter in Jinan is without the sound of wind.' },
      { pinyin: 'zhe yi quan xiao shan zai dong tian te bie ke ai hao xiang shi ba ji nan fang zai yi ge xiao yao lan li', hanzi: '这一圈小山在冬天特别可爱，好像是把济南放在一个小摇篮里。', toneMarked: 'zhè yī quān xiǎo shān zài dōng tiān tè bié kě ài hǎo xiàng shì bǎ jǐ nán fàng zài yī gè xiǎo yáo lán lǐ', meaning: 'This ring of little hills is especially lovely in winter, as if cradling Jinan.' },
      { pinyin: 'zui miao de shi xia dian xiao xue', hanzi: '最妙的是下点小雪。', toneMarked: 'zuì miào de shì xià diǎn xiǎo xuě', meaning: 'The most wonderful thing is a little snowfall.' },
    ],
  },
  {
    // 真实文章素材：冰心《繁星》第一五九首（网络公开经典诗文）
    title: '文章 · 冰心《繁星》',
    category: '文章',
    tier: 'low',
    items: [
      { pinyin: 'mu qin a tian shang de feng yu lai le niao er duo dao ta de chao li', hanzi: '母亲呵，天上的风雨来了，鸟儿躲到它的巢里；', toneMarked: 'mǔ qīn a tiān shàng de fēng yǔ lái le niǎo er duǒ dào tā de cháo lǐ', meaning: 'Mother, when storms come from the sky, the birds hide in their nests;' },
      { pinyin: 'xin zhong de feng yu lai le wo zhi duo dao ni de huai li', hanzi: '心中的风雨来了，我只躲到你的怀里。', toneMarked: 'xīn zhōng de fēng yǔ lái le wǒ zhǐ duǒ dào nǐ de huái lǐ', meaning: 'When storms come in my heart, I hide only in your arms.' },
    ],
  },
  {
    // 真实文章素材：梁启超《少年中国说》节选（网络公开经典名篇）
    title: '文章 · 梁启超《少年中国说》',
    category: '文章',
    tier: 'low',
    items: [
      { pinyin: 'shao nian zhi ze guo zhi shao nian fu ze guo fu', hanzi: '少年智则国智，少年富则国富，', toneMarked: 'shào nián zhì zé guó zhì shào nián fù zé guó fù', meaning: 'If the youth are wise, the nation is wise; if the youth are rich, the nation is rich.' },
      { pinyin: 'shao nian qiang ze guo qiang shao nian du li ze guo du li', hanzi: '少年强则国强，少年独立则国独立，', toneMarked: 'shào nián qiáng zé guó qiáng shào nián dú lì zé guó dú lì', meaning: 'If the youth are strong, the nation is strong; if the youth are independent, the nation is independent.' },
      { pinyin: 'shao nian jin bu ze guo jin bu', hanzi: '少年进步则国进步。', toneMarked: 'shào nián jìn bù zé guó jìn bù', meaning: 'If the youth advance, the nation advances.' },
      { pinyin: 'shao nian xiong yu di qiu ze guo xiong yu di qiu', hanzi: '少年雄于地球，则国雄于地球。', toneMarked: 'shào nián xióng yú dì qiú zé guó xióng yú dì qiú', meaning: 'If the youth tower over the earth, so does the nation.' },
    ],
  },
]

/* ============= 由 GROUPS 生成 META / words / levels ============= */

const META: Record<string, PinyinMeta> = {}
const words: Word[] = []
const levels: Level[] = []

GROUPS.forEach((group, groupIdx) => {
  const levelIndex = groupIdx + 1
  const levelId = `PY${String(levelIndex).padStart(2, '0')}`
  const wordIds: string[] = []

  group.items.forEach((item, itemIdx) => {
    const id = `py${String(levelIndex).padStart(2, '0')}${String(itemIdx + 1).padStart(2, '0')}`
    META[id] = {
      hanzi: item.hanzi,
      toneMarked: item.toneMarked,
      meaning: item.meaning,
      category: group.category,
    }
    words.push({
      id,
      // 去掉所有空格：拼音连续输入，不带间隔
      word: item.pinyin.replace(/\s+/g, ''),
      phonetic: item.toneMarked,
      translation: `${item.hanzi} · ${item.meaning}`,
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

/** 拼音题库 */
export const pinyinWords: Word[] = words

/** 拼音关卡列表 */
export const pinyinLevels: Level[] = levels

/** 取拼音关卡对应的 Word 列表 */
export function getLevelPinyin(level: Level): Word[] {
  return level.wordIds
    .map((id) => pinyinWords.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
}

/** 取单条拼音的元数据（用于练习页汉字提示展示） */
export function getPinyinMeta(id: string): PinyinMeta | undefined {
  return META[id]
}
