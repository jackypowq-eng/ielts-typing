import { Level } from './levels'

/**
 * 听力拼写模块
 *
 * 每条 DictationItem 是一道独立的听写题：
 *  - sentence: 完整原句（用于播放和答案校验）
 *  - blank: 留空的目标词（用户需要填入的内容）
 *  - hint: 中文释义（听写页直接显示）
 *  - partOfSpeech: 词性标签（参考 UI 显示）
 *  - ipa: 音标（参考 UI 显示）
 *
 * 不复用 useWordPractice，因为听写是单词级而不是字符级。
 */

export interface DictationItem {
  id: string
  sentence: string
  blank: string
  hint: string
  partOfSpeech: string
  ipa?: string
}

export interface DictationLevelData {
  id: string
  index: number
  title: string
  items: DictationItem[]
  defaultUnlocked: boolean
}

const DICTATION_DATA: Record<string, DictationItem[]> = {
  // 60-62 听写基础
  D60: [
    {
      id: 'd60-1',
      sentence: 'He possessed no academic qualifications.',
      blank: 'academic',
      hint: '他没有学历。（学术的）',
      partOfSpeech: '形容词',
      ipa: '/ˌækəˈdemɪk/',
    },
    {
      id: 'd60-2',
      sentence: 'The museum contains several ancient artifacts from the Bronze Age.',
      blank: 'ancient',
      hint: '博物馆藏有青铜时代的古物。',
      partOfSpeech: '形容词',
      ipa: '/ˈeɪnʃənt/',
    },
    {
      id: 'd60-3',
      sentence: 'Many species are threatened with extinction due to habitat loss.',
      blank: 'extinction',
      hint: '许多物种因栖息地丧失面临灭绝威胁。',
      partOfSpeech: '名词',
      ipa: '/ɪkˈstɪŋkʃn/',
    },
    {
      id: 'd60-4',
      sentence: 'The research has significant implications for future medical treatments.',
      blank: 'significant',
      hint: '这项研究对未来医疗有重大意义。',
      partOfSpeech: '形容词',
      ipa: '/sɪɡˈnɪfɪkənt/',
    },
    {
      id: 'd60-5',
      sentence: 'Students are required to submit their assignments by Friday.',
      blank: 'required',
      hint: '学生须在周五前提交作业。',
      partOfSpeech: '形容词',
      ipa: '/rɪˈkwaɪəd/',
    },
    {
      id: 'd60-6',
      sentence: 'The lecture will focus on climate change and its consequences.',
      blank: 'lecture',
      hint: '讲座将重点讨论气候变化及其后果。',
      partOfSpeech: '名词',
      ipa: '/ˈlektʃə(r)/',
    },
    {
      id: 'd60-7',
      sentence: 'Visitors must register at reception before entering the laboratory.',
      blank: 'register',
      hint: '访客进入实验室前必须在前台登记。',
      partOfSpeech: '动词',
      ipa: '/ˈredʒɪstə(r)/',
    },
    {
      id: 'd60-8',
      sentence: 'The library provides access to a wide range of digital resources.',
      blank: 'resources',
      hint: '图书馆提供大量数字资源。',
      partOfSpeech: '名词',
      ipa: '/rɪˈsɔːsɪz/',
    },
    {
      id: 'd60-9',
      sentence: 'The course includes practical training and weekly tutorials.',
      blank: 'tutorials',
      hint: '课程包括实践训练和每周辅导课。',
      partOfSpeech: '名词',
      ipa: '/tjuːˈtɔːriəlz/',
    },
    {
      id: 'd60-10',
      sentence: 'Please check the schedule before booking your appointment.',
      blank: 'schedule',
      hint: '预约前请查看时间表。',
      partOfSpeech: '名词',
      ipa: '/ˈʃedjuːl/',
    },
  ],
  D61: [
    {
      id: 'd61-1',
      sentence: 'The company announced a major investment in renewable energy.',
      blank: 'renewable',
      hint: '公司宣布在可再生能源领域进行重大投资。',
      partOfSpeech: '形容词',
      ipa: '/rɪˈnjuːəbl/',
    },
    {
      id: 'd61-2',
      sentence: 'Regular exercise contributes to better physical and mental health.',
      blank: 'contributes',
      hint: '规律运动有助于身心健康。',
      partOfSpeech: '动词',
      ipa: '/kənˈtrɪbjuːts/',
    },
    {
      id: 'd61-3',
      sentence: 'The government has implemented strict regulations on industrial emissions.',
      blank: 'implemented',
      hint: '政府已对工业排放实施严格监管。',
      partOfSpeech: '动词',
      ipa: '/ˈɪmplɪmentɪd/',
    },
    {
      id: 'd61-4',
      sentence: 'Urban development should prioritize the preservation of green spaces.',
      blank: 'preservation',
      hint: '城市发展应优先保护绿地。',
      partOfSpeech: '名词',
      ipa: '/ˌprezəˈveɪʃn/',
    },
    {
      id: 'd61-5',
      sentence: 'Many employees suffer from chronic stress caused by heavy workloads.',
      blank: 'chronic',
      hint: '许多员工因繁重工作承受长期压力。',
      partOfSpeech: '形容词',
      ipa: '/ˈkrɒnɪk/',
    },
    {
      id: 'd61-6',
      sentence: 'The speaker emphasized the importance of regular attendance.',
      blank: 'attendance',
      hint: '演讲者强调了定期出勤的重要性。',
      partOfSpeech: '名词',
      ipa: '/əˈtendəns/',
    },
    {
      id: 'd61-7',
      sentence: 'The experiment requires careful observation over several weeks.',
      blank: 'observation',
      hint: '该实验需要持续数周的仔细观察。',
      partOfSpeech: '名词',
      ipa: '/ˌɒbzəˈveɪʃn/',
    },
    {
      id: 'd61-8',
      sentence: 'The hotel offers complimentary breakfast for all guests.',
      blank: 'complimentary',
      hint: '酒店为所有客人提供免费早餐。',
      partOfSpeech: '形容词',
      ipa: '/ˌkɒmplɪˈmentəri/',
    },
    {
      id: 'd61-9',
      sentence: 'Participants need to complete a questionnaire after the workshop.',
      blank: 'questionnaire',
      hint: '参与者需要在工作坊后填写问卷。',
      partOfSpeech: '名词',
      ipa: '/ˌkwestʃəˈneə(r)/',
    },
    {
      id: 'd61-10',
      sentence: 'The tutor recommended several articles for further reading.',
      blank: 'recommended',
      hint: '导师推荐了几篇文章供进一步阅读。',
      partOfSpeech: '动词',
      ipa: '/ˌrekəˈmendɪd/',
    },
  ],
  D62: [
    {
      id: 'd62-1',
      sentence: 'The findings challenge the prevailing theory in the field.',
      blank: 'prevailing',
      hint: '这些发现挑战了该领域的主流理论。',
      partOfSpeech: '形容词',
      ipa: '/prɪˈveɪlɪŋ/',
    },
    {
      id: 'd62-2',
      sentence: 'Effective communication is essential for successful teamwork.',
      blank: 'essential',
      hint: '有效沟通对团队协作至关重要。',
      partOfSpeech: '形容词',
      ipa: '/ɪˈsenʃl/',
    },
    {
      id: 'd62-3',
      sentence: 'The policy aims to promote equality and diversity in the workplace.',
      blank: 'equality',
      hint: '该政策旨在促进职场的平等与多元。',
      partOfSpeech: '名词',
      ipa: '/ɪˈkwɒləti/',
    },
    {
      id: 'd62-4',
      sentence: 'Consumers are increasingly concerned about data privacy.',
      blank: 'privacy',
      hint: '消费者越来越关注数据隐私。',
      partOfSpeech: '名词',
      ipa: '/ˈprɪvəsi/',
    },
    {
      id: 'd62-5',
      sentence: 'The new technique significantly improves production efficiency.',
      blank: 'efficiency',
      hint: '该新工艺显著提升了生产效率。',
      partOfSpeech: '名词',
      ipa: '/ɪˈfɪʃnsi/',
    },
    {
      id: 'd62-6',
      sentence: 'The school has a strict policy on student behavior.',
      blank: 'behavior',
      hint: '学校对学生行为有严格政策。',
      partOfSpeech: '名词',
      ipa: '/bɪˈheɪvjə(r)/',
    },
    {
      id: 'd62-7',
      sentence: 'The lecture covered the basic principles of economics.',
      blank: 'principles',
      hint: '讲座涵盖了经济学的基本原则。',
      partOfSpeech: '名词',
      ipa: '/ˈprɪnsəplz/',
    },
    {
      id: 'd62-8',
      sentence: 'The tourist information centre is closed on public holidays.',
      blank: 'tourist',
      hint: '游客信息中心在公共假日关闭。',
      partOfSpeech: '名词',
      ipa: '/ˈtʊərɪst/',
    },
    {
      id: 'd62-9',
      sentence: 'The company provides training for temporary staff.',
      blank: 'temporary',
      hint: '公司为临时员工提供培训。',
      partOfSpeech: '形容词',
      ipa: '/ˈtemprəri/',
    },
    {
      id: 'd62-10',
      sentence: 'The speaker described the advantages of renewable materials.',
      blank: 'advantages',
      hint: '演讲者描述了可再生材料的优势。',
      partOfSpeech: '名词',
      ipa: '/ədˈvɑːntɪdʒɪz/',
    },
  ],
  D63: [
    {
      id: 'd63-1',
      sentence: 'The conference venue is located opposite the central station.',
      blank: 'venue',
      hint: '会议场地位于中央车站对面。',
      partOfSpeech: '名词',
      ipa: '/ˈvenjuː/',
    },
    {
      id: 'd63-2',
      sentence: 'Students should bring identification when collecting their certificates.',
      blank: 'identification',
      hint: '学生领取证书时应携带身份证明。',
      partOfSpeech: '名词',
      ipa: '/aɪˌdentɪfɪˈkeɪʃn/',
    },
    {
      id: 'd63-3',
      sentence: 'The department has introduced a flexible timetable for part-time learners.',
      blank: 'flexible',
      hint: '该部门为兼职学习者引入了灵活课表。',
      partOfSpeech: '形容词',
      ipa: '/ˈfleksəbl/',
    },
    {
      id: 'd63-4',
      sentence: 'The survey revealed a strong preference for online booking.',
      blank: 'preference',
      hint: '调查显示人们强烈偏好在线预订。',
      partOfSpeech: '名词',
      ipa: '/ˈprefrəns/',
    },
    {
      id: 'd63-5',
      sentence: 'The technician will inspect the equipment on Tuesday morning.',
      blank: 'equipment',
      hint: '技术人员将在周二上午检查设备。',
      partOfSpeech: '名词',
      ipa: '/ɪˈkwɪpmənt/',
    },
    {
      id: 'd63-6',
      sentence: 'The entrance fee includes access to the temporary exhibition.',
      blank: 'exhibition',
      hint: '入场费包括参观临时展览。',
      partOfSpeech: '名词',
      ipa: '/ˌeksɪˈbɪʃn/',
    },
    {
      id: 'd63-7',
      sentence: 'The manager apologized for the delay in processing applications.',
      blank: 'applications',
      hint: '经理为处理申请的延误道歉。',
      partOfSpeech: '名词',
      ipa: '/ˌæplɪˈkeɪʃnz/',
    },
    {
      id: 'd63-8',
      sentence: 'The café is popular because of its convenient location.',
      blank: 'convenient',
      hint: '这家咖啡馆因位置便利而受欢迎。',
      partOfSpeech: '形容词',
      ipa: '/kənˈviːniənt/',
    },
    {
      id: 'd63-9',
      sentence: 'The guide explained the historical background of the castle.',
      blank: 'historical',
      hint: '导游讲解了城堡的历史背景。',
      partOfSpeech: '形容词',
      ipa: '/hɪˈstɒrɪkl/',
    },
    {
      id: 'd63-10',
      sentence: 'The university offers accommodation for international students.',
      blank: 'accommodation',
      hint: '大学为国际学生提供住宿。',
      partOfSpeech: '名词',
      ipa: '/əˌkɒməˈdeɪʃn/',
    },
  ],
  D64: [
    {
      id: 'd64-1',
      sentence: 'The project aims to reduce traffic congestion in the city centre.',
      blank: 'congestion',
      hint: '该项目旨在减少市中心交通拥堵。',
      partOfSpeech: '名词',
      ipa: '/kənˈdʒestʃən/',
    },
    {
      id: 'd64-2',
      sentence: 'The brochure contains detailed information about local attractions.',
      blank: 'brochure',
      hint: '小册子包含当地景点的详细信息。',
      partOfSpeech: '名词',
      ipa: '/ˈbrəʊʃə(r)/',
    },
    {
      id: 'd64-3',
      sentence: 'The clinic provides treatment for minor injuries and infections.',
      blank: 'treatment',
      hint: '诊所提供轻伤和感染治疗。',
      partOfSpeech: '名词',
      ipa: '/ˈtriːtmənt/',
    },
    {
      id: 'd64-4',
      sentence: 'The committee will evaluate the proposal next month.',
      blank: 'evaluate',
      hint: '委员会将在下个月评估该提案。',
      partOfSpeech: '动词',
      ipa: '/ɪˈvæljueɪt/',
    },
    {
      id: 'd64-5',
      sentence: 'The factory has reduced its annual energy consumption.',
      blank: 'consumption',
      hint: '工厂减少了年度能源消耗。',
      partOfSpeech: '名词',
      ipa: '/kənˈsʌmpʃn/',
    },
    {
      id: 'd64-6',
      sentence: 'The seminar will examine the impact of tourism on rural communities.',
      blank: 'communities',
      hint: '研讨会将探讨旅游对农村社区的影响。',
      partOfSpeech: '名词',
      ipa: '/kəˈmjuːnətiz/',
    },
    {
      id: 'd64-7',
      sentence: 'The restaurant is famous for its traditional cuisine.',
      blank: 'cuisine',
      hint: '这家餐厅以传统菜肴闻名。',
      partOfSpeech: '名词',
      ipa: '/kwɪˈziːn/',
    },
    {
      id: 'd64-8',
      sentence: 'The course provides an introduction to environmental management.',
      blank: 'environmental',
      hint: '该课程介绍环境管理。',
      partOfSpeech: '形容词',
      ipa: '/ɪnˌvaɪrənˈmentl/',
    },
    {
      id: 'd64-9',
      sentence: 'The company is looking for candidates with relevant experience.',
      blank: 'candidates',
      hint: '公司正在寻找有相关经验的候选人。',
      partOfSpeech: '名词',
      ipa: '/ˈkændɪdəts/',
    },
    {
      id: 'd64-10',
      sentence: 'The final assessment consists of a presentation and a written report.',
      blank: 'assessment',
      hint: '最终评估包括展示和书面报告。',
      partOfSpeech: '名词',
      ipa: '/əˈsesmənt/',
    },
  ],
  D65: [
    {
      id: 'd65-1',
      sentence: 'The research team collected samples from the coastal region.',
      blank: 'samples',
      hint: '研究团队从沿海地区采集样本。',
      partOfSpeech: '名词',
      ipa: '/ˈsɑːmplz/',
    },
    {
      id: 'd65-2',
      sentence: 'The museum displays a collection of rare musical instruments.',
      blank: 'instruments',
      hint: '博物馆展出一批稀有乐器。',
      partOfSpeech: '名词',
      ipa: '/ˈɪnstrəmənts/',
    },
    {
      id: 'd65-3',
      sentence: 'The lecturer discussed several strategies for improving memory.',
      blank: 'strategies',
      hint: '讲师讨论了几种提升记忆力的策略。',
      partOfSpeech: '名词',
      ipa: '/ˈstrætədʒiz/',
    },
    {
      id: 'd65-4',
      sentence: 'The building was designed to maximize natural ventilation.',
      blank: 'ventilation',
      hint: '这栋建筑旨在最大化自然通风。',
      partOfSpeech: '名词',
      ipa: '/ˌventɪˈleɪʃn/',
    },
    {
      id: 'd65-5',
      sentence: 'The charity relies on donations from local businesses.',
      blank: 'donations',
      hint: '该慈善机构依赖当地企业的捐赠。',
      partOfSpeech: '名词',
      ipa: '/dəʊˈneɪʃnz/',
    },
    {
      id: 'd65-6',
      sentence: 'The applicant must demonstrate strong communication skills.',
      blank: 'demonstrate',
      hint: '申请者必须展示良好的沟通能力。',
      partOfSpeech: '动词',
      ipa: '/ˈdemənstreɪt/',
    },
    {
      id: 'd65-7',
      sentence: 'The professor suggested an alternative method for data analysis.',
      blank: 'alternative',
      hint: '教授建议了一种数据分析的替代方法。',
      partOfSpeech: '形容词',
      ipa: '/ɔːlˈtɜːnətɪv/',
    },
    {
      id: 'd65-8',
      sentence: 'The village depends heavily on agricultural production.',
      blank: 'agricultural',
      hint: '该村庄高度依赖农业生产。',
      partOfSpeech: '形容词',
      ipa: '/ˌæɡrɪˈkʌltʃərəl/',
    },
    {
      id: 'd65-9',
      sentence: 'The new policy will affect public transportation services.',
      blank: 'transportation',
      hint: '新政策将影响公共交通服务。',
      partOfSpeech: '名词',
      ipa: '/ˌtrænspɔːˈteɪʃn/',
    },
    {
      id: 'd65-10',
      sentence: 'The interview will be conducted by two senior researchers.',
      blank: 'conducted',
      hint: '面试将由两位高级研究员进行。',
      partOfSpeech: '动词',
      ipa: '/kənˈdʌktɪd/',
    },
  ],
  D66: [
    {
      id: 'd66-1',
      sentence: 'The exhibition attracted visitors from across the region.',
      blank: 'attracted',
      hint: '展览吸引了来自整个地区的参观者。',
      partOfSpeech: '动词',
      ipa: '/əˈtræktɪd/',
    },
    {
      id: 'd66-2',
      sentence: 'The instructions should be followed precisely during the experiment.',
      blank: 'precisely',
      hint: '实验期间应精确遵循说明。',
      partOfSpeech: '副词',
      ipa: '/prɪˈsaɪsli/',
    },
    {
      id: 'd66-3',
      sentence: 'The company has expanded its operations into overseas markets.',
      blank: 'operations',
      hint: '公司已将业务扩展到海外市场。',
      partOfSpeech: '名词',
      ipa: '/ˌɒpəˈreɪʃnz/',
    },
    {
      id: 'd66-4',
      sentence: 'The report highlights the relationship between diet and disease.',
      blank: 'relationship',
      hint: '报告强调了饮食与疾病之间的关系。',
      partOfSpeech: '名词',
      ipa: '/rɪˈleɪʃnʃɪp/',
    },
    {
      id: 'd66-5',
      sentence: 'The architect used sustainable materials in the new design.',
      blank: 'sustainable',
      hint: '建筑师在新设计中使用了可持续材料。',
      partOfSpeech: '形容词',
      ipa: '/səˈsteɪnəbl/',
    },
    {
      id: 'd66-6',
      sentence: 'The students measured the temperature at regular intervals.',
      blank: 'temperature',
      hint: '学生们按固定间隔测量温度。',
      partOfSpeech: '名词',
      ipa: '/ˈtemprətʃə(r)/',
    },
    {
      id: 'd66-7',
      sentence: 'The agency provides financial assistance to small businesses.',
      blank: 'assistance',
      hint: '该机构向小企业提供财务援助。',
      partOfSpeech: '名词',
      ipa: '/əˈsɪstəns/',
    },
    {
      id: 'd66-8',
      sentence: 'The workshop encourages collaboration between different departments.',
      blank: 'collaboration',
      hint: '工作坊鼓励不同部门之间的合作。',
      partOfSpeech: '名词',
      ipa: '/kəˌlæbəˈreɪʃn/',
    },
    {
      id: 'd66-9',
      sentence: 'The course is suitable for beginners and intermediate learners.',
      blank: 'intermediate',
      hint: '该课程适合初学者和中级学习者。',
      partOfSpeech: '形容词',
      ipa: '/ˌɪntəˈmiːdiət/',
    },
    {
      id: 'd66-10',
      sentence: 'The results indicate a gradual improvement in air quality.',
      blank: 'gradual',
      hint: '结果表明空气质量逐渐改善。',
      partOfSpeech: '形容词',
      ipa: '/ˈɡrædʒuəl/',
    },
  ],
  D67: [
    {
      id: 'd67-1',
      sentence: 'The insurance policy covers accidental damage to personal property.',
      blank: 'insurance',
      hint: '保险政策涵盖个人财产的意外损坏。',
      partOfSpeech: '名词',
      ipa: '/ɪnˈʃʊərəns/',
    },
    {
      id: 'd67-2',
      sentence: 'The professor asked students to justify their conclusions.',
      blank: 'justify',
      hint: '教授要求学生证明自己的结论合理。',
      partOfSpeech: '动词',
      ipa: '/ˈdʒʌstɪfaɪ/',
    },
    {
      id: 'd67-3',
      sentence: 'The medicine should be stored in a cool, dry location.',
      blank: 'medicine',
      hint: '药品应储存在阴凉干燥处。',
      partOfSpeech: '名词',
      ipa: '/ˈmedsn/',
    },
    {
      id: 'd67-4',
      sentence: 'The documentary explores the migration patterns of birds.',
      blank: 'migration',
      hint: '纪录片探索鸟类迁徙模式。',
      partOfSpeech: '名词',
      ipa: '/maɪˈɡreɪʃn/',
    },
    {
      id: 'd67-5',
      sentence: 'The airport shuttle operates every thirty minutes.',
      blank: 'shuttle',
      hint: '机场班车每三十分钟运行一次。',
      partOfSpeech: '名词',
      ipa: '/ˈʃʌtl/',
    },
    {
      id: 'd67-6',
      sentence: 'The local council approved the construction of a new theatre.',
      blank: 'construction',
      hint: '地方议会批准建设新剧院。',
      partOfSpeech: '名词',
      ipa: '/kənˈstrʌkʃn/',
    },
    {
      id: 'd67-7',
      sentence: 'The article presents convincing evidence for the hypothesis.',
      blank: 'evidence',
      hint: '文章为该假设提供了有说服力的证据。',
      partOfSpeech: '名词',
      ipa: '/ˈevɪdəns/',
    },
    {
      id: 'd67-8',
      sentence: 'The company must comply with international safety standards.',
      blank: 'comply',
      hint: '公司必须遵守国际安全标准。',
      partOfSpeech: '动词',
      ipa: '/kəmˈplaɪ/',
    },
    {
      id: 'd67-9',
      sentence: 'The instructor demonstrated the correct procedure step by step.',
      blank: 'procedure',
      hint: '教师一步步演示了正确流程。',
      partOfSpeech: '名词',
      ipa: '/prəˈsiːdʒə(r)/',
    },
    {
      id: 'd67-10',
      sentence: 'The city has invested heavily in renewable infrastructure.',
      blank: 'infrastructure',
      hint: '该城市大力投资可再生基础设施。',
      partOfSpeech: '名词',
      ipa: '/ˈɪnfrəstrʌktʃə(r)/',
    },
  ],
}

