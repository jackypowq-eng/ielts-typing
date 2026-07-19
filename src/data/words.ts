export interface Word {
  id: string
  word: string
  /** IPA 音标 */
  phonetic?: string
  /** 中文释义 */
  translation: string
  /** 词性，如 v. n. adj. */
  partOfSpeech: string
  /** 词根词缀提示 */
  etymology?: string
  level: 'high' | 'mid' | 'low'
}

/* ============= 完整数据词（前 30 词，保留音标 + 词根） ============= */
const RICH_WORDS: Word[] = [
  { id: 'w001', word: 'abandon', phonetic: "[ə'bændən]", translation: '离开；放弃', partOfSpeech: 'v.', etymology: 'a + band(乐队) + on → 乐队解散，放弃演出 → 放弃', level: 'high' },
  { id: 'w002', word: 'abbreviation', phonetic: "[əˌbriːvi'eɪʃn]", translation: '缩写；缩写词', partOfSpeech: 'n.', etymology: 'ab(加强) + brev(短) + iation(名词) → 缩短 → 缩写', level: 'high' },
  { id: 'w003', word: 'abnormal', phonetic: "[æbˈnɔːml]", translation: '反常的；不规则的', partOfSpeech: 'adj.', etymology: 'ab(偏离) + norm(常规) + al → 偏离常规的', level: 'high' },
  { id: 'w004', word: 'abolish', phonetic: "[əˈbɒlɪʃ]", translation: '废除，废止', partOfSpeech: 'v.', etymology: 'abol(消失) + ish(使) → 使消失 → 废除', level: 'mid' },
  { id: 'w005', word: 'aboriginal', phonetic: "[ˌæbəˈrɪdʒənl]", translation: '土著的；原始的', partOfSpeech: 'adj.', etymology: 'ab + origin(起源) + al → 从起源就有的 → 土著的', level: 'low' },
  { id: 'w006', word: 'abort', phonetic: "[əˈbɔːt]", translation: '中止；使失败', partOfSpeech: 'v.', etymology: 'ab(偏离) + ort(生长) → 偏离正常生长 → 流产 / 中止', level: 'mid' },
  { id: 'w007', word: 'abortion', phonetic: "[əˈbɔːʃn]", translation: '流产；中止', partOfSpeech: 'n.', etymology: 'abort + ion(名词后缀) → 中止 / 流产', level: 'mid' },
  { id: 'w008', word: 'abundant', phonetic: "[əˈbʌndənt]", translation: '丰富的；充裕的', partOfSpeech: 'adj.', etymology: 'ab + und(波浪) + ant → 多到溢出来 → 丰富的', level: 'high' },
  { id: 'w009', word: 'accelerate', phonetic: "[əkˈseləreɪt]", translation: '加速；促进', partOfSpeech: 'v.', etymology: 'ac(加强) + celer(快) + ate → 加快', level: 'high' },
  { id: 'w010', word: 'accommodate', phonetic: "[əˈkɒmədeɪt]", translation: '容纳；适应；迁就', partOfSpeech: 'v.', etymology: 'ac + commod(方便) + ate → 提供方便 → 容纳', level: 'high' },
  { id: 'w011', word: 'accompany', phonetic: "[əˈkʌmpəni]", translation: '陪伴；伴随', partOfSpeech: 'v.', etymology: 'ac + company(伙伴) → 与伙伴同行', level: 'high' },
  { id: 'w012', word: 'accomplish', phonetic: "[əˈkɒmplɪʃ]", translation: '完成；实现', partOfSpeech: 'v.', etymology: 'ac + compl(填满) + ish → 填满 → 完成', level: 'high' },
  { id: 'w013', word: 'accumulate', phonetic: "[əˈkjuːmjəleɪt]", translation: '积累；积聚', partOfSpeech: 'v.', etymology: 'ac + cumul(堆积) + ate → 不断堆积', level: 'mid' },
  { id: 'w014', word: 'accurate', phonetic: "['ækjərət]", translation: '精确的；准确的', partOfSpeech: 'adj.', etymology: 'ac + cur(关心) + ate → 仔细关心的 → 准确的', level: 'high' },
  { id: 'w015', word: 'acknowledge', phonetic: "[əkˈnɒlɪdʒ]", translation: '承认；答谢', partOfSpeech: 'v.', etymology: 'ac + know + ledge → 公开知道 → 承认', level: 'high' },
  { id: 'w016', word: 'acquire', phonetic: "[əˈkwaɪə(r)]", translation: '获得；习得', partOfSpeech: 'v.', etymology: 'ac + quire(寻求) → 求得 → 获得', level: 'high' },
  { id: 'w017', word: 'adapt', phonetic: "[əˈdæpt]", translation: '使适应；改编', partOfSpeech: 'v.', etymology: 'ad + apt(适合) → 使适合', level: 'high' },
  { id: 'w018', word: 'adequate', phonetic: "['ædɪkwət]", translation: '足够的；适当的', partOfSpeech: 'adj.', etymology: 'ad + equ(平等) + ate → 与要求平等的 → 足够的', level: 'high' },
  { id: 'w019', word: 'adjacent', phonetic: "[əˈdʒeɪsnt]", translation: '邻近的；毗连的', partOfSpeech: 'adj.', etymology: 'ad + jac(靠近) + ent → 紧靠的', level: 'mid' },
  { id: 'w020', word: 'adjust', phonetic: "[əˈdʒʌst]", translation: '调整；调节', partOfSpeech: 'v.', etymology: 'ad + just(公正) → 调到公正 → 调整', level: 'high' },
  { id: 'w021', word: 'adolescent', phonetic: "[ˌædəˈlesnt]", translation: '青少年；青春期的', partOfSpeech: 'n./adj.', etymology: 'ad + olesc(成长) + ent → 正在成长的', level: 'mid' },
  { id: 'w022', word: 'adopt', phonetic: "[əˈdɒpt]", translation: '采用；收养', partOfSpeech: 'v.', etymology: 'ad + opt(选择) → 选择 → 采纳', level: 'high' },
  { id: 'w023', word: 'advocate', phonetic: "['ædvəkeɪt]", translation: '提倡；鼓吹', partOfSpeech: 'v./n.', etymology: 'ad + voc(声音) + ate → 大声呼吁', level: 'high' },
  { id: 'w024', word: 'aesthetic', phonetic: "[iːsˈθetɪk]", translation: '美学的；审美的', partOfSpeech: 'adj.', etymology: '来自希腊 aestheta(感知) → 与审美有关的', level: 'mid' },
  { id: 'w025', word: 'affect', phonetic: "[əˈfekt]", translation: '影响', partOfSpeech: 'v.', etymology: 'af + fect(做) → 对…起作用', level: 'high' },
  { id: 'w026', word: 'aggregate', phonetic: "['æɡrɪɡət]", translation: '总计；集合', partOfSpeech: 'n./v.', etymology: 'ag + greg(群体) + ate → 组成群体', level: 'mid' },
  { id: 'w027', word: 'aggressive', phonetic: "[əˈɡresɪv]", translation: '侵略的；进取的', partOfSpeech: 'adj.', etymology: 'ag + gress(行走) + ive → 向前走的 → 进取的', level: 'high' },
  { id: 'w028', word: 'allocate', phonetic: "['æləkeɪt]", translation: '分配；配给', partOfSpeech: 'v.', etymology: 'al + loc(地方) + ate → 把东西放到合适的地方', level: 'high' },
  { id: 'w029', word: 'alphabet', phonetic: "['ælfəbet]", translation: '字母表', partOfSpeech: 'n.', etymology: 'alpha + bet(希腊前两个字母) → 字母表', level: 'low' },
  { id: 'w030', word: 'analyse', phonetic: "['ænəlaɪz]", translation: '分析；解析', partOfSpeech: 'v.', etymology: 'ana(分解) + lyse(松) → 拆开 → 分析', level: 'high' },
]

