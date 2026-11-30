import { dataTable } from '../components/ui/data-table.js';
import { sizePreviews, statePreview } from '../components/detail-specimens.js';
import { select } from '../components/ui/dropdown.js';
import { pageHeader } from '../components/ui/surfaces.js';
import { tabs } from '../components/ui/tabs.js';
import { anatomyRows, bestPractices } from '../data/components.js';
import { componentDetails } from '../data/component-details.js';
import { COLOR_GROUPS, TYPE_STYLES } from '../data/foundations.js';
import { inventory } from '../data/inventory.js';
import { hasVariantExamples, specimen } from '../components/specimens.js';
import { button, el, input } from '../lib/dom.js';
import { componentHref } from '../lib/routing.js';
import { prototypeRegistry } from '../prototype/spec.js';

export function pageHeading(title, description) {
  return el('header', { class: 'page-heading' }, el('h1', null, title), description && el('p', null, description));
}

export function docPage(page) {
  return el('article', { class: 'reading-page' },
    pageHeading(page.title, page.description),
    page.groups.map((group) => el('section', { class: 'reading-section' },
      el('h2', null, group.title), el('p', null, group.copy),
      group.example && el('blockquote', null, group.example),
      group.links && el('div', { class: 'native-row' }, group.links.map(([label, href]) => button(label, { href }))))));
}

const levels = [
  ['Token reference', 'Foundation values and samples'],
  ['Interactive example', 'Native controls or demo behavior'],
  ['Static specimen', 'Visual sample with behavior to review'],
];

export function levelTag(level) {
  return el('span', { class: 'coverage-tag ' + (level === 'Interactive example' ? 'is-interactive' : '') }, level);
}

export function catalogPage() {
  const grid = el('div', { class: 'component-grid' });
  const result = el('p', { class: 'catalog-result', role: 'status' });
  const search = input({ type: 'search', placeholder: 'Search components', 'aria-label': 'Search components' });
  const categories = ['All groups', ...new Set(inventory.map(({ group }) => group))];
  const category = select(categories, { 'aria-label': 'Component group' });
  const level = select(['All coverage', ...levels.map(([name]) => name)], { 'aria-label': 'Coverage' });

  function update() {
    const query = search.value.trim().toLowerCase();
    const visible = inventory.filter((record) =>
      (category.value === 'All groups' || record.group === category.value) &&
      (level.value === 'All coverage' || level.value === record.level) &&
      (record.name + ' ' + record.description).toLowerCase().includes(query));
    result.textContent = visible.length + ' of ' + inventory.length + ' entries';
    grid.replaceChildren(...visible.map((record) =>
      el('a', { class: 'component-card', href: componentHref(record.name) },
        el('div', { class: 'component-card-top' }, el('span', null, record.group), levelTag(record.level)),
        el('h2', null, record.name), el('p', null, record.description))));
    if (!visible.length) grid.append(el('p', null, 'No components match these filters.'));
  }

  search.addEventListener('input', update);
  category.addEventListener('change', update);
  level.addEventListener('change', update);
  update();
  return el('article', { class: 'catalog-page' },
    pageHeading('Components', 'Inspect the existing catalog, try native examples, and see what still needs review.'),
    el('div', { class: 'coverage-summary', 'aria-label': 'Coverage summary' },
      levels.map(([name, description]) => el('div', null,
        el('strong', null, inventory.filter((record) => record.level === name).length),
        el('span', null, name), el('small', null, description)))),
    el('div', { class: 'catalog-toolbar' }, search, category, level), result, grid);
}

const colorTokens = COLOR_GROUPS.flatMap(({ tokens }) => tokens);

function colorValue(value) {
  const rgb = value.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  if (value === 'rgba(0, 0, 0, 0)' || value === 'transparent') return 'Transparent';
  const hex = rgb ? '#' + rgb.slice(1).map((channel) => Number(channel).toString(16).padStart(2, '0')).join('').toUpperCase() : value;
  return colorTokens.find((token) => token.hex === hex)?.name || hex;
}

function typographyValue(css) {
  const family = css.fontFamily.split(',')[0];
  const token = family === 'Elza' && TYPE_STYLES.find(({ size, line, weight, overline }) =>
    css.fontSize === size + 'px' && css.lineHeight === line + 'px' && css.fontWeight === (weight === 'Semibold' ? '600' : '500')
    && Boolean(overline) === (css.textTransform === 'uppercase' && css.letterSpacing !== 'normal'));
  return token ? token.style : [family, css.fontSize + ' / ' + css.lineHeight, 'weight ' + css.fontWeight].join(' · ');
}

