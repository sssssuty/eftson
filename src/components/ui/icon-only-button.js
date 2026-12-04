import { button } from '../../lib/dom.js';
import { icon } from './icon.js';

export function iconOnlyButton(glyph, { label, size = 'md', class: extra, ...attributes }) {
  return button(icon(glyph, { size: size === 'sm' ? 12 : 16 }), {
    tone: 'text', size, 'aria-label': label, ...attributes,
    class: extra ? 'is-icon-only ' + extra : 'is-icon-only',
  });
}
