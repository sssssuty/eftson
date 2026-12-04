import { button, el } from '../../lib/dom.js';
import { icon } from './icon.js';

export function heatmapCell(value, { detail, opacity = 20, state, onClick, label, selected } = {}) {
  const content = el('span', { class: 'youlify-heatmap-cell-copy' }, el('span', null, value),
    detail && el('span', null, detail));
  if (!onClick) return el('td', { class: 'youlify-heatmap-cell is-static' }, content);

  return el('td', {
    class: 'youlify-heatmap-cell is-action',
    style: { '--youlify-heatmap-opacity': opacity + '%' },
  }, button([content, icon('Go To Link')], {
    tone: 'link', class: 'youlify-heatmap-cell-action' + (state ? ' is-' + state : ''),
    'aria-label': label, 'aria-pressed': selected, onClick,
  }));
}
