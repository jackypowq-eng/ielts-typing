import { Word } from './words'
import { Level } from './levels'

/**
 * 写作成文模块
 *
 * 把整段范文作为一个"长词"塞进 Word.word 字段，复用打字引擎。
 *  - `partOfSpeech`：Task 标签 + 字数
 *  - `translation`：中文译文 / 思路说明
 *  - `etymology`：题图（prompt）+ 段落要点
 */

export interface EssayMeta {
  /** 完整英文范文 */
  text: string
  /** 中文参考译文 */
  translation: string
  /** 题目（prompt） */
  prompt: string
  /** 段落结构提示 */
  outline: string
  /** Task 类型 */
  task: 'Task1' | 'Task2'
  /** 字数 */
  words: number
}

const ESSAY_DATA: Record<string, EssayMeta> = {
  E56: {
    task: 'Task1',
    words: 168,
    prompt: 'The line graph compares the number of visitors to three types of tourist attractions in a European city between 2000 and 2020.',
    outline: '开头概述：博物馆最受欢迎，城堡下滑，主题公园大幅上升。\n主体段1：详述博物馆和城堡趋势对比。\n主体段2：详述主题公园增长。\n结尾：总结整体变化。',
    translation:
      '该折线图比较了 2000 至 2020 年间欧洲某城市三类旅游景点的访客数量。\n总体而言，博物馆在整个时期内一直是最受欢迎的景点，而城堡游的访客量则稳步下降。主题公园的访客量增长最为显著。',
    text:
      'The line graph compares the number of visitors to three types of tourist attractions in a European city between 2000 and 2020.\nOverall, museums remained the most popular attraction throughout the period, whereas visits to historic castles declined steadily. Theme parks showed by far the most dramatic growth.\nIn 2000, museums attracted approximately 7 million visitors, a figure that gradually rose to around 9 million by 2020. Castles began the period with about 5 million visitors, but this number fell consistently over the following two decades, reaching just under 2 million by the end of the period.\nThe most striking trend, however, is the rapid increase in theme park attendance. Starting from a modest 2 million in 2000, the figure tripled to roughly 6 million in 2020, narrowing the gap with the long-dominant museums.\nIn summary, while museums retained their leading position, the data highlights a clear shift in tourist preferences toward entertainment-based attractions over the twenty-year span.',
  },
  E57: {
    task: 'Task1',
    words: 178,
    prompt: 'The diagram below shows the process of producing chocolate, from cocoa beans to a finished bar.',
    outline: '开头：总述流程涉及种植、发酵、干燥、烘焙、研磨、调温。\n主体：按顺序描述 6 个步骤。\n结尾：总结。',
    translation:
      '该图展示了从可可豆到成品巧克力的生产流程。\n整个过程始于热带种植园的可可豆收获，经过发酵、干燥、烘焙、研磨后形成可可液，再加入其他成分并调温，最后冷却定型。',
    text:
      'The flowchart illustrates the process by which chocolate is produced, from harvesting cocoa beans to the final packaged product.\nThe process begins in tropical plantations, where ripe cocoa pods are cut open and the beans are extracted by hand. These beans are then placed in shallow boxes and left to ferment for several days, during which they develop their characteristic flavor.\nOnce fermentation is complete, the beans are spread out under the sun to dry. They are subsequently transported to factories, where they are roasted at high temperatures to bring out the rich aroma. After roasting, the beans are crushed and ground into a thick paste known as chocolate liquor.\nThis liquor is then mixed with sugar, milk and additional cocoa butter before being refined and conched to achieve a smooth texture. Finally, the mixture undergoes a tempering process and is poured into molds. After cooling and solidifying, the chocolate bars are wrapped and packed for distribution.\nOverall, the process consists of ten main stages and requires careful control of temperature and timing at each step.',
  },
  E58: {
    task: 'Task2',
    words: 286,
    prompt: 'Some people think that the best way to reduce crime is to give longer prison sentences. To what extent do you agree or disagree?',
    outline: '开头：表态-部分同意，重刑有震慑但治本靠教育与就业。\n主体段1：长刑期的作用及局限。\n主体段2：教育、职业培训、社区支持的治本作用。\n结尾：总结立场。',
    translation:
      '有人认为减少犯罪的最好方法是延长刑期。你在多大程度上同意或不同意？\n我部分同意这一观点。严厉的刑罚确实具有一定的震慑作用，但要从根本上降低犯罪率，必须关注教育、职业培训和社区支持。',
    text:
      'It is often argued that longer prison sentences are the most effective solution to reducing crime. While I accept that harsher punishments can act as a deterrent, I disagree with the idea that they represent the best approach overall.\nAdmittedly, severe sentences send a clear signal to potential offenders and may discourage some from committing serious crimes. However, lengthy imprisonment does little to address the underlying causes of criminal behavior, such as poverty, lack of education, and limited employment opportunities. In many cases, long-term inmates struggle to reintegrate into society after release, and some even re-offend.\nA more sustainable strategy, in my view, is to invest in education and vocational training, both inside and outside prisons. By equipping individuals with practical skills and qualifications, governments can significantly lower the risk of recidivism. Equally important are community-based programs that support at-risk youth and provide alternatives to a life of crime.\nIn conclusion, although longer sentences may play a role in certain cases, I believe that a balanced approach combining education, rehabilitation, and targeted social support offers a far more effective long-term solution to reducing crime.',
  },
  E59: {
    task: 'Task2',
    words: 275,
    prompt: 'With the increasing use of digital technology, traditional printed books and newspapers are becoming less popular. Do the advantages of digital media outweigh its disadvantages?',
    outline: '开头：表态-利大于弊。\n主体段1：优势（便捷、环保、互动）。\n主体段2：劣势（健康、隐私、深度阅读缺失）。\n结尾：总结。',
    translation:
      '随着数字技术的广泛应用，传统纸质书和报纸的受欢迎程度正在下降。数字媒体的优势是否大于其劣势？\n我认为是利大于弊。数字媒体在传播效率、环保和互动性方面具有显著优势，但其对健康和深度阅读的影响也不容忽视。',
    text:
      'The rapid spread of digital media has led many to predict the end of printed publications. While I recognize that this transition brings certain drawbacks, I believe its overall advantages clearly outweigh the disadvantages.\nOn the one hand, digital media offers unmatched convenience. A single device can store thousands of books and newspapers, making information accessible anytime and anywhere. It is also far more environmentally friendly, as it dramatically reduces the demand for paper, ink, and transportation. Moreover, digital platforms enable readers to interact with content through comments, hyperlinks, and multimedia, creating a richer learning experience.\nOn the other hand, there are legitimate concerns. Extended screen time can harm eyesight and disrupt sleep, and the over-reliance on digital sources may weaken people\u2019s ability to engage in deep, sustained reading. Privacy is another pressing issue, as personal data is often collected and monetized without users\u2019 full awareness.\nIn conclusion, despite these drawbacks, I consider digital media a net positive. With reasonable regulation and balanced usage habits, its benefits can be maximized while its risks are kept under control.',
  },
}

