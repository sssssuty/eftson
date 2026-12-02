import { referenceMiniature } from '../components/reference-specimens.js';
import { icon } from '../components/ui/icon.js';
import { select } from '../components/ui/dropdown.js';
import { templates } from '../data/templates.js';
import { button, el } from '../lib/dom.js';
import { renderPrototype } from '../prototype/render.js';
import { makeSpec } from '../prototype/spec.js';

const templateHref = (id) => '#/playground?template=' + id;

export function homePage() {
  const sample = makeSpec('underpayments');
  sample.nodes = sample.nodes.filter(({ type }) => type === 'heading' || type === 'metrics' || type === 'chart');
  return el('article', { class: 'home-page' },
    el('section', { class: 'home-hero' },
      el('div', { class: 'home-copy' },
        el('h1', null, 'Build interactive product prototypes.'),
        el('p', null, 'Use Youlify components and sample revenue cycle data to test a workflow before engineering starts.'),
        el('div', { class: 'native-row' },
          button('Open Playground', { href: '#/playground', tone: 'solid', size: 'lg' }),
          button('Browse components', { href: '#/components/all', size: 'lg' }))),
      el('div', { class: 'hero-sample', inert: true, 'aria-hidden': true },
        el('div', { class: 'hero-sample-bar' }, el('span', null, 'Youlify Prototype'), el('span', null, 'Sample preview')),
        renderPrototype(sample))),
    el('section', { class: 'home-resources', 'aria-label': 'Resources' },
      [
        ['Review components', 'See token values, live examples, and coverage across the design system.', '#/components/all'],
        ['Choose a workflow pattern', 'Try a detail panel, bulk action, analytics drilldown, or appeal flow.', '#/patterns'],
        ['Read the writing style', 'Write usable labels, action text, and feedback for revenue cycle workflows.', '#/docs/writing-style'],
      ].map(([label, description, href]) => el('a', { class: 'home-resource', href },
        el('h2', null, label), el('p', null, description), icon('chevronRight')))));
}

const templateCards = {
  clearinghouse: {
    className: 'queue-template',
    title: 'Rejected claims',
    rows: [['CLM-10465', 'Medicare', 'Needs review'], ['CLM-10448', 'Blue Shield', 'Assigned'], ['CLM-10421', 'Aetna', 'New']],
  },
  underpayments: {
    className: 'appeal-template',
    title: 'Shortfall by payer',
    rows: [['Blue Shield', '$344'], ['Medicare', '$290'], ['Aetna', '$95']],
  },
  'denial-insights': { className: 'analytics-template', title: 'Denials over six months', heights: [47, 63, 73, 36, 69, 49] },
};

function miniature(item) {
  if (item.view) return el('div', { class: 'template-reference-art', 'aria-hidden': true, inert: true },
    referenceMiniature(item.view));
  const config = templateCards[item.id];
  return el('div', { class: 'template-art ' + config.className, 'aria-hidden': true },
    el('strong', null, config.title),
    config.rows && el('div', { class: 'template-art-rows' }, config.rows.map((row) =>
      el('div', null, row.map((label) => el('span', null, label))))),
    config.heights && el('div', { class: 'template-art-bars' }, config.heights.map((height) =>
      el('i', { style: { height: height + '%' } }))));
}

export function templatesPage() {
  const grid = el('div', { class: 'template-list' });
  const category = select(['All workflows', ...new Set(templates.map((item) => item.category))], { 'aria-label': 'Workflow type' });
  const ordered = [...templates].sort((a, b) => Number(Boolean(b.view)) - Number(Boolean(a.view)));
  function update() {
    grid.replaceChildren(...ordered.filter((item) => category.value === 'All workflows' || category.value === item.category).map((item) =>
      el('article', { class: 'template-entry' }, miniature(item),
        el('div', { class: 'template-entry-content' },
          el('span', null, item.category), el('h2', null, item.name), el('p', null, item.description),
          button('Open in Playground', { href: templateHref(item.id), tone: 'solid' })))));
  }
  category.addEventListener('change', update);
  update();
  return el('article', { class: 'resource-page' },
    el('header', { class: 'page-heading' }, el('h1', null, 'Templates'),
      el('p', null, 'Start with a revenue cycle workflow and adapt it in the Playground.')),
    el('div', { class: 'template-toolbar' }, category), grid);
}