function measurementRows(name, target) {
  if (name === 'Popup Window') return [
    ['Background color', 'Gray-0'], ['Border', 'None'], ['Text color', 'Gray-900'],
    ['Dimensions', 'Up to 600 px wide; height follows content'], ['Padding', '32 px'], ['Corner radius', '4 px'],
    ['Typography', 'Label Large Semibold title and Label Medium Medium description'],
  ];
  const css = getComputedStyle(target);
  const textTarget = name === 'Progress Indicator' ? target.querySelector('.youlify-progress-percentage')
    : name === 'Page Header' ? target.querySelector('.youlify-page-header-copy :is(h1, h2, h3)')
    : target.closest('.youlify-checkbox-label') || target.querySelector('.youlify-input-textarea');
  const textStyle = textTarget ? getComputedStyle(textTarget) : css;
  const { width, height } = target.getBoundingClientRect();
  const borders = [...new Set(['top', 'right', 'bottom', 'left'].map((side) =>
    [css.getPropertyValue('border-' + side + '-width'), css.getPropertyValue('border-' + side + '-style'),
      colorValue(css.getPropertyValue('border-' + side + '-color'))]).filter(([width, style, color]) => width !== '0px' && style !== 'none' && color !== 'Transparent')
    .map(([width, style, color]) => parseFloat(width) + ' px ' + style + ' ' + color))];
  const shadows = [];
  if (css.boxShadow !== 'none') for (const shadow of css.boxShadow.split(/,\s*(?![^()]*\))/)) {
    const border = /^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset$/.exec(shadow);
    const rule = /^(rgba?\([^)]*\)) (0|[+-]?[\d.]+)px (0|[+-]?[\d.]+)px 0px 0px inset$/.exec(shadow);
    if (border) borders.push(border[2] + ' px solid ' + colorValue(border[1]) + ' (inset)');
    else if (rule && (Number(rule[2]) === 0) !== (Number(rule[3]) === 0)) {
      const side = Number(rule[2]) !== 0 ? (Number(rule[2]) < 0 ? 'right' : 'left') : (Number(rule[3]) < 0 ? 'bottom' : 'top');
      borders.push(Math.abs(Number(rule[2]) || Number(rule[3])) + ' px solid ' + colorValue(rule[1]) + ' (' + side + ' inset)');
    }
    else shadows.push(shadow.replace(/rgba?\([^)]*\)/g, colorValue));
  }
  const radius = /^(\d+(?:\.\d+)?)px$/.exec(css.borderRadius);
  const pill = radius && height && width && Number(radius[1]) > Math.min(width, height) / 2;
  const rows = [
    ['Background color', colorValue(css.backgroundColor)], ['Border', borders.join(' / ') || 'None'], ['Text color', colorValue(textStyle.color)],
    ['Padding (top / right / bottom / left)', [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].join(' / ')],
  ];
  if (height) rows.push([name === 'Page Header' ? 'Height in this preview' : 'Height', Math.round(height) + ' px']);
  rows.push(['Corner radius', pill ? 'Pill' : css.borderRadius], ['Typography', typographyValue(textStyle)]);
  if (shadows.length) rows.push(['Shadow', shadows.join(' / ')]);
  if (target.matches('.youlify-checkbox') && textTarget) {
    rows.push(['Label gap', textStyle.columnGap], ['Checkmark and minus', '12 × 12 px, Gray-0']);
  }
  if (target.matches('.youlify-chip, .youlify-tab-item, .youlify-btn, .native-status')) rows.push(['Content gap', css.columnGap]);
  if (name === 'Page Header') {
    rows.push(['Section gap', css.rowGap]);
    const description = target.querySelector('.youlify-page-header-copy p');
    const note = target.querySelector('.youlify-page-header-note');
    if (description) rows.push(['Description', typographyValue(getComputedStyle(description)) + ' · Gray-500']);
    if (note) rows.push(['Update note', typographyValue(getComputedStyle(note)) + ' · Gray-500']);
  }
  if (name === 'Status') rows.push(['Icon background', colorValue(getComputedStyle(target.querySelector('.youlify-status-icon')).backgroundColor)]);
  if (target.matches('table.youlify-data-table')) {
    const header = getComputedStyle(target.querySelector('thead th'));
    const body = getComputedStyle(target.querySelector('tbody td'));
    rows.push(['Header background color', colorValue(header.backgroundColor)],
      ['Body background color', colorValue(body.backgroundColor)],
      ['Body border', parseFloat(body.borderBottomWidth) + ' px ' + body.borderBottomStyle + ' ' + colorValue(body.borderBottomColor)]);
  }
  return rows;
}

function measuredPreview(title, preview, selector) {
  const output = el('div', null);
  return { output, refresh: () => requestAnimationFrame(() => {
    if (!preview.isConnected || !preview.getClientRects().length) return;
    const target = (selector && preview.querySelector(selector)) || preview.firstElementChild;
    if (target) output.replaceChildren(dataTable(['Property', 'Value'], measurementRows(title, target), { wrap: true }));
  }) };
}

