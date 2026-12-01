import { chip, status, categoryTag } from '../components/ui/feedback.js';
import { textAreaInput } from '../components/ui/input-elements.js';
import { response } from '../components/ui/input-feedback.js';
import { checkboxLabel } from '../components/ui/selection.js';
import { button, el, field } from '../lib/dom.js';

export const atomKinds = {
  checkbox: { component: 'Checkbox', label: 'Ready for review' },
  input: { component: 'Input Elements', label: 'Review note' },
  button: { component: 'Button', label: 'Save review' },
  chip: { component: 'Chips', label: 'Needs review' },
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

export function renderAtomSection({ id, props }, runtime) {
  const state = runtime.atoms[id] ??= { values: {}, message: '' };
  const feedback = el('div', { class: 'prototype-atom-feedback', role: 'status' });
  function show(message) {
    feedback.replaceChildren(message ? response(message, 'success') : null);
  }
  const controls = props.atoms.map(({ kind, label }) => {
    const key = kind + ':' + label;
    const value = state.values[key];
    const record = (next) => { state.values[key] = next; };
    switch (kind) {
      case 'checkbox':
        return checkboxLabel(label, { checked: Boolean(value), onChange: ({ target }) => record(target.checked) });
      case 'input': {
        const control = textAreaInput({ label, value: value || '' });
        control.addEventListener('input', ({ target }) => record(target.value));
        return field(label, control);
      }
      case 'button':
        return button(label, { tone: 'solid', onClick: () => {
          state.message = label + ' action recorded in the sample.';
          show(state.message);
        } });
      case 'chip': return chip(label, { selected: Boolean(value), onChange: record });
      case 'tag': return categoryTag(label, 'blue', { size: 'small' });
      case 'status': return status(label, 'quarter');
      case 'divider': return el('hr', { class: 'youlify-divider youlify-divider-secondary', 'aria-label': label });
    }
  });
  show(state.message);
  return el('section', { class: 'prototype-atom-section', 'aria-label': props.title },
    el('h2', { class: 'youlify-type-label-large-semibold' }, props.title), controls, feedback);
}
