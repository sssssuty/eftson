import { formatDescription } from './copy-review.js';
import { makeSpec, validateSpec } from './spec.js';

export class UnsupportedPrototypeEdit extends Error {}

export function parseLocalEdit(brief, current) {
  const query = brief.trim().toLowerCase();
  const next = structuredClone(current);
  const find = (type) => next.nodes.find((node) => node.type === type);
  const missing = (name) => { throw new Error('Add a ' + name + ' to this prototype first.'); };

  const title = brief.trim().match(/^(?:rename|change|set)(?: the)?(?: page)? title to (.+)$/i);
  if (title) {
    find('heading').props.title = title[1].trim().replace(/^["“]|["”]$/g, '');
    return validateSpec(next);
  }
  const description = brief.trim().match(/^(?:change|set|replace)(?: the)?(?: page)? description (?:to|with) (.+)$/i);
  if (description) {
    find('heading').props.description = formatDescription(description[1].trim().replace(/^["“]|["”]$/g, ''));
    return validateSpec(next);
  }
  if (/^(?:start|create|open)(?: with)? (?:an? )?(?:underpaid claims|underpayments)(?: prototype)?[.!]?$/.test(query)) return makeSpec('underpayments');
  if (/^(?:start|create|open)(?: with)? (?:a )?clearinghouse(?: rejection)?(?: prototype)?[.!]?$/.test(query)) return makeSpec('clearinghouse');
  if (/^(?:start|create|open)(?: with)? (?:a )?denial insights(?: copilot)?(?: prototype)?[.!]?$/.test(query)) return makeSpec('denial-insights');

  const englishChart = query.match(/^(?:(?:change|switch|replace)(?: the)?(?: chart)? (?:to|with)|use) (?:a )?(bar|line) chart[.!]?$/)?.[1];
  const localizedChart = query.match(/^(?:把\s*)?(?:chart|图表)\s*(?:换|改)成\s*(柱状图|条形图|折线图|bar chart|line chart)[。！]?$/)?.[1];
  const chart = englishChart || ({ 柱状图: 'bar', 条形图: 'bar', 折线图: 'line', 'bar chart': 'bar', 'line chart': 'line' }[localizedChart]);
  if (chart) {
    const node = find('chart') || missing('chart');
    node.props.style = chart;
    return validateSpec(next);
  }
  if (/^(?:add (?:a |the )?cpt column(?: to the table)?|(?:(?:table|表格)\s*)?(?:增加|添加|加)(?:一[个列])?\s*cpt\s*(?:column|列))[.!。]?$/.test(query)) {
    const node = find('queue') || missing('claims queue');
    if (!node.props.columns.includes('cpt')) node.props.columns.splice(1, 0, 'cpt');
    return validateSpec(next);
  }
  const filters = query.match(/^move (?:the )?filters? (?:to|into) (?:a |the )?(side panel|toolbar)[.!]?$/)?.[1]
    || query.match(/^(?:把\s*)?(?:filters?|筛选器?)\s*(?:移到|移至)\s*(side panel|toolbar|侧边栏|侧面板|工具栏)[。]?(?:里)?$/)?.[1];
  if (filters) {
    const node = find('queue') || missing('claims queue');
    node.props.filters = ['toolbar', '工具栏'].includes(filters) ? 'toolbar' : 'panel';
    return validateSpec(next);
  }
  if (/^(?:use|enable|disable) compact density[.!]?$/.test(query)) {
    next.appearance.compact = !query.startsWith('disable');
    return validateSpec(next);
  }
  throw new UnsupportedPrototypeEdit('Try a title or description change, a line chart, a CPT column, or moving filters.');
}
