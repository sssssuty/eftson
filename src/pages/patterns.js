import { select } from '../components/ui/dropdown.js';
import { patterns } from '../data/patterns.js';
import { button, el } from '../lib/dom.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { renderPrototype } from '../prototype/render.js';
import { pageHeading } from './library.js';

export function patternLibrary() {
  const listing = el('div', { class: 'component-grid pattern-grid' });
  const group = select(['All workflows', ...new Set(patterns.map((pattern) => pattern.group))],
    { 'aria-label': 'Filter patterns by workflow' });
  const summary = el('p', { class: 'catalog-result', role: 'status' });
  function draw() {
    const visible = patterns.filter((pattern) => group.value === 'All workflows' || group.value === pattern.group);
    summary.textContent = visible.length + (visible.length === 1 ? ' pattern' : ' patterns');
    listing.replaceChildren(...visible.map((pattern) =>
      el('a', { class: 'component-card', href: '#/patterns/' + pattern.id },
        el('div', { class: 'component-card-top' }, el('span', null, pattern.group)),
        el('h2', null, pattern.name), el('p', null, pattern.use))));
  }
  group.addEventListener('change', draw);
  draw();
  return el('article', { class: 'resource-page' }, pageHeading('Patterns', 'Choose a workflow pattern and try it with sample data.'), group, summary, listing);
}

export function patternPage(pattern) {
  return el('article', { class: 'resource-page pattern-page' },
    el('div', { class: 'native-row page-path' }, el('a', { href: '#/patterns' }, 'Patterns'),
      el('span', { 'aria-hidden': true }, '/'), el('span', null, pattern.group)),
    pageHeading(pattern.name, pattern.use),
    button('Open in Playground', { tone: 'solid', href: '#/playground?pattern=' + pattern.id }),
    el('div', { class: 'pattern-stage' }, renderPrototype(makePatternSpec(pattern.id))));
}
