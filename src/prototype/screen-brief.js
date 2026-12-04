import { atomsFromBrief } from './atom-composition.js';

function label(value) {
  const name = value.trim().replace(/^(?:an?|the)\s+/i, '').replace(/^["“]|["”]$/g, '').trim();
  return name && name[0].toUpperCase() + name.slice(1);
}

function labels(value = '') {
  return [...new Set(value.replace(/[.!?。]+$/, '').split(/\s*(?:,|、|，|\band\b|以及|和)\s*/i).map(label).filter(Boolean))];
}

function headingField(text, name) {
  const nextField = '(?:title|purpose|fields?|columns?|items?|steps?|actions?|buttons?|cta|metrics?|kpis?)';
  return text.match(new RegExp('(?:^|[.;\\n])\\s*(?:' + name + ')\\s*[:：]\\s*([^;\\n]+?)'
    + '(?=\\.\\s*' + nextField + '\\s*[:：]|[;\\n]|$)', 'i'))?.[1];
}

export function fieldKind(name) {
  if (/\b(?:notes?|comments?|description|reason)\b/i.test(name)) return 'input';
  if (/\bdate\b|日期/i.test(name)) return 'date';
  if (/\be-?mail\b|邮箱/i.test(name)) return 'email';
  if (/\bpassword\b|密码/i.test(name)) return 'password';
  if (/\b(?:amount|quantity|price)\b|金额/i.test(name)) return 'number';
  return 'text';
}

const taskControls = [
  [/\b(?:check[ -]?in|check in)\b.*\bvisitors?\b|\bvisitor check[ -]?in\b/i, ['Visitor name', 'Reason for visit'], 'Check in visitor'],
  [/\b(?:sign[ -]?up|register an account|create an account)\b/i, ['Email', 'Password'], 'Create account'],
  [/\b(?:book|schedule)\b.+\bappointment\b|\bappointment booking\b/i, ['Name', 'Appointment date'], 'Request appointment'],
  [/\b(?:contact form|send (?:us )?(?:a )?message)\b/i, ['Email', 'Message'], 'Send message'],
];

export function screenParts(text) {
  const explicitFields = headingField(text, 'fields?|字段')
    || text.match(/\b(?:collect(?:s)?|ask(?:s)? for|fields for|enter)\s+([^.;!?\n]+?)(?=\s+(?:so (?:that )?|with an? |using |and (?:then |an? )?(?:save|submit|button)\b)|[.;!?\n]|$)/i)?.[1]
    || text.match(/^(?:add|include)\s+(.+?)\s+field[.!]?$/i)?.[1];
  const columns = labels(headingField(text, 'columns?|列')
    || text.match(/^(?:add|include)\s+(.+?)\s+columns?[.!]?$/i)?.[1]
    || text.match(/\bcolumns?(?: for| named| showing)?\s+([^.;!?\n]+)/i)?.[1]).slice(0, 10);
  const items = labels(headingField(text, 'items?|steps?|清单'));
  const metrics = labels(headingField(text, 'metrics?|kpis?')
    || text.match(/\b(?:track|compare|show)\s+([^.;!?\n]+)\s+(?:as metrics|as kpis)\b/i)?.[1]).slice(0, 8);
  const dashboardMetrics = /\bdashboard\b/i.test(text) && !/\b(?:claims?|payers?|denials?|underpayments?|clearinghouse|remittance|reimbursement|revenue cycle)\b/i.test(text)
    ? labels(text.match(/\b(?:show|shows|track|tracks|display|displays)\s+([^.;!?\n]+)/i)?.[1]).slice(0, 8)
    : [];
  const task = taskControls.find(([pattern]) => pattern.test(text));
  const explicitActions = headingField(text, 'actions?|buttons?|cta');
  const actions = labels(explicitActions
    || text.match(/\b(?:with|and)\s+an?\s+([\p{L}][\p{L}\d -]{0,39}?)\s+button\b/iu)?.[1]
    || task?.[2]);
  const atoms = [
    ...(explicitFields ? labels(explicitFields) : task?.[1] || []).map((label) => ({ kind: fieldKind(label), label })),
    ...items.map((label) => ({ kind: 'checkbox', label })),
    ...atomsFromBrief(text).filter(({ kind, label }) =>
      !(kind === 'button' && actions.length && label === 'Save review')
      && !(kind === 'status' && !/status badge\b/i.test(text) && columns.some((column) => /^status$/i.test(column)))),
    ...actions.map((label) => ({ kind: 'button', label })),
  ];
  const unique = new Map(atoms.map((atom) => [atom.kind + ':' + atom.label, atom]));
  return {
    atoms: [...unique.values()].slice(0, 8),
    columns: columns.length ? columns : undefined,
    metrics: metrics.length ? metrics : dashboardMetrics.length ? dashboardMetrics : undefined,
  };
}

export function screenTitle(text) {
  const title = text.match(/^(?:(?:please|help me|can you|could you)\s+)*(?:(?:build|create|make|design|show|generate|prototype)\s+)?(?:a\s+prototype\s+(?:of|for)\s+)?(.+?)(?=\s+(?:for|to|with|using|that|where|so)\s|[:.;!?\n]|$)/i)?.[1];
  return (label(title || '') || 'Prototype').slice(0, 180);
}
