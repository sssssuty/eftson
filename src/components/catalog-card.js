import { el } from '../lib/dom.js';
import { categoryTag } from './ui/feedback.js';
import { card } from './ui/surfaces.js';

export function catalogCard({ name, group, href, preview, scale }) {
  const entry = card(el('a', { href }, name), [
    el('div', { class: 'catalog-card-preview', inert: true, 'aria-hidden': true },
      el('div', { class: 'catalog-card-sample', style: { '--catalog-preview-scale': scale } }, preview)),
    categoryTag(group, 'gray', { size: 'small', glyph: null }),
  ], { heading: 'h2' });
  entry.classList.add('catalog-card');
  return entry;
}