export const essayWords: Word[] = Object.entries(ESSAY_DATA).map(([id, meta]) => ({
  id,
  // 注意：用真实换行符保留段落
  word: meta.text,
  partOfSpeech: `${meta.task} · ${meta.words}词`,
  translation: meta.translation,
  etymology: meta.prompt,
  level: 'high',
}))

export function buildEssayLevels(): Level[] {
  return essayWords.map((w, i) => {
    const id = `E${String(i + 56).padStart(2, '0')}`
    const meta = ESSAY_DATA[w.id]
    return {
      id,
      index: i + 56,
      title: meta ? `${meta.task}·${shortTaskName(meta)}` : id,
      wordIds: [w.id],
      defaultUnlocked: true,
    }
  })
}

function shortTaskName(meta: EssayMeta): string {
  // 简化标题以适配卡片显示
  if (meta.task === 'Task1') {
    if (meta.prompt.includes('line graph')) return 'Task1·趋势描述范文'
    if (meta.prompt.includes('process') || meta.prompt.includes('flow')) return 'Task1·流程描述范文'
    return 'Task1·图表描述范文'
  }
  if (meta.prompt.includes('crime') || meta.prompt.includes('prison')) return 'Task2·观点类范文'
  if (meta.prompt.includes('digital') || meta.prompt.includes('technology')) return 'Task2·讨论类范文'
  return 'Task2·议论类范文'
}

export const essayLevels: Level[] = buildEssayLevels()

export function getLevelEssay(level: Level): Word[] {
  return level.wordIds
    .map((id) => essayWords.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
}

export function getEssayMeta(id: string): EssayMeta | undefined {
  return ESSAY_DATA[id]
}
