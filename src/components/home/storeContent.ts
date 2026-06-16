export const HOME = {
  name: 'Lulei Liu',
  title: 'Personal Index',
  location: 'London',
  intro:
    'A quiet place for locations, timeline fragments, ideas, and a small self-portrait in progress.',
  chineseIntro: '这里收纳地点、时间线、想法，以及一份慢慢成形的自我介绍。',
};

export type ModuleKey = 'place' | 'timeline' | 'ideas' | 'about';

export interface ModuleMeta {
  key: ModuleKey;
  label: string;
  en: string;
  hint: string;
  index: string;
  color: string;
  softColor: string;
  textColor: string;
  editorialTitle: string;
  statement: string;
  visualLabel: string;
  metric: string;
}

export const MODULES: ModuleMeta[] = [
  {
    key: 'place',
    label: '个人作品',
    en: 'Works',
    hint: '我在做什么？',
    index: 'M01',
    color: '#727f5d',
    softColor: '#e4e8dc',
    textColor: '#23241f',
    editorialTitle: 'Selected personal works',
    statement: 'Things I am building, designing, and shipping, collected here as they take shape.',
    visualLabel: 'Work in progress',
    metric: 'In progress',
  },
  {
    key: 'timeline',
    label: 'Timeline',
    en: 'Chronology',
    hint: '按时间保存的经历切片。',
    index: 'M02',
    color: '#978c72',
    softColor: '#e7e1d4',
    textColor: '#23241f',
    editorialTitle: 'A chronology of becoming',
    statement: 'Fragments arranged by time: what happened, what changed, and what stayed unresolved.',
    visualLabel: 'Time slices',
    metric: '04 eras',
  },
  {
    key: 'ideas',
    label: '书寓',
    en: 'Thoughts',
    hint: '日常的判断、犹豫和闪念。',
    index: 'M03',
    color: '#96726b',
    softColor: '#e8ddd9',
    textColor: '#23241f',
    editorialTitle: 'Unfinished thoughts in motion',
    statement: 'Small judgments, hesitations, and flashes collected before they harden into opinions.',
    visualLabel: 'Thinking field',
    metric: 'Open notes',
  },
  {
    key: 'about',
    label: '自我介绍',
    en: 'About',
    hint: '我是谁，正在成为谁。',
    index: 'M04',
    color: '#77827d',
    softColor: '#dde4df',
    textColor: '#23241f',
    editorialTitle: 'A self portrait under revision',
    statement: 'A concise profile of who I am, what I build, and the version of myself still forming.',
    visualLabel: 'Self index',
    metric: 'In progress',
  },
];

export interface Place {
  year: string;
  place: string;
  note: string;
}

// Static and editable. Swap in your real locations.
export const PLACES: Place[] = [
  { year: 'Now', place: 'London · Europe/London', note: '当前坐标，记录工作、学习和生活的日常切片。' },
  { year: 'Past', place: 'Shanghai · 上海', note: '很多判断和审美开始成形的地方。' },
  { year: 'Next', place: 'Open Route', note: '还没有完全确定，但已经在路上。' },
];

export const ABOUT_PROFILE = {
  name: 'Lulei Liu',
  nativeName: '刘璐磊',
  alias: 'TripleL',
  statement: '一个坚持自我提升、不断求索的人。',
  summary:
    '这页只是一个入口。顺着它往下，可以在「个人作品」看到我正在做的东西，在「时间线」看到我如何走到这里，在「书寓」看到那些还没定型的判断与想法。',
  identityRows: [
    { label: '中文名', value: '刘璐磊', note: '本名。' },
    { label: '英文名', value: 'Lulei Liu / Theo Liu', note: '用于作品集、申请、GitHub 与邮件签名。' },
    { label: '别名', value: 'TripleL', note: '个人网站与项目里常用的署名。' },
  ],
  facts: [
    {
      label: 'Who',
      value: 'Learner & observer',
      note: '比起急着给结论，我更习惯先观察、先学习，再动手把东西做出来。',
      prompts: ['先看清，再下判断', '持续学习当作默认状态', '把想法落到能跑的系统'],
    },
    {
      label: 'Major',
      value: 'Computer Science & Electrical Engineering',
      note: '计算机科学与电子工程（CSEE），在软件与硬件之间来回切换。',
      prompts: ['CSEE 交叉方向', '算法与系统', '软硬件结合'],
    },
    {
      label: 'School',
      value: 'University of Liverpool',
      note: '目前的学习与研究基地。',
      prompts: ['University of Liverpool', '本科在读', '研究方向成形中'],
    },
    {
      label: 'Now',
      value: 'Liverpool & Beijing',
      note: '在利物浦与北京两地之间，专注算法研究。',
      prompts: ['两地往返', '算法研究', '边学边做'],
    },
    {
      label: 'Focus',
      value: '竞技 · AI · 企业',
      note: '想把竞技里的较真、AI 的能力和企业的落地连起来，做出有社会价值的增量。',
      prompts: ['竞技的较真', 'AI 的能力', '企业里的落地', '社会价值与增量'],
    },
  ],
  evidence: [
    { label: 'Works', value: '个人作品', note: '展示正在做的项目，而不是只写能力标签。' },
    { label: 'Timeline', value: '经历切片', note: '用时间线解释背景、转折和选择。' },
    { label: 'Ideas', value: '书寓', note: '保留判断、犹豫和想法形成的过程。' },
  ],
};

export const ABOUT = {
  heading: `你好，我是 ${ABOUT_PROFILE.name}。`,
  body: ABOUT_PROFILE.statement,
  chips: ABOUT_PROFILE.facts.map((fact) => fact.value),
};
