import { componentContract } from '../data/component-contracts.js';
import { patterns } from '../data/patterns.js';
import { publishedTemplates } from '../data/templates.js';
import { playgroundCatalog } from './catalog.js';

const catalogTypes = { Components: 'component', Graphs: 'component', Molecules: 'molecule', Atoms: 'atom', Foundations: 'foundation' };
const words = (value) => value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const normalized = (value) => words(value).join(' ');
const slug = (value) => words(value).join('-');
const aliases = {
  Typography: ['字体', '排版'], Colors: ['颜色', '色板'], Icon: ['图标'], Spacing: ['间距'],
  'Corner Radius': ['圆角'], Logo: ['标志', '品牌标识'], 'Profile Image': ['头像'],
  'Text Button': ['文字按钮'], 'Icon Only Button': ['图标按钮'], Checkbox: ['复选框'],
  'Form Display Text': ['表单展示文本', '只读字段'], 'Message Box': ['消息输入框'],
  'Form Input': ['表单输入'], 'Form List': ['表单列表'], 'Primary Table': ['数据表格'],
  'Warning Popup': ['警告弹窗', '确认弹窗'], 'Loading Popup': ['加载弹窗'], 'Input Popup': ['输入弹窗'],
  'Date Picker': ['日期选择器'], 'File Upload': ['上传文件', '附件'], 'File Dropzone': ['拖拽上传'],
};

export const designIndex = [
  ...publishedTemplates.map(({ id, name, category, description }) => ({ type: 'template', id, name, group: category, description })),
  ...patterns.map(({ id, name, group, use }) => ({ type: 'pattern', id, name, group, description: use })),
  ...playgroundCatalog.map(({ name, page, mode, record, usage }) => ({
    type: catalogTypes[record.group], id: [slug(page), mode?.id].filter(Boolean).join('/'),
    name, group: record.group, page, mode: mode?.id, description: usage, aliases: aliases[name] ?? [],
    ...componentContract(page, mode?.name),
  })),
];

const recipes = designIndex.filter(({ type }) => type === 'template' || type === 'pattern');
const elements = designIndex.filter(({ page }) => page);
const searchTerms = new Map(elements.map((item) => [item, new Set(words([item.name, item.group, item.description, item.required, item.optional].join(' ')))]));
const common = new Set('a an and as are can create for from have i in is it of on or the to use with you'.split(' '));

export function namedRecipe(message) {
  const opening = message.trim().split(/[\r\n]/, 1)[0];
  const target = normalized(opening).replace(/^(?:please )?(?:(?:build|create|generate|show|open|use|make|start with|start from) )?(?:(?:a prototype of|a prototype from|the template|the pattern|template|pattern) )?(?:the |a |an )?/, '');
  // An explicitly requested pattern remains addressable even if a template also uses that name.
  const type = /\bpattern\s*[:：]/i.test(opening) ? 'pattern' : /\btemplate\s*[:：]/i.test(opening) ? 'template' : null;
  return recipes.find((item) => (!type || item.type === type)
    && (target === normalized(item.name) || target === normalized(item.name) + ' ' + item.type));
}

export function playgroundIndexContext(message) {
  const prompt = normalized(message);
  const terms = [...new Set(words(message).filter((term) => term.length > 2 && !common.has(term)))];
  const ranked = elements.map((item) => ({ item, score:
    ((' ' + prompt + ' ').includes(' ' + normalized(item.name) + ' ') || item.aliases.some((alias) => message.includes(alias)) ? 10 : 0)
    + terms.filter((term) => searchTerms.get(item).has(term)).length,
  })).filter(({ score }) => score).sort((a, b) => b.score - a.score).slice(0, 16);

  return {
    templates: recipes.filter(({ type }) => type === 'template').map(({ id, name, group, description }) => ({ id, name, group, description })),
    patterns: recipes.filter(({ type }) => type === 'pattern').map(({ id, name, group, description }) => ({ id, name, group, description })),
    catalog: Object.fromEntries(Object.keys(catalogTypes).map((group) => [group, elements.filter((item) => item.group === group).map(({ id, name }) => ({ id, name }))])),
    relevantDefinitions: ranked.map(({ item: { id, name, type, description, required, optional } }) => ({ id, name, type, description, required, optional })),
  };
}
