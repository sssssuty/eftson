import { el } from '../../lib/dom.js';
import { productGlyphs } from '../../data/product-icons.js';
import { legacyGlyphs } from '../../data/legacy-icons.js';
import { documentTypeGlyphs } from '../../data/document-type-icons.js';

export const iconNames = [...Object.keys(productGlyphs), ...Object.keys(legacyGlyphs), ...Object.keys(documentTypeGlyphs)];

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

export const productIconSizes = [12, 16];

export function icon(name, { size = 16, label } = {}) {
  const glyph = Object.hasOwn(names, name) ? names[name] : name;
  if (!productIconSizes.includes(size)) throw new Error('Unsupported Youlify icon size: ' + size);
  const attributes = {
    class: 'youlify-icon' + (size === 12 ? ' is-12' : ''),
    'data-youlify-icon': name,
    'aria-hidden': label ? null : true,
    'aria-label': label,
    role: label ? 'img' : null,
  };
  const isDocumentType = Object.hasOwn(documentTypeGlyphs, glyph);
  if (isDocumentType || Object.hasOwn(legacyGlyphs, glyph)) {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    const appearance = isDocumentType ? { viewBox: '0 0 16 16', fill: 'currentColor' } : {
      viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': size === 12 ? '1' : '1.5',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    };
    for (const [attribute, value] of Object.entries({ ...attributes, ...appearance, focusable: 'false' })) {
      if (value != null) svg.setAttribute(attribute, value);
    }
    const shapes = isDocumentType ? documentTypeGlyphs[glyph].map((d) => ['path', { d }]) : legacyGlyphs[glyph];
    for (const [tag, geometry] of shapes) {
      const shape = document.createElementNS(namespace, tag);
      for (const [attribute, value] of Object.entries(geometry)) shape.setAttribute(attribute, value);
      if (!isDocumentType) shape.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.append(shape);
    }
    return svg;
  }
  if (!Object.hasOwn(productGlyphs, glyph)) throw new Error('Unknown Youlify icon: ' + name);
  const [x, y] = productGlyphs[glyph];
  const scale = size / 16;
  return el('span', {
    ...attributes,
    class: attributes.class + ' youlify-product-icon',
    style: {
      '--youlify-icon-mask-size': 1810 * scale + 'px ' + 1445 * scale + 'px',
      '--youlify-icon-mask-position': -x * scale + 'px ' + -y * scale + 'px',
    },
  });
}
