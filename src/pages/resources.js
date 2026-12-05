import { icon } from '../components/ui/icon.js';
import { button, el } from '../lib/dom.js';
import { renderPrototype } from '../prototype/render.js';
import { makeSpec } from '../prototype/spec.js';
import { pageHeading } from './library.js';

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
        ['Choose a workflow pattern', 'Try Payment Summary and Charges with sample data.', '#/patterns'],
        ['Read the writing style', 'Write usable labels, action text, and feedback for revenue cycle workflows.', '#/docs/writing-style'],
      ].map(([label, description, href]) => el('a', { class: 'home-resource', href },
        el('h2', null, label), el('p', null, description), icon('chevronRight')))));
}

export function templatesPage() {
  return el('article', { class: 'resource-page templates-page' },
    pageHeading('Templates', 'No templates are listed.', { compact: true }));
}
