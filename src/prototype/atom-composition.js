import { chip, status, categoryTag } from '../components/ui/feedback.js';
import { textAreaInput } from '../components/ui/input-elements.js';
import { response } from '../components/ui/input-feedback.js';
import { checkboxLabel } from '../components/ui/selection.js';
import { dataTable } from '../components/ui/data-table.js';
import { formList } from '../components/ui/form-list.js';
import { metricCard } from '../components/ui/analytics.js';
import { button, el, field, input } from '../lib/dom.js';

export const atomKinds = {
  checkbox: { component: 'Checkbox', label: 'Ready for review' },
  input: { component: 'Form Input Element', label: 'Review note' },
  text: { component: 'Form Input Element', label: 'Details' },
  date: { component: 'Form Input Element', label: 'Date' },
  number: { component: 'Form Input Element', label: 'Amount' },
  email: { component: 'Form Input Element', label: 'Email' },
  password: { component: 'Form Input Element', label: 'Password' },
  button: { component: 'Button', label: 'Save review' },
  chip: { component: 'Chip', label: 'Needs review' },
  status: { component: 'Status', label: 'Needs review' },
  tag: { component: 'Category Tag', label: 'Review' },
  divider: { component: 'Divider', label: 'Divider' },
};

const atomTerms = {
  checkbox: /\bcheck\s*box(?:es)?\b|复选框/giu,
  input: /\b(?:text\s*areas?|text inputs?|text fields?)\b|文本框|输入框/giu,
  button: /\bbuttons?\b|按钮/giu,
  chip: /\bchips?\b/giu,
  status: /\bstatus(?: badge)?\b|状态标签/giu,
  tag: /\btags?\b|标签/giu,
  divider: /\bdividers?\b|分隔线/giu,
};

export function atomsFromBrief(text) {
  const matches = Object.entries(atomTerms).flatMap(([kind, term]) =>
    [...text.matchAll(term)].map(({ index, 0: match }) => {
      const suffix = text.slice(index + match.length);
      const label = suffix.match(/^\s*(?:(?:labeled|labelled|named|called|写着|叫)\s*)?["“]([^"”\n]+)["”]/i)?.[1]?.trim();
      return { index, kind, label: label || atomKinds[kind].label };
    }));
  const unique = new Map();
  for (const { kind, label } of matches.sort((a, b) => a.index - b.index)) {
    const key = kind + ':' + label;
    if (!unique.has(key)) unique.set(key, { kind, label });
  }
  return [...unique.values()];
}

export function renderAtomSection({ id, props }, runtime, usage = 'atoms') {
  const foundations = usage === 'foundations';
  const state = runtime.atoms[id] ??= { values: {}, message: '' };
  const feedback = el('div', { class: 'prototype-atom-feedback', role: 'status' });
  function show(message) {
    feedback.replaceChildren();
    if (message) feedback.append(foundations ? message : response(message, 'success'));
  }
  const controls = props.atoms.map(({ kind, label }) => {
    const key = kind + ':' + label;
    const value = state.values[key];
    const record = (next) => { state.values[key] = next; };
    const change = ({ target }) => record(target.checked);
    const typeValue = ({ target }) => record(target.value);
    const act = () => {
      state.message = label + ' action recorded in the preview.';
      show(state.message);
    };
    if (foundations) {
      if (kind === 'button') return el('button', { type: 'button', onClick: act }, label);
      if (['checkbox', 'chip'].includes(kind)) {
        return el('label', null, el('input', { type: 'checkbox', checked: Boolean(value), onChange: change }), ' ', label);
      }
      if (kind === 'divider') return el('hr');
      if (['tag', 'status'].includes(kind)) return el('p', null, label);
      return el('label', { class: 'prototype-foundation-field' }, label, kind === 'input'
        ? el('textarea', { value: value || '', onInput: typeValue })
        : el('input', { type: kind, value: value || '', onInput: typeValue }));
    }
    switch (kind) {
      case 'checkbox':
        return checkboxLabel(label, { checked: Boolean(value), onChange: change });
      case 'input': {
        const control = textAreaInput({ label, value: value || '' });
        control.addEventListener('input', typeValue);
        return field(label, control);
      }
      case 'text':
      case 'email':
      case 'password':
      case 'date':
      case 'number':
        return field(label, input({ type: kind, value: value || '', onInput: typeValue }));
      case 'button': return button(label, { tone: 'solid', onClick: act });
      case 'chip': return chip(label, { selected: Boolean(value), onChange: record });
      case 'tag': return categoryTag(label, 'blue', { size: 'small' });
      case 'status': return status(label, 'quarter');
      case 'divider': return el('hr', { class: 'youlify-divider youlify-divider-secondary', 'aria-label': label });
    }
  });
  const columns = props.columns;
  const table = columns && (foundations
    ? el('table', null, el('thead', null, el('tr', null, columns.map((label) => el('th', { scope: 'col' }, label)))),
      el('tbody', null, el('tr', null, columns.map(() => el('td', null, '—')))))
    : dataTable(columns, [columns.map(() => '—')], { wrap: true }));
  const metrics = props.metrics && el('div', { class: 'metric-grid' }, props.metrics.map((name) => foundations
    ? el('dl', null, el('dt', null, name), el('dd', null, '—'))
    : metricCard(name, '—')));
  show(state.message);
  return el('section', {
    class: 'prototype-atom-section' + (foundations ? ' prototype-foundations' : ''), 'aria-label': props.title,
  }, el('h2', { class: 'youlify-type-label-large-semibold' }, props.title),
  metrics, table && el('div', { class: 'prototype-screen-table' }, table),
  usage === 'catalog' && controls.length ? formList(controls) : controls, feedback);
}
