import { writingStylePage } from './writing-style.js';
import { cell, dataTable } from '../components/ui/data-table.js';
import { iconVariantPreviews, sizePreviews, statePreview } from '../components/detail-specimens.js';
import { catalogCard } from '../components/catalog-card.js';
import { selectionInput, shortTextInput } from '../components/ui/input-elements.js';
import { pageHeader } from '../components/ui/surfaces.js';
import { tabs } from '../components/ui/tabs.js';
import { anatomyRows, bestPractices, navGroupForComponent } from '../data/components.js';
import { catalogComponentConsumers, compositionTags } from '../data/component-composition.js';
import { componentUsage, detailsForComponent } from '../data/component-details.js';
import { COLOR_GROUPS, CORNER_TOKENS, SPACING_TOKENS, TYPE_STYLES } from '../data/foundations.js';
import { inventory } from '../data/inventory.js';
import { catalogSpecimen, hasVariantExamples, specimen } from '../components/specimens.js';
import { button, el } from '../lib/dom.js';
import { componentHref } from '../lib/routing.js';
import { prototypeRegistry } from '../prototype/spec.js';
import { designIndex } from '../prototype/design-index.js';

export function pageHeading(title, description, { compact = false } = {}) {
  return el('header', { class: 'page-heading' }, el('h1', { class: compact ? 'youlify-type-h6' : null }, title),
    description && el('p', null, description));
}

export function docPage(page) {
  if (page.id === 'writing-style') return writingStylePage(page);
  return el('article', { class: page.id === 'getting-started' ? 'reading-page getting-started-page' : 'reading-page' },
    pageHeading(page.title, page.description, { compact: page.id === 'getting-started' }),
    page.groups.map((group) => el('section', { class: 'reading-section' },
      el('h2', null, group.title), el('p', null, group.copy),
      group.example && el('blockquote', null, group.example),
      group.links && el('div', { class: 'native-row' }, group.links.map(([label, href]) => button(label, { href }))))));
}

const levels = ['Token reference', 'Interactive example', 'Static specimen'];
const previewScales = { Foundations: 0.9, Atoms: 0.75, Molecules: 0.55, Components: 0.43, Graphs: 0.32 };
const catalogSearchText = new Map(inventory.map(({ name }) => [name, designIndex.filter(({ page }) => page === name)
  .flatMap(({ name: entry, description, required, optional, aliases }) => [entry, description, required, optional, ...aliases]).join(' ').toLowerCase()]));

