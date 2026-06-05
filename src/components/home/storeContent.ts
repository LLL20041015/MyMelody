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
    label: '地点',
    en: 'Places',
    hint: '去过、生活过、想去的坐标。',
    index: 'M01',
    color: '#8aaa72',
    softColor: '#dce7d1',
    textColor: '#151711',
    editorialTitle: 'Places I keep returning to',
    statement: 'Cities, routes, rooms, and coordinates that keep shaping how I notice the world.',
    visualLabel: 'Route memory',
    metric: '03 coordinates',
  },
  {
    key: 'timeline',
    label: 'Timeline',
    en: 'Chronology',
    hint: '按时间保存的经历切片。',
    index: 'M02',
    color: '#e6c95f',
    softColor: '#f2e7bc',
    textColor: '#18150c',
    editorialTitle: 'A chronology of becoming',
    statement: 'Fragments arranged by time: what happened, what changed, and what stayed unresolved.',
    visualLabel: 'Time slices',
    metric: '04 eras',
  },
  {
    key: 'ideas',
    label: '想法',
    en: 'Thoughts',
    hint: '日常的判断、犹豫和闪念。',
    index: 'M03',
    color: '#d96668',
    softColor: '#f1c9c8',
    textColor: '#170f10',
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
    color: '#86b7cf',
    softColor: '#d5e6ee',
    textColor: '#101619',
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

// Static, editable — swap in your real locations.
export const PLACES: Place[] = [
  { year: 'Now', place: 'London · Europe/London', note: '当前坐标，记录工作、学习和生活的日常切片。' },
  { year: 'Past', place: 'Shanghai · 上海', note: '很多判断和审美开始成形的地方。' },
  { year: 'Next', place: 'Open Route', note: '还没有完全确定，但已经在路上。' },
];

export const ABOUT = {
  heading: '你好，我是 Lulei。',
  body: '我把这里当作一个个人索引：有经历，有想法，也有一些正在整理中的自我介绍。',
  chips: ['Builder', 'Observer', 'Life Notes', 'Personal Archive'],
};
