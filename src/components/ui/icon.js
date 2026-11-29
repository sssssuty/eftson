import { el } from '../../lib/dom.js';
import { productGlyphs } from '../../data/product-icons.js';

export { productGlyphs };

const names = {
  add: 'Add',
  chevronRight: 'Arrow Right Single',
  chevronDown: 'Arrow Down Single',
  chevronLeft: 'Arrow Left Single',
  chevronUp: 'Arrow Up Single',
  close: 'Clear',
  search: 'Search',
  check: 'Checkmark',
  information: 'Info',
  warning: 'Warning',
  sort: 'Up & Down',
  calendar: 'Calendar',
  filter: 'Filter',
};

export const productIconSizes = [12, 16, 20, 24, 32];

export function icon(name, { size = 16, label } = {}) {
  const glyph = Object.hasOwn(names, name) ? names[name] : name;
  if (!Object.hasOwn(productGlyphs, glyph)) throw new Error('Unknown Youlify icon: ' + name);
  if (!productIconSizes.includes(size)) throw new Error('Unsupported Youlify icon size: ' + size);
  const [x, y] = productGlyphs[glyph];
  const scale = size / 16;
  return el('span', {
    class: 'youlify-icon youlify-product-icon',
    'data-youlify-icon': name,
    'aria-hidden': label ? null : true,
    'aria-label': label,
    role: label ? 'img' : null,
    style: {
      '--youlify-glyph-size': size + 'px',
      '--youlify-glyph-sheet-size': 1810 * scale + 'px ' + 1445 * scale + 'px',
      '--youlify-glyph-position': -x * scale + 'px ' + -y * scale + 'px',
    },
  });
}
