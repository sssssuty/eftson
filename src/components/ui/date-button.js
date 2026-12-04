import { el } from '../../lib/dom.js';

export function dateButton(day, { label, selected = false, rangePosition, state, ...attributes } = {}) {
  return el('button', {
    ...attributes,
    type: 'button',
    class: 'youlify-date-button',
    'aria-label': label,
    'aria-pressed': attributes['aria-current'] == null ? selected : null,
    'data-range': rangePosition,
    'data-date-button-state': state,
  }, el('span', { class: 'youlify-date-button-label' }, day));
}
