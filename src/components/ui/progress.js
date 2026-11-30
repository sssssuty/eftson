import { el } from '../../lib/dom.js';

export function progressMeter(value, { label = 'Progress', width = 117, showValue = true } = {}) {
  const percentage = Math.min(100, Math.max(0, value));
  return [
    el('progress', {
      value: percentage, max: 100, class: 'youlify-progress-meter', 'aria-label': label,
      style: { '--youlify-progress-meter-width': width + 'px' },
    }),
    showValue && el('span', { class: 'youlify-progress-value' }, percentage + '%'),
  ];
}

export function progressIndicator(value, { size = 'large', label = 'Completed' } = {}) {
  const percentage = Math.min(100, Math.max(0, value));
  return el('span', {
    class: 'youlify-progress-ring is-' + size, role: 'progressbar', 'aria-label': label,
    'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percentage,
    style: { '--youlify-progress-ring-value': percentage + '%' },
  }, el('span', { class: 'youlify-progress-percentage' }, percentage + '%'),
  size === 'large' && el('span', { class: 'youlify-progress-label' }, label));
}