function stateSection(title, states, palette, mode) {
  const entries = Object.entries(states);
  const snapshots = entries.length > 1 ? entries.map(([name]) => statePreview(title, name, mode)) : [];
  const content = snapshots.some(Boolean)
    ? el('div', { class: 'detail-tabs' }, tabs(entries.map(([title, description], index) => ({ title, content: el('div', { class: 'detail-tab-content' },
      snapshots[index] && el('div', { class: 'specimen-frame status-preview', inert: true }, snapshots[index]),
      el('p', null, description)) })), { label: 'Component states', style: 'button' }))
    : dataTable(['State', 'Appearance and behavior'], entries, { wrap: true });
  return el('section', { class: 'reading-section' }, el('h2', null, 'Status'), content, palette);
}

export function componentPage(title, mode) {
  const record = inventory.find((item) => item.name === title);
  const registry = record.registry && prototypeRegistry[record.registry];
  const practices = bestPractices[title];
  const [selector, usage, states, sizes] = componentDetails[title];
  const anatomy = anatomyRows[title];
  const isFoundation = record.group === 'Foundations';
  const example = el('div', { class: 'specimen-frame' }, specimen(record, { primary: !isFoundation, mode }));
  const sized = sizePreviews(title, sizes, mode);
  const measurements = !sized.length && measuredPreview(title, example, selector);
  const variants = !sized.length && !isFoundation && hasVariantExamples(title)
    && el('div', { class: 'component-variant-content' }, specimen(record, { mode }));
  const statusPalette = title === 'Status' && el('div', { class: 'component-size-details' });
  measurements && measurements.refresh();
  if (statusPalette) requestAnimationFrame(() => {
    if (!example.isConnected) return;
    const statuses = specimen(record);
    statusPalette.append(el('div', { class: 'status-color-source', inert: true, 'aria-hidden': true }, statuses));
    const rows = [...statuses.querySelectorAll('.native-status')].map((badge) => {
        const disc = getComputedStyle(badge.querySelector('.youlify-status-icon'));
        const label = getComputedStyle(badge);
        const variant = badge.classList[1].slice(3);
        const name = { text: 'Default', ai: 'AI', quarter: '1/4', half: '1/2', threeQuarters: '3/4', done: '4/4' }[variant]
          || variant[0].toUpperCase() + variant.slice(1);
        return [name, colorValue(disc.backgroundColor),
          colorValue(label.color), typographyValue(label)];
      });
      statusPalette.replaceChildren(el('h3', null, 'Variant colors'),
        dataTable(['Variant', 'Icon background', 'Text color', 'Typography'], rows, { wrap: true }));
  });
  const sizeTabs = sized.length && el('div', { class: 'detail-tabs' }, tabs(sized.map((item) => {
    const preview = el('div', { class: 'specimen-frame' }, item.sample);
    const table = measuredPreview(title, preview, item.selector || selector);
    const note = (title === 'Chip' || title === 'Chips') ? null : el('p', null, item.note);
    return { title: item.title, onShow: table.refresh, content: el('div', { class: 'detail-tab-content' }, preview,
      el('h3', { class: 'youlify-type-label-large-semibold' }, 'Measurements'), note, table.output) };
  }), { label: 'Component variants', style: 'button' }));
  return el('article', { class: 'component-page reading-page' },
    pageHeader(title, mode ? mode.name + ' options for text, statuses, and tags.' : record.description, {
      variant: 'detail', trail: [{ label: 'Components', href: '#/components/all' }, { label: record.group, current: false }],
    }),
    el('div', { class: 'reading-section' }, example),
    el('section', { class: 'reading-section' }, el('h2', null, 'Usage'), el('p', null, usage),
      mode && el('p', null, mode.id === 'multi-select' ? 'Use checkboxes when options can be selected independently.' : 'Use a single selection when users must choose one option.'),
      practices && el('div', { class: 'practice-grid' },
        el('div', null, el('h3', null, 'Use'), el('ul', null, practices.do.map((label) => el('li', null, label)))),
        el('div', null, el('h3', null, 'Avoid'), el('ul', null, practices.dont.map((label) => el('li', null, label)))))),
    (sizeTabs || variants) && el('section', { class: 'reading-section' }, el('h2', null, 'Variant examples'), sizeTabs, variants),
    measurements && el('section', { class: 'reading-section' }, el('h2', null, 'Measurements'),
      measurements.output,
      sizes && el('div', { class: 'component-size-details' }, el('h3', null, 'Sizes'),
        dataTable(['Size', 'Styling'], Object.entries(sizes), { wrap: true }))),
    stateSection(title, states, statusPalette, mode),
    anatomy && el('section', { class: 'reading-section' },
      el('h2', null, 'Anatomy'), dataTable(['Part', 'Purpose'], anatomy, { wrap: true })),
    registry && el('section', { class: 'reading-section' },
      el('h2', null, 'Prototype registry'), el('p', null, registry.use),
      dataTable(['Property', 'Value'], Object.entries(registry.props).map(([key, [, description, optional]]) =>
        [el('code', null, key), description + (optional ? ' (optional)' : '')]), { wrap: true })));
}
