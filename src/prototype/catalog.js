import { componentUsage } from '../data/component-details.js';
import { componentNavSections } from '../data/componentNav.js';
import { inventory } from '../data/inventory.js';

const records = new Map(inventory.map((record) => [record.name, record]));
export const playgroundCatalog = componentNavSections.flatMap(({ items }) => items.flatMap(({ name, children, variants }) =>
  children ? children.map((child) => catalogEntry(child))
    : [catalogEntry(name), ...(variants || []).map((mode) => catalogEntry(name, mode))]));

function catalogEntry(page, mode) {
  const record = records.get(page);
  return { name: mode?.name || page, page, mode, record, usage: componentUsage(page, mode) || record.description };
}

export function catalogComponent(page, mode) {
  const previousNames = { Navigation: 'Primary Navigation', 'Upload File': 'File Upload', 'Icon Symbol': 'Instruction Icon Symbol' };
  const name = Object.hasOwn(previousNames, page) ? previousNames[page] : page;
  return playgroundCatalog.find((entry) => entry.page === name && entry.mode?.id === mode);
}

const intents = {
  'Primary Navigation': /\b(?:sidebar menu|navigation(?: rail| menu)?|main menu|group destinations)\b|主导航|导航栏/i,
  'Secondary Navigation': /二级导航|次级导航/i,
  'Primary Table': /\b(?:work queue|claim queue|(?:claims?|records?) (?:table|list)|table of (?:claims|records)|tabular records)\b|理赔(?:队列|表格|列表)/i,
  'Filter Bar & Dropdown Menu': /\b(?:filter(?:s|ing)? (?:by|records|claims|results)|payer filter(?:s|ing)?|narrow (?:the )?(?:list|results) by)\b|按.{1,12}筛选|筛选栏/i,
  Pagination: /\b(?:paginat\w*|(?:rows|records|results|items|claims) per page|per page|page size|split (?:the )?(?:results|records|list) into pages)\b|分页|每页/i,
  'Date Picker': /\b(?:pick|choose|select) (?:a |the )?(?:calendar (?:day|date)|date(?: range)?)\b|选择日期|日期范围/i,
  'Warning Banner': /\b(?:warn(?:ing)? (?:users )?(?:above|at the top)|show (?:an? )?(?:inline|dismissible) warning|keep (?:an? )?(?:actionable )?warning visible)\b|警告横幅/i,
  'Message Box': /\b(?:compose (?:a )?message|message composer)\b|消息输入框/i,
  'File Dropzone': /\bdrag (?:and drop |files?)|\bdrop files\b|拖拽上传/i,
  'File Upload': /\b(?:attach|upload) (?:an? |supporting )?(?:file|document|attachment)s?\b|上传(?:文件|附件)/i,
  'Log In': /\b(?:sign in|login|log in|enter credentials)\b|登录/i,
  'Line Graph': /\b(?:line chart|trend over time)\b|折线图/i,
  'Vertical Bar Chart': /\bcolumn chart\b|柱状图/i,
};

const weakNames = new Set(['button', 'card', 'chip', 'colors', 'icon', 'message', 'progress', 'response', 'selection', 'shadow', 'spacing', 'status']);
const stopWords = new Set('a an and are as at be build by can choose component create display do for from have in into is it make need of on or prototype record records screen select show so that the their them to use user users using want when where which while will with'.split(' '));
const normalize = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const words = (value) => new Set(normalize(value).split(' ').filter((word) => word.length > 2 && !stopWords.has(word))
  .map((word) => word.replace(/(?:ing|ed|s)$/, '')));
const usageWords = new Map(playgroundCatalog.map((entry) => [entry, words(entry.usage)]));
const wordFrequency = new Map();
for (const terms of usageWords.values()) {
  for (const term of terms) wordFrequency.set(term, (wordFrequency.get(term) || 0) + 1);
}

function usageMatch(clause) {
  const terms = [...words(clause)];
  const candidates = playgroundCatalog.filter(({ record }) => record.group !== 'Foundations').map((entry) => {
    const overlap = terms.filter((term) => usageWords.get(entry).has(term));
    const score = overlap.reduce((sum, term) => sum + 1 / Math.sqrt(wordFrequency.get(term)), 0);
    return { entry, count: overlap.length, score };
  }).filter(({ count }) => count >= 3 && count / terms.length >= 0.5)
    .sort((left, right) => right.score - left.score);
  const [top, runnerUp] = candidates;
  return top && (!runnerUp || top.score > runnerUp.score * 1.2) ? top.entry : undefined;
}

export function matchCatalog(brief) {
  const clauses = brief.replace(/[“"][^”"]*[”"]/g, '')
    .split(/[.;!?。；\n]|\band\s+(?=(?:let|allow|include|add|show|display|make|use|filter|pick|choose|attach|upload)\b)/i);
  const matches = new Map();
  for (const clause of clauses) {
    if (/^\s*(?:title|purpose|fields?|columns?|actions?|items?|metrics?|kpis?|字段|列)\s*[:：]/i.test(clause)) continue;
    const text = ' ' + normalize(clause) + ' ';
    const explicit = playgroundCatalog.filter((entry) => {
      const name = normalize(entry.name);
      if (!text.includes(' ' + name + ' ')) return false;
      return !weakNames.has(name) || /^(?:\s*(?:(?:please|build|create|add|include|use|show|a|an|the)\s+)*)$/i
        .test(text.slice(0, text.indexOf(' ' + name + ' ') + 1));
    });
    const contained = (entry) => explicit.some((other) => other !== entry && (
      (other.page === entry.page && other.mode && !entry.mode)
      || (' ' + normalize(other.name) + ' ').includes(' ' + normalize(entry.name) + ' ')));
    const named = explicit.filter((entry) => !contained(entry))
      .sort((left, right) => text.indexOf(' ' + normalize(left.name) + ' ') - text.indexOf(' ' + normalize(right.name) + ' '));
    const unnamed = named.reduce((rest, entry) => rest.replace(new RegExp(
      '(?<![\\p{L}\\p{N}])' + normalize(entry.name).split(' ').join('[^\\p{L}\\p{N}]+') + '(?![\\p{L}\\p{N}])', 'giu'), ' '), clause);
    const inferred = playgroundCatalog.filter((entry) => !entry.mode && Object.hasOwn(intents, entry.name)
      && intents[entry.name].test(unnamed));
    const usage = named.length || inferred.length ? undefined : usageMatch(clause);
    for (const entry of [...named, ...inferred, ...(usage ? [usage] : [])]) {
      const source = named.includes(entry) ? 'name' : inferred.includes(entry) ? 'intent' : 'usage';
      if (!matches.has(entry) || source === 'name') matches.set(entry, { entry, source });
    }
  }
  return [...matches.values()];
}

export function requestedPageSize(brief) {
  const value = Number(brief.match(/\b(\d{1,3})\s*(?:(?:rows?|records?|results?|items?|claims?)\s+)?per page\b|每页\s*(\d{1,3})|\bpage size\s*(?:of|[:=])?\s*(\d{1,3})\b/i)?.slice(1).find(Boolean));
  return Number.isInteger(value) && value > 0 ? value : undefined;
}