export function catalogPage() {
  const grid = el('div', { class: 'component-grid' });
  const result = el('p', { class: 'catalog-result', role: 'status' });
  const search = shortTextInput({ type: 'search', placeholder: 'Search components', label: 'Search components' });
  const categories = ['All groups', ...new Set(inventory.map(({ group }) => group))];
  const category = selectionInput(categories, { label: 'Component group', value: 'All groups' });
  const level = selectionInput(['All coverage', ...levels], { label: 'Coverage', value: 'All coverage' });
  const entries = new Map(inventory.map((record) => [record.name, catalogCard({
    name: record.name, group: record.group, href: componentHref(record.name),
    preview: catalogSpecimen(record), scale: previewScales[record.group],
  })]));

  function update() {
    const query = search.value.trim().toLowerCase();
    const visible = inventory.filter((record) =>
      (category.value === 'All groups' || record.group === category.value) &&
      (level.value === 'All coverage' || level.value === record.level) &&
      catalogSearchText.get(record.name).includes(query));
    result.textContent = visible.length + ' of ' + inventory.length + ' entries';
    grid.replaceChildren(...visible.map(({ name }) => entries.get(name)));
    if (!visible.length) grid.append(el('p', null, 'No components match these filters.'));
  }

  search.addEventListener('input', update);
  category.addEventListener('change', update);
  level.addEventListener('change', update);
  update();
  return el('article', { class: 'catalog-page' },
    pageHeader('Components', 'Inspect the existing catalog, try native examples, and see what still needs review.'),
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

function measurementValue(property, value, style) {
  const tokens = /corner radius/i.test(property) ? CORNER_TOKENS
    : /\b(?:padding|gap|inset)\b/i.test(property) ? SPACING_TOKENS : null;
  if (!tokens) return value;

  const tokenBySize = new Map(tokens.map(({ token, size, cssVar }) =>
    [(style?.getPropertyValue(cssVar).trim() || size).replace(/\s+/g, ''), token]));
  return value.replace(/\d+(?:\.\d+)?(?:\s*px|%)/g,
    (length) => tokenBySize.get(length.replace(/\s+/g, '')) ?? length);
}

function measurementRows(name, target) {
  if (name === 'Popup Window') return [
    ['Background color', 'Gray-0'], ['Border', 'None'], ['Text color', 'Gray-900'],
    ['Maximum width', '600 px'], ['Height', 'Follows the content'], ['Padding', '32 px'],
    ['Section gap', '32 px'], ['Corner radius', '4 px'],
    ['Title Typography', 'Label Large Semibold'],
    ...(target.querySelector('header p') ? [['Description Typography', 'Label Medium Medium']] : []),
    ...(target.querySelector('.youlify-alert-icon') ? [['Instruction Icon Symbol', '24 × 24 px']] : []),
  ];
  const css = getComputedStyle(target);
  const isIconOnlyButton = target.matches('.youlify-btn.is-icon-only');
  const isIconOnlyTab = target.matches('.youlify-tab-item.is-icon-only');
  const isInformationSymbol = target.matches('.youlify-information-icon-symbol');
  const isTabGroup = target.matches('.youlify-tabs');
  const textTarget = name === 'Progress Indicator' ? target.querySelector('.youlify-progress-percentage')
    : name === 'Page Header' ? target.querySelector('.youlify-page-header-copy :is(h1, h2, h3)')
    : target.closest('.youlify-checkbox-label, .youlify-radio-label') || target.querySelector('.youlify-input-textarea, .youlify-message-box-editor');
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
  const rows = [
    ['Background color', colorValue(css.backgroundColor)], ['Border', borders.join(' / ') || 'None'],
    ['Padding (top / right / bottom / left)', [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].join(' / ')],
  ];
  if (!isTabGroup) rows.splice(2, 0, [isInformationSymbol ? 'Glyph color' : isIconOnlyTab ? 'Icon color' : 'Text color', colorValue(textStyle.color)]);
  if (height) rows.push([name === 'Page Header' ? 'Height in this preview' : 'Height', Math.round(height) + ' px']);
  rows.push(['Corner radius', css.borderRadius]);
  if (isIconOnlyButton || isIconOnlyTab) {
    const glyph = target.querySelector('.youlify-icon');
    rows.push(['Width', Math.round(width) + ' px'], ['Icon size', getComputedStyle(glyph).width]);
  } else if (!isTabGroup && !isInformationSymbol) rows.push(['Typography', typographyValue(textStyle)]);
  if (target.matches('.youlify-chip.is-color-chip')) {
    rows.push(['Width', Math.round(width) + ' px'], ['Selection icon', '16 × 16 px checkmark']);
  }
  if (target.matches('.youlify-chip:not(.is-color-chip)')) {
    rows.push(['Width in this preview', Math.round(width) + ' px'], ['Font size', textStyle.fontSize],
      ['Content gap', css.columnGap], ['Icon size', getComputedStyle(target.querySelector('.youlify-icon')).width]);
  }
  if (target.matches('.youlify-tab-item') && !isIconOnlyTab) {
    rows.push(['Font size / line height', textStyle.fontSize + ' / ' + textStyle.lineHeight]);
    const glyph = target.querySelector('.youlify-icon');
    if (glyph) rows.push(['Icon size', getComputedStyle(glyph).width]);
  }
  if (isTabGroup) rows.push(['Item gap', css.columnGap]);
  if (name === 'Instruction Icon Symbol') {
    rows.push(['Icon disc size', Math.round(width) + ' × ' + Math.round(height) + ' px']);
    const glyph = target.querySelector('.youlify-icon');
    if (glyph) rows.push(['Glyph size', getComputedStyle(glyph).width]);
  }
  if (isInformationSymbol) {
    const glyph = target.querySelector('.youlify-icon').getBoundingClientRect();
    rows.push(['Width', Math.round(width) + ' px'], ['Glyph size', `${glyph.width} × ${glyph.height} px`]);
  }
  if (target.matches('.native-alert')) {
    const disc = target.querySelector('.youlify-alert-icon').getBoundingClientRect();
    rows.push(['Content gap', css.columnGap],
      ['Icon disc size', Math.round(disc.width) + ' × ' + Math.round(disc.height) + ' px']);
  }
  if (target.matches('.youlify-upload-file')) {
    const glyph = target.querySelector('.youlify-information-icon-symbol .youlify-icon');
    const progress = target.querySelector('progress');
    if (glyph) rows.push(['File glyph size', getComputedStyle(glyph).width]);
    if (progress) rows.push(['Progress bar height', getComputedStyle(progress).height]);
  }
  if (shadows.length) rows.push(['Shadow', shadows.join(' / ')]);
  if (target.matches('.youlify-checkbox') && textTarget) {
    rows.push(['Label gap', textStyle.columnGap], ['Checkmark and minus', '12 × 12 px, Gray-0']);
  }
  if (target.matches('.youlify-radio')) {
    const ring = getComputedStyle(target, '::after');
    rows.push(['Control width', Math.round(width) + ' px'], ['Indicator diameter', ring.width]);
    if (target.checked) {
      const dot = getComputedStyle(target, '::before');
      rows.push(['Indicator fill', colorValue(ring.backgroundColor)], ['Center dot diameter', dot.width],
        ['Center dot color', colorValue(dot.backgroundColor)]);
    } else {
      rows.push(['Indicator outline', ring.borderTopWidth + ' solid ' + colorValue(ring.borderTopColor)]);
    }
    if (textTarget) rows.push(['Label gap', textStyle.columnGap]);
  }
  if (!isIconOnlyButton && !isIconOnlyTab && target.matches('.youlify-chip, .youlify-tab-item, .youlify-btn, .native-status')) rows.push(['Content gap', css.columnGap]);
  if (name === 'Page Header') {
    rows.push(['Section gap', css.rowGap]);
    const description = target.querySelector('.youlify-page-header-copy p');
    const note = target.querySelector('.youlify-page-header-note');
    if (description) rows.push(['Description', typographyValue(getComputedStyle(description)) + ' · Gray-500']);
    if (note) rows.push(['Update note', typographyValue(getComputedStyle(note)) + ' · Gray-500']);
  }
  if (name === 'Form Input') {
    const field = target.closest('.native-field');
    if (field) rows.push(['Label gap', getComputedStyle(field).rowGap]);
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

function measurementTarget(preview, selector) {
  return preview.matches(selector) ? preview : preview.querySelector(selector);
}

function referenceMeasurements(sizes) {
  const entries = Object.entries(sizes || {});
  return entries.flatMap(([size, rows]) => (rows || []).map(([property, value]) =>
    [entries.length > 1 ? size + ' · ' + property : property, value]));
}

function measuredPreview(title, preview, selector, { details = [], heading, exact } = {}) {
  const output = el('div', { class: heading ? 'detail-measurements' : null });
  const headingNode = heading && el('h3', { class: 'youlify-type-label-large-semibold' }, heading);
  return { output, refresh: () => requestAnimationFrame(() => {
    if (!preview.isConnected || !preview.getClientRects().length) return;
    const buttonStyles = [...preview.querySelectorAll('.button-style-examples > div')];
    if (buttonStyles.length) {
      const names = buttonStyles.map((style) => style.querySelector('h3').textContent);
      const values = buttonStyles.map((style) => {
        const target = style.querySelector(selector);
        const css = getComputedStyle(target);
        return new Map(measurementRows(title, target).map(([property, value]) =>
          [property, measurementValue(property, value, css)]));
      });
      const properties = [...new Set(values.flatMap((style) => [...style.keys()]))];
      output.replaceChildren(...[headingNode, dataTable(['Property', ...names],
        properties.map((name) => [name, ...values.map((style) => style.get(name) ?? '—')]), { wrap: true })].filter(Boolean));
      return;
    }
    const target = measurementTarget(preview, selector) || (!exact && preview.firstElementChild);
    const visible = target && target.getClientRects().length && getComputedStyle(target).visibility !== 'hidden';
    const rows = new Map(visible ? measurementRows(title, target) : []);
    for (const [property, value] of details) if (!rows.has(property)) rows.set(property, value);
    const style = visible ? getComputedStyle(target) : null;
    const table = rows.size && dataTable(['Property', 'Value'], [...rows].map(([property, value]) =>
      [property, measurementValue(property, value, style)]), { wrap: true });
    output.replaceChildren(...(table ? [headingNode, table].filter(Boolean) : []));
  }) };
}

function stateSection(title, states, palette, mode, selector, details) {
  const entries = Object.entries(states);
  if (!entries.length) return {};
  const snapshots = entries.length > 1 ? entries.map(([name]) => {
    const sample = statePreview(title, name, mode);
    return sample && el('div', { class: 'specimen-frame status-preview', inert: title !== 'Form List' && mode?.id !== 'agentic-process-card' }, sample);
  }) : [];
  const hasMeasurements = snapshots.some((preview) => preview && measurementTarget(preview, selector));
  const content = snapshots.some(Boolean)
    ? el('div', { class: 'detail-tabs' }, tabs(entries.map(([name], index) => {
      const preview = snapshots[index];
      const measurement = preview && hasMeasurements && measuredPreview(title, preview, selector, {
        details, heading: 'Measurements', exact: true,
      });
      return { title: name, glyph: null, onShow: measurement?.refresh, content: el('div', { class: 'detail-tab-content' },
        preview, measurement?.output) };
    }), { label: 'Component states' }))
    : dataTable(['State', 'Appearance and behavior'], entries, { wrap: true });
  return { hasMeasurements, section: el('section', { class: 'reading-section' }, el('h2', null, 'Status'), content, palette) };
}

function compositionSection(title, mode) {
  const { atoms, foundations, molecules, components } = compositionTags(title, mode?.id);
  const categories = [['Foundations', foundations], ['Atoms', atoms]];
  if (title === 'Primary Navigation' || mode?.id === 'agentic-process-card') categories.push(['Molecules', molecules]);
  if (mode?.id === 'agentic-process-card') categories.push(['Components', components]);
  const rows = categories.map(([label, dependencies]) => [
    label,
    dependencies.length
      ? el('ul', { class: 'component-composition-links', role: 'list' }, dependencies.map(({ name, page, mode: dependencyMode }) =>
        el('li', null, button(name, {
          tone: 'link', size: 'md', href: componentHref(page, dependencyMode),
        }))))
      : 'None',
  ]);
  return el('section', { class: 'reading-section component-composition' },
    el('h2', null, 'Composition'),
    dataTable([cell('Category', { width: 128 }), 'Dependencies'], rows, { wrap: true }));
}

const textButtonPlatforms = [
  { id: 'rcm', name: 'RCM', primary: 'Gray-900' },
  { id: 'onboarding-patient', name: 'Onboarding and Patient', primary: 'Primary-default' },
];

const breadcrumbCategories = {
  Foundations: 'Foundation',
  Atoms: 'Atom',
  Molecules: 'Molecule',
  Graphs: 'Graph',
};

const consumerListFormatter = new Intl.ListFormat('en', { type: 'conjunction' });

function componentUsageLinks(title, modeId) {
  const consumers = catalogComponentConsumers(title, modeId);
  if (!consumers.length) return null;
  const links = consumers.map(({ name, page, mode }) =>
    button(name, { href: componentHref(page, mode), tone: 'link', size: 'md' }));
  let linkIndex = 0;
  return el('p', { class: 'component-usage-links' }, 'Used in ', consumerListFormatter.formatToParts(consumers.map(({ name }) => name))
    .map(({ type, value }) => type === 'element' ? links[linkIndex++] : value), '.');
}

function componentBreadcrumbs({ name, group }, mode) {
  const category = breadcrumbCategories[group];
  const family = navGroupForComponent(name);
  const labels = [category, family?.breadcrumbLabel ?? family?.name, name, mode?.name]
    .filter(Boolean);
  return [
    { label: 'Components', href: '#/components/all' },
    ...labels.map((label, index) => ({ label, current: index === labels.length - 1 })),
  ];
}

export function componentPage(title, routeMode, platformId) {
  const platform = title === 'Button' && routeMode?.id === 'text-button'
    ? textButtonPlatforms.find(({ id }) => id === platformId) || textButtonPlatforms[0]
    : null;
  const mode = platform ? { ...routeMode, platform: platform.id } : routeMode;
  const record = inventory.find((item) => item.name === title);
  const definition = designIndex.find((entry) => entry.page === title && entry.mode === mode?.id);
  const registry = record.registry && prototypeRegistry[record.registry];
  const registryProperties = registry && Object.entries(registry.props)
    .filter(([key]) => title !== 'Popup Window' || (mode?.id === 'input' || key !== 'fields')
      && (mode?.id !== 'loading' || !['confirmLabel', 'cancelLabel'].includes(key)));
  const dropdownItemMode = title === 'Dropdown Menu Item' && mode;
  const iconOnly = title === 'Button' && mode?.id === 'icon-only-button';
  const isDateButton = title === 'Button' && mode?.id === 'date-button';
  const practices = !iconOnly && !isDateButton && (bestPractices[mode?.name] ?? bestPractices[title]);
  const [selector, , states, sizes] = detailsForComponent(title, mode);
  const anatomy = !iconOnly && !isDateButton && anatomyRows[title];
  const isFoundation = record.group === 'Foundations';
  const example = el('div', { class: 'specimen-frame' }, specimen(record, { primary: !isFoundation, mode }));
  const sized = sizePreviews(title, sizes, mode);
  const iconVariants = iconVariantPreviews(title, mode);
  const details = sized.length ? [] : referenceMeasurements(sizes);
  const variants = !sized.length && !isFoundation && hasVariantExamples(title, mode)
    && el('div', { class: 'component-variant-content' }, specimen(record, { mode }));
  const statusPalette = title === 'Status' && el('div', { class: 'component-size-details' });
  const { section: statusSection, hasMeasurements } = isFoundation
    ? {} : stateSection(title, states, statusPalette, mode, selector, details);
  const measurements = !['Typography', 'Logo'].includes(title) && !sized.length && !hasMeasurements
    && measuredPreview(title, example, selector, { details });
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
      statusPalette.replaceChildren(el('h3', null, 'Variant Colors'),
        dataTable(['Variant', 'Icon background', 'Text color', 'Typography'], rows, { wrap: true }));
  });
  const sizeTabs = sized.length > 0 && el('div', { class: 'detail-tabs' }, tabs(sized.map((item) => {
    const preview = el('div', { class: 'specimen-frame' }, item.sample);
    const table = measuredPreview(title, preview, item.selector || selector, {
      details: item.measurements || [], heading: 'Measurements',
    });
    return { title: item.title, glyph: null, onShow: table.refresh, content: el('div', { class: 'detail-tab-content' }, preview,
      table.output) };
  }), { label: 'Component variants' }));
  const variantSection = (sizeTabs || variants) && el('section', { class: 'reading-section' },
    el('h2', null, 'Variant Examples'), sizeTabs, variants);
  const measurementSection = measurements && el('section', { class: 'reading-section' },
    el('h2', null, 'Measurements'), measurements.output);
  const multipleStates = Object.keys(states).length > 1;
  return el('article', { class: 'component-page reading-page' },
    pageHeader(mode?.pageTitle ?? (mode?.description ? mode.name : title),
      mode?.description || (mode ? mode.name + ' options for text, statuses, and tags.' : record.description), {
      variant: 'detail', trail: componentBreadcrumbs(record, mode),
    }),
    platform ? el('section', { class: 'reading-section' },
      el('h2', null, 'Platform Styles'),
      el('div', { class: 'detail-tabs youlify-tab-section' },
        el('nav', { class: 'youlify-tabs is-underline', 'aria-label': 'Text Button Platform' },
          textButtonPlatforms.map(({ id, name }) => el('a', {
            href: componentHref('Button', 'text-button') + '&platform=' + id,
            class: 'youlify-tab-item is-medium',
            'aria-current': id === platform.id ? 'page' : null,
            'data-selected': id === platform.id || null,
          }, name))),
        el('div', { class: 'youlify-tab-panel' }, example)))
      : el('div', { class: 'reading-section' }, example),
    el('section', { class: 'reading-section component-usage' }, el('h2', null, 'Usage'), el('p', null, componentUsage(title, mode)),
      platform && el('p', null, 'Use ' + platform.primary + ' with white text for the default Primary button on ' + platform.name
        + '. Both palettes use Blue-600 for Primary hover and pressed, Gray-0 with a Gray-100 border for Secondary default, and underlined Gray-900 text for Tertiary.'),
      componentUsageLinks(title, mode?.id),
      dropdownItemMode && el('p', null, mode.id === 'multi-select' ? 'Use checkboxes when options can be selected independently.' : 'Use a single selection when users must choose one option.'),
      dropdownItemMode && el('p', null, 'Show only available options.'),
      practices && el('div', { class: 'practice-grid' },
        el('div', null, el('h3', null, 'Use'), el('ul', null, practices.do.map((label) => el('li', null, label)))),
        practices.dont && el('div', null, el('h3', null, 'Avoid'), el('ul', null, practices.dont.map((label) => el('li', null, label)))))),
    definition && el('section', { class: 'reading-section' }, el('h2', null, 'Definition'),
      dataTable(['Property', 'Value'], [
        ['Catalog group', record.group],
        ['Index ID', el('code', null, definition.id)],
        ['Required', definition.required],
        ...(definition.optional ? [['Optional or Conditional', definition.optional]] : []),
      ], { wrap: true })),
    !isFoundation && compositionSection(title, mode),
    iconVariants && el('section', { class: 'reading-section' }, el('h2', null, 'Icon Variants'),
      el('div', { class: 'detail-tabs' }, tabs(iconVariants, { label: 'Icon Variants' }))),
    multipleStates && sizeTabs && statusSection,
    variantSection,
    multipleStates && !sizeTabs && statusSection,
    measurementSection,
    !multipleStates && statusSection,
    anatomy && el('section', { class: 'reading-section' },
      el('h2', null, 'Anatomy'), dataTable(['Part', 'Purpose'], anatomy, { wrap: true })),
    registry && el('section', { class: 'reading-section' },
      el('h2', null, 'Prototype Registry'), el('p', null, registry.use),
      dataTable(['Property', 'Value'], registryProperties.map(([key, [, description, optional]]) => {
        if (title === 'Popup Window' && mode?.id === 'warning' && key === 'description') {
          return [el('code', null, key), 'Required body text'];
        }
        if (title === 'Popup Window' && mode?.id === 'input' && key === 'fields') {
          return [el('code', null, key), 'One to eight labeled text, number, or date fields'];
        }
        return [el('code', null, key), description + (optional ? ' (optional)' : '')];
      }), { wrap: true })));
}