/* ============= 精简数据词（仅 word + 词性 + 翻译） ============= */
/* 紧凑元组格式：[word, partOfSpeech, translation] */
type Raw = [string, string, string]

const RAW_WORDS: Raw[] = [
  // Day1 a 词 (10)
  ['ability', 'n.', '能力；才能'],
  ['abundant', 'adj.', '丰富的；充裕的'],
  ['academic', 'adj.', '学术的；学院的'],
  ['accelerate', 'v.', '加速；促进'],
  ['accommodate', 'v.', '容纳；适应'],
  ['accompany', 'v.', '陪伴；伴随'],
  ['accomplish', 'v.', '完成；实现'],
  ['accumulate', 'v.', '积累；积聚'],
  ['accurate', 'adj.', '精确的；准确的'],
  ['achieve', 'v.', '实现；完成'],

  // Day2 a 词 (10)
  ['acknowledge', 'v.', '承认；答谢'],
  ['acquire', 'v.', '获得；习得'],
  ['adapt', 'v.', '使适应；改编'],
  ['adequate', 'adj.', '足够的；适当的'],
  ['adjust', 'v.', '调整；调节'],
  ['administration', 'n.', '管理；行政'],
  ['adolescent', 'n.', '青少年'],
  ['adopt', 'v.', '采用；收养'],
  ['advocate', 'v.', '提倡；鼓吹'],
  ['aesthetic', 'adj.', '美学的；审美的'],

  // Day3 a/b 词 (10)
  ['affect', 'v.', '影响'],
  ['aggregate', 'v.', '总计；集合'],
  ['aggressive', 'adj.', '侵略的；进取的'],
  ['allocate', 'v.', '分配；配给'],
  ['allow', 'v.', '允许；准许'],
  ['alter', 'v.', '改变；修改'],
  ['alternative', 'n.', '可选择的事物'],
  ['amazing', 'adj.', '惊人的；了不起的'],
  ['analyse', 'v.', '分析；解析'],
  ['ancient', 'adj.', '古代的；古老的'],

  // Day4 a/b 词 (10)
  ['anniversary', 'n.', '周年纪念日'],
  ['annual', 'adj.', '每年的；年度的'],
  ['anticipate', 'v.', '预期；预料'],
  ['anxiety', 'n.', '焦虑；担忧'],
  ['apparent', 'adj.', '明显的；表面上的'],
  ['appeal', 'v./n.', '呼吁；上诉'],
  ['appreciate', 'v.', '欣赏；感激'],
  ['approach', 'n./v.', '方法；接近'],
  ['appropriate', 'adj.', '适当的'],
  ['approve', 'v.', '同意；批准'],

  // Day5 b 词 (10)
  ['arbitrary', 'adj.', '任意的；武断的'],
  ['assess', 'v.', '评估；评定'],
  ['assign', 'v.', '分配；指派'],
  ['assist', 'v.', '帮助；协助'],
  ['associate', 'v.', '联想；联系'],
  ['assume', 'v.', '假定；承担'],
  ['attribute', 'v.', '归因于'],
  ['available', 'adj.', '可获得的；有空的'],
  ['awareness', 'n.', '意识；认知'],
  ['barrier', 'n.', '障碍；屏障'],

  // Day6 b/c 词 (10)
  ['beneficial', 'adj.', '有益的；有利的'],
  ['bias', 'n.', '偏见；偏爱'],
  ['brief', 'adj.', '简短的；简洁的'],
  ['breakthrough', 'n.', '突破；重大进展'],
  ['candidate', 'n.', '候选人；申请者'],
  ['capacity', 'n.', '容量；能力'],
  ['career', 'n.', '职业；事业'],
  ['challenge', 'n.', '挑战'],
  ['characteristic', 'n.', '特征；特性'],
  ['chronic', 'adj.', '慢性的；长期的'],

  // Day7 c 词 (10)
  ['circulation', 'n.', '循环；流通'],
  ['circumstance', 'n.', '情况；环境'],
  ['collaborate', 'v.', '合作；协作'],
  ['commercial', 'adj.', '商业的；营利的'],
  ['commit', 'v.', '承诺；犯罪'],
  ['commodity', 'n.', '商品；日用品'],
  ['compensate', 'v.', '补偿；赔偿'],
  ['competent', 'adj.', '有能力的；能胜任的'],
  ['compile', 'v.', '编辑；编纂'],
  ['complement', 'v./n.', '补充；补足'],

  // Day8 c 词 (10)
  ['complex', 'adj.', '复杂的；合成的'],
  ['comply', 'v.', '遵从；依从'],
  ['component', 'n.', '成分；组件'],
  ['compound', 'n.', '化合物；混合物'],
  ['comprehensive', 'adj.', '综合的；广泛的'],
  ['compromise', 'n./v.', '妥协；折中'],
  ['conceive', 'v.', '构想；设想'],
  ['concentrate', 'v.', '集中；聚集'],
  ['conclude', 'v.', '结束；推断'],
  ['concrete', 'adj.', '具体的；实在的'],

  // Day9 c 词 (10)
  ['conduct', 'n./v.', '行为；实施'],
  ['confer', 'v.', '授予；协商'],
  ['conflict', 'n./v.', '冲突；争执'],
  ['confront', 'v.', '面对；对抗'],
  ['confusion', 'n.', '混乱；困惑'],
  ['consensus', 'n.', '共识；一致'],
  ['consent', 'n./v.', '同意；许可'],
  ['consequence', 'n.', '结果；后果'],
  ['conservation', 'n.', '保护；保存'],
  ['consistent', 'adj.', '一致的；始终如一的'],

  // Day10 c 词 (10)
  ['constitute', 'v.', '构成；组成'],
  ['contemporary', 'adj.', '当代的；同时代的'],
  ['contribute', 'v.', '贡献；捐献'],
  ['controversy', 'n.', '争议；争论'],
  ['convenience', 'n.', '便利；方便'],
  ['conventional', 'adj.', '传统的；惯例的'],
  ['convert', 'v.', '转换；改变'],
  ['convince', 'v.', '使相信；说服'],
  ['cooperate', 'v.', '合作；配合'],
  ['corporate', 'adj.', '公司的；团体的'],

  // Day11 c/d 词 (10)
  ['correlate', 'v.', '相关；关联'],
  ['correspond', 'v.', '对应；通信'],
  ['criteria', 'n.', '标准；条件'],
  ['crucial', 'adj.', '至关重要的；决定性的'],
  ['cultivate', 'v.', '培养；耕作'],
  ['curriculum', 'n.', '课程；总课程'],
  ['data', 'n.', '数据；资料'],
  ['debate', 'n./v.', '辩论；讨论'],
  ['decade', 'n.', '十年'],
  ['decline', 'v./n.', '下降；衰退'],

  // Day12 d 词 (10)
  ['dedicate', 'v.', '奉献；致力'],
  ['deduce', 'v.', '推断；演绎'],
  ['define', 'v.', '定义；限定'],
  ['deliberate', 'adj.', '蓄意的；深思熟虑的'],
  ['deliver', 'v.', '递送；发表'],
  ['demonstrate', 'v.', '证明；演示'],
  ['denote', 'v.', '表示；指示'],
  ['deny', 'v.', '否认；拒绝'],
  ['deploy', 'v.', '部署；调度'],
  ['derive', 'v.', '得自；源自'],

  // Day13 d/e 词 (10)
  ['despise', 'v.', '鄙视；轻视'],
  ['despite', 'prep.', '尽管；不管'],
  ['destination', 'n.', '目的地；终点'],
  ['detect', 'v.', '察觉；发觉'],
  ['determine', 'v.', '决定；确定'],
  ['diminish', 'v.', '减少；减小'],
  ['discard', 'v.', '丢弃；摒弃'],
  ['discipline', 'n.', '学科；纪律'],
  ['disclose', 'v.', '揭露；透露'],
  ['discourse', 'n.', '论述；话语'],

  // Day14 d 词 (10)
  ['discrimination', 'n.', '歧视；辨别'],
  ['displace', 'v.', '取代；置换'],
  ['dispose', 'v.', '处理；处置'],
  ['dispute', 'n./v.', '争论；争端'],
  ['disrupt', 'v.', '扰乱；破坏'],
  ['distinct', 'adj.', '明显的；不同的'],
  ['distort', 'v.', '扭曲；歪曲'],
  ['distribute', 'v.', '分配；分发'],
  ['diverse', 'adj.', '多种多样的'],
  ['document', 'n./v.', '文件；记录'],

  // Day15 d/e 词 (10)
  ['domestic', 'adj.', '国内的；家庭的'],
  ['dominate', 'v.', '支配；控制'],
  ['draft', 'n.', '草稿；汇票'],
  ['duration', 'n.', '持续时间'],
  ['economic', 'adj.', '经济的；经济学的'],
  ['eliminate', 'v.', '消除；淘汰'],
  ['emerge', 'v.', '出现；浮现'],
  ['emphasis', 'n.', '强调；重点'],
  ['empirical', 'adj.', '经验主义的'],
  ['enable', 'v.', '使能够；使可能'],

  // Day16 e 词 (10)
  ['enclose', 'v.', '围住；圈起'],
  ['encounter', 'v./n.', '遭遇；邂逅'],
  ['enforce', 'v.', '实施；强制'],
  ['enhance', 'v.', '提高；增强'],
  ['enormous', 'adj.', '巨大的；庞大的'],
  ['ensure', 'v.', '保证；担保'],
  ['enterprise', 'n.', '企业；事业'],
  ['entitle', 'v.', '给…权利；命名'],
  ['environment', 'n.', '环境；周围状况'],
  ['equivalent', 'adj.', '相等的；等价的'],

  // Day17 e 词 (10)
  ['essential', 'adj.', '必要的；基本的'],
  ['establish', 'v.', '建立；确立'],
  ['estimate', 'v./n.', '估计；估价'],
  ['evaluate', 'v.', '评估；评价'],
  ['eventually', 'adv.', '最后；终于'],
  ['evidence', 'n.', '证据；迹象'],
  ['evoke', 'v.', '唤起；引起'],
  ['exclude', 'v.', '排除；拒绝'],
  ['execute', 'v.', '执行；实施'],
  ['exhibit', 'v.', '展览；展示'],

  // Day18 e/f 词 (10)
  ['explicit', 'adj.', '明确的；清楚的'],
  ['exploit', 'v.', '开发；利用'],
  ['export', 'v./n.', '出口；输出'],
  ['expose', 'v.', '暴露；揭露'],
  ['external', 'adj.', '外部的；外面的'],
  ['facilitate', 'v.', '促进；使便利'],
  ['factor', 'n.', '因素；因子'],
  ['feature', 'n.', '特征；特色'],
  ['federal', 'adj.', '联邦的；联邦制的'],
  ['fee', 'n.', '费用；酬金'],

  // Day19 f/g 词 (10)
  ['female', 'adj./n.', '女性的；女性'],
  ['filter', 'n./v.', '过滤器；过滤'],
  ['finance', 'n./v.', '财政；财务'],
  ['flexible', 'adj.', '灵活的；柔韧的'],
  ['fluctuate', 'v.', '波动；起伏'],
  ['focus', 'n./v.', '焦点；集中'],
  ['forbid', 'v.', '禁止；不许'],
  ['forecast', 'n./v.', '预测；预报'],
  ['formulate', 'v.', '构想；规划'],
  ['foster', 'v.', '培养；鼓励'],

  // Day20 f/g 词 (10)
  ['foundation', 'n.', '基础；基金会'],
  ['fragile', 'adj.', '脆弱的；易碎的'],
  ['framework', 'n.', '框架；结构'],
  ['fundamental', 'adj.', '基本的；根本的'],
  ['gain', 'v./n.', '获得；增加'],
  ['generate', 'v.', '生成；产生'],
  ['genuine', 'adj.', '真正的；真实的'],
  ['global', 'adj.', '全球的；全面的'],
  ['govern', 'v.', '治理；支配'],
  ['gradual', 'adj.', '逐渐的；渐进的'],

  // Day21 g/h 词 (10)
  ['grant', 'v./n.', '授予；拨款'],
  ['guarantee', 'v./n.', '保证；担保'],
  ['harbor', 'n.', '港口；海港'],
  ['heighten', 'v.', '提高；增强'],
  ['hierarchy', 'n.', '等级制度；层级'],
  ['hostile', 'adj.', '敌对的；敌意的'],
  ['household', 'n.', '家庭；户'],
  ['ideology', 'n.', '意识形态'],
  ['ignore', 'v.', '忽视；不理睬'],
  ['impact', 'n./v.', '影响；撞击'],

  // Day22 i 词 (10)
  ['implement', 'v.', '实施；执行'],
  ['implication', 'n.', '含义；暗示'],
  ['impose', 'v.', '征(税)；强加'],
  ['inclusive', 'adj.', '包括的；包容的'],
  ['index', 'n.', '索引；指数'],
  ['indicate', 'v.', '表明；指示'],
  ['indigenous', 'adj.', '本土的；土著的'],
  ['induce', 'v.', '引诱；引起'],
  ['industrial', 'adj.', '工业的；产业的'],
  ['inevitable', 'adj.', '不可避免的'],

  // Day23 i 词 (10)
  ['influential', 'adj.', '有影响力的'],
  ['inhibit', 'v.', '抑制；约束'],
  ['initiate', 'v.', '开始；发起'],
  ['innovation', 'n.', '创新；革新'],
  ['insight', 'n.', '洞察力；洞悉'],
  ['inspect', 'v.', '检查；视察'],
  ['inspire', 'v.', '激发；鼓舞'],
  ['institute', 'n./v.', '学院；设立'],
  ['integrate', 'v.', '整合；使一体化'],
  ['integrity', 'n.', '正直；完整性'],

  // Day24 i 词 (10)
  ['intensity', 'n.', '强度；强烈'],
  ['interact', 'v.', '互动；相互作用'],
  ['intermediate', 'adj.', '中间的；中级的'],
  ['internal', 'adj.', '内部的；内在的'],
  ['interpret', 'v.', '解释；翻译'],
  ['intervene', 'v.', '干预；介入'],
  ['intimate', 'adj.', '亲密的；私人的'],
  ['invade', 'v.', '侵略；侵犯'],
  ['invest', 'v.', '投资；投入'],
  ['investigate', 'v.', '调查；研究'],

  // Day25 i/j/l 词 (10)
  ['invoke', 'v.', '援引；祈求'],
  ['involve', 'v.', '包含；牵涉'],
  ['isolate', 'v.', '隔离；孤立'],
  ['issue', 'n./v.', '问题；发行'],
  ['journal', 'n.', '期刊；杂志'],
  ['justify', 'v.', '证明合理；辩护'],
  ['label', 'n./v.', '标签；贴标签'],
  ['labor', 'n.', '劳动；劳工'],
  ['layer', 'n.', '层；层次'],
  ['lecture', 'n./v.', '演讲；讲课'],

  // Day26 l/m 词 (10)
  ['legal', 'adj.', '法律的；合法的'],
  ['legislation', 'n.', '立法；法规'],
  ['legitimate', 'adj.', '合法的；合理的'],
  ['liberal', 'adj.', '自由主义的'],
  ['license', 'n.', '执照；许可证'],
  ['likewise', 'adv.', '同样地；也'],
  ['link', 'v./n.', '连接；联系'],
  ['literacy', 'n.', '读写能力；识字'],
  ['literal', 'adj.', '字面的；逐字的'],
  ['locate', 'v.', '定位；找出'],

  // Day27 m/n 词 (10)
  ['maintain', 'v.', '维持；维修'],
  ['majority', 'n.', '多数；大半'],
  ['manipulate', 'v.', '操纵；操作'],
  ['margin', 'n.', '边缘；利润'],
  ['massive', 'adj.', '巨大的；大量的'],
  ['mature', 'adj.', '成熟的；到期的'],
  ['maximize', 'v.', '最大化'],
  ['mechanism', 'n.', '机制；机械装置'],
  ['media', 'n.', '媒体；媒介'],
  ['mediate', 'v.', '调解；斡旋'],

  // Day28 m/n/o 词 (10)
  ['migrate', 'v.', '迁移；迁徙'],
  ['minimal', 'adj.', '最小的；最低限度的'],
  ['minimize', 'v.', '最小化'],
  ['modify', 'v.', '修改；调整'],
  ['monitor', 'v./n.', '监测；监视器'],
  ['mutual', 'adj.', '相互的；共同的'],
  ['negotiate', 'v.', '谈判；协商'],
  ['network', 'n.', '网络；人脉'],
  ['neutral', 'adj.', '中立的；中性的'],
  ['nevertheless', 'adv.', '尽管如此；然而'],

  // Day29 o/p 词 (10)
  ['objective', 'n./adj.', '目标；客观的'],
  ['obligation', 'n.', '义务；责任'],
  ['obscure', 'adj.', '模糊的；晦涩的'],
  ['obtain', 'v.', '获得；得到'],
  ['occupy', 'v.', '占据；占用'],
  ['opponent', 'n.', '对手；反对者'],
  ['oppose', 'v.', '反对；抵抗'],
  ['option', 'n.', '选择；选项'],
  ['organic', 'adj.', '有机的；器官的'],
  ['orientation', 'n.', '方向；定位'],

  // Day30 p/r/s/t/v/w 词 (10)
  ['outcome', 'n.', '结果；成果'],
  ['outlet', 'n.', '出口；发洩'],
  ['overall', 'adj.', '全部的；总的'],
  ['overlap', 'v./n.', '重叠'],
  ['paradigm', 'n.', '范例；范式'],
  ['participate', 'v.', '参与；参加'],
  ['perception', 'n.', '感知；认识'],
  ['permanent', 'adj.', '永久的；持久的'],
  ['perspective', 'n.', '观点；视角'],
  ['phenomenon', 'n.', '现象；奇迹'],
]

/* ============= 合并 + 排序 ============= */

const SIMPLE_WORDS: Word[] = RAW_WORDS.map((r, i) => ({
  id: `w${(i + 31).toString().padStart(3, '0')}`,
  word: r[0],
  translation: r[2],
  partOfSpeech: r[1],
  level: 'mid',
}))

// 完整数据 + 精简数据，按 word 字母序合并
// 去重：同一个 word 保留第一次出现（rich 数据优先）
const MERGED: Word[] = []
const seen = new Set<string>()
for (const w of [...RICH_WORDS, ...SIMPLE_WORDS].sort((a, b) =>
  a.word.localeCompare(b.word),
)) {
  if (!seen.has(w.word)) {
    seen.add(w.word)
    MERGED.push(w)
  }
}

const ALL: Word[] = MERGED

/** 最终导出的雅思高频词列表（按字母序，约 300 词） */
export const ieltsWords: Word[] = ALL

/** 按 id 索引（用于快速查找） */
export const ieltsWordsById: Record<string, Word> = Object.fromEntries(
  ALL.map((w) => [w.id, w]),
)