export const dictationLevels: DictationLevelData[] = Object.entries(DICTATION_DATA).map(
  ([id, items], i) => ({
    id,
    index: i + 60,
    title: `听力-${String(i + 1).padStart(2, '0')}`,
    items,
    defaultUnlocked: true,
  }),
)

/** 取单关所有题 */
export function getLevelDictation(level: DictationLevelData): DictationItem[] {
  return level.items
}

/**
 * 通过 id 在所有听写关中找下一关
 */
export function findNextDictation(
  currentId: string,
): DictationLevelData | null {
  const idx = dictationLevels.findIndex((l) => l.id === currentId)
  if (idx < 0 || idx >= dictationLevels.length - 1) return null
  return dictationLevels[idx + 1]
}

/** 通过 levelId 找关卡 */
export function findDictationById(id: string): DictationLevelData | undefined {
  return dictationLevels.find((l) => l.id === id)
}

/* ============== Web Speech API 工具 ==============
 * 实际实现已统一收敛到 `../utils/speech`，此处仅做再导出，
 * 保持 DictationPracticeView 的既有 import 路径不变。
 */
export {
  speakText as speak,
  stopSpeaking,
  startLoop,
  stopLoop,
  toggleLoop,
  isLooping,
  pickEnglishVoice,
} from '../utils/speech'
