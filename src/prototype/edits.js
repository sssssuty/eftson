import { formatDescription } from './copy-review.js';
import { makeSpec, validateSpec } from './spec.js';

export class UnsupportedPrototypeEdit extends Error {}

const popupFields = {
  title: 'title',
  heading: 'title',
  body: 'description',
  description: 'description',
  message: 'description',
  'cancel button': 'cancelLabel',
  'secondary button': 'cancelLabel',
  'confirm button': 'confirmLabel',
  'primary button': 'confirmLabel',
};
const popupCopyKeys = [...new Set(Object.values(popupFields))];
const popupEditPrefix = /^(?:(?:please|I (?:want|need|would like) you to|(?:can|could|would) you)\s+)*(?:rename|change|set|replace)\s+(?:the\s+)?(?:pop[ -]?up(?: window)?\s+)?/i;
const quotedPopupEdit = /^(?:["“]([^"”]+)["”]|(title|heading|body|description|message|(?:cancel|secondary|confirm|primary) button)(?: label)?)\s+(?:to|with)\s+["“]([^"”]+)["”]/i;
const popupEditSeparator = /^(?:\s*[,;.]?\s+and\s+|\s*[,;]\s*|[. \t]*\r?\n\s*)/i;

export function editPopupCopy(brief, current) {
  const popup = current?.nodes.find(({ type }) => type === 'popup');
  if (!popup) return null;
  const existing = { ...popup.props };
  if (existing.variant !== 'loading' && !existing.suppliedActionsOnly) {
    existing.cancelLabel ||= 'Cancel';
    existing.confirmLabel ||= 'Confirm';
  }
  const changes = {};
  let remaining = brief.trim();
  while (remaining) {
    const prefix = popupEditPrefix.exec(remaining);
    const command = prefix && remaining.slice(prefix[0].length);
    const quoted = command && quotedPopupEdit.exec(command);
    const plain = !quoted && command && /^(title|heading|body|description|message)\s+(?:to|with)\s+([^"“\r\n][^\r\n]*)$/i.exec(command);
    if (!quoted && !plain) {
      if (!Object.keys(changes).length) return null;
      throw new UnsupportedPrototypeEdit('Each popup edit needs a field name or its exact current text, followed by the new text.');
    }
    const [matched, old, name, replacement] = quoted || [plain[0], null, plain[1], plain[2]];
    const value = replacement.trim();
    if (!value) throw new UnsupportedPrototypeEdit('Enter replacement text for the popup field.');
    const previousMatches = old ? popupCopyKeys.filter((field) => existing[field] === old) : [];
    const matches = old && !previousMatches.length ? popupCopyKeys.filter((field) => existing[field] === value) : previousMatches;
    const field = name ? popupFields[name.toLowerCase()] : matches.length === 1 ? matches[0] : null;
    if (!field) throw new UnsupportedPrototypeEdit('The quoted text must match one field in the current popup.');
    if (Object.hasOwn(changes, field)) throw new UnsupportedPrototypeEdit('Give each popup field one replacement per message.');
    if (existing.variant === 'loading' && (field === 'cancelLabel' || field === 'confirmLabel')) {
      throw new UnsupportedPrototypeEdit('Loading popups don’t have action buttons.');
    }
    changes[field] = value;
    remaining = command.slice(matched.length);
    if (/^\s*[.!?]?\s*$/.test(remaining)) break;
    const separator = popupEditSeparator.exec(remaining);
    if (!separator) throw new UnsupportedPrototypeEdit('Separate popup edits with a new line or "and".');
    remaining = remaining.slice(separator[0].length);
  }
  if (!Object.keys(changes).length) return null;
  const updated = Object.entries(changes).filter(([field, value]) => existing[field] !== value);
  if (!updated.length) return current;
  return { ...current, nodes: current.nodes.map((node) => node === popup ? { ...node, props: { ...popup.props, ...Object.fromEntries(updated) } } : node) };
}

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
