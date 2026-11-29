import { dataTable } from '../components/ui/data-table.js';
import { select } from '../components/ui/dropdown.js';
import { pageHeader } from '../components/ui/surfaces.js';
import { anatomyRows, bestPractices, componentMeasurements } from '../data/components.js';
import { inventory } from '../data/inventory.js';
import { specimen } from '../components/specimens.js';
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

export function componentPage(title) {
  const record = inventory.find((item) => item.name === title);
  const registry = record.registry && prototypeRegistry[record.registry];
  const practices = bestPractices[title];
  const measurements = componentMeasurements[title];
  const anatomy = anatomyRows[title];
  return el('article', { class: 'component-page reading-page' },
    pageHeader(title, record.description, {
      variant: 'detail', trail: [{ label: 'Components', href: '#/components/all' }, { label: record.group, current: false }],
    }),
    el('section', { class: 'reading-section' },
      el('h2', null, record.group === 'Foundations' ? 'Reference' : 'Example'),
      el('div', { class: 'specimen-frame' }, specimen(record))),
    anatomy && el('section', { class: 'reading-section' },
      el('h2', null, 'Anatomy'), dataTable(['Part', 'Purpose'], anatomy, { wrap: true })),
    practices && el('section', { class: 'reading-section' },
      el('h2', null, 'Usage'), el('div', { class: 'practice-grid' },
        el('div', null, el('h3', null, 'Use'), el('ul', null, practices.do.map((label) => el('li', null, label)))),
        el('div', null, el('h3', null, 'Avoid'), el('ul', null, practices.dont.map((label) => el('li', null, label)))))),
    measurements && el('section', { class: 'reading-section' },
      el('h2', null, 'Measurements'), dataTable(['Property', 'Value'], Object.entries(measurements), { wrap: true })),
    registry && el('section', { class: 'reading-section' },
      el('h2', null, 'Prototype registry'), el('p', null, registry.use),
      dataTable(['Property', 'Value'], Object.entries(registry.props).map(([key, [, description, optional]]) =>
        [el('code', null, key), description + (optional ? ' (optional)' : '')]), { wrap: true })));
}
