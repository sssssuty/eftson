import { el } from '../../lib/dom.js';

export function formListRow(...fields) {
  return el('div', { class: 'youlify-form-list-row' }, fields);
}

export function formListSection(title, ...rows) {
  return el('section', { class: 'youlify-form-list-section' }, el('h3', null, title), rows);
}

export function formList(children, { state = 'editing', onSubmit } = {}) {
  return el(onSubmit ? 'form' : 'div', { class: 'youlify-form-list is-' + state, onSubmit }, children);
}
