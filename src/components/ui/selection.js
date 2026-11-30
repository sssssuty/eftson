import { el } from '../../lib/dom.js';

export function checkbox({ size = 'md', indeterminate = false, ...attributes } = {}) {
  const control = el('input', { type: 'checkbox', class: 'youlify-checkbox is-' + size, ...attributes });
  control.indeterminate = indeterminate;
  return control;
}

export function checkboxLabel(label, { size = 'md', ...attributes } = {}) {
  return el('label', { class: 'youlify-checkbox-label is-' + size }, checkbox({ size, ...attributes }), label);
}

export function radio(attributes = {}) {
  return el('input', { type: 'radio', class: 'youlify-radio', ...attributes });
}

export function radioLabel(label, attributes) {
  return el('label', { class: 'youlify-radio-label' }, radio(attributes), el('span', null, label));
}

// Toggle: 8939:8062 and 8939:8090.
export function toggle(label, { checked = false, disabled = false, onChange } = {}) {
  const control = el('input', { type: 'checkbox', role: 'switch', checked, disabled, onChange, 'aria-label': label });
  return el('label', { class: 'youlify-toggle' }, control,
    el('span', { class: 'youlify-toggle-track', 'aria-hidden': true },
      el('span', { class: 'youlify-toggle-thumb' }),
      el('span', { class: 'youlify-toggle-off' }, 'Off'),
      el('span', { class: 'youlify-toggle-on' }, 'On')));
}
