import { button, el } from '../lib/dom.js';
import { claimDocumentExample, comparisonExample } from '../prototype/denial-workflow.js';
import { analyticsChart, heatmap, metricCard, rankedBreakdown } from './ui/analytics.js';
import { fileDropzone, productSidebar, resolutionSection } from './ui/workspace.js';
import { graphDefinitions } from '../data/graphs.js';
import { graphSpecimen } from './graph-specimens.js';

export function sidebar(condensed, withIcon = true) {
  const message = el('p', { role: 'status' }, 'Payment Analysis');
  const items = [['Payment Analysis', 'Claims'], ['Payer Mix', 'Chart - Pie Chart'], ['Provider Payment', 'People']];
  const navigation = productSidebar([{ title: 'Reporting', items: items.map(([label, glyph], index) => ({
    label, glyph: withIcon ? glyph : null, current: index === 0,
    onClick: ({ currentTarget }) => {
      for (const item of navigation.querySelectorAll('[aria-current]')) item.removeAttribute('aria-current');
      currentTarget.setAttribute('aria-current', 'page');
      message.textContent = label;
    },
  })) }], { condensed });
  return el('div', { class: 'native-row' }, navigation, message);
}

const labels = ['Jan', 'Feb', 'Mar', 'Apr'];
const monthly = [
  { name: 'Paid', values: [23, 30, 29, 35], tone: 'primary-default' },
  { name: 'Denied', values: [8, 13, 10, 15], tone: 'pink-dark' },
];
function chart(variant = 'Combined') {
  const types = { Vertical: 'vertical', Horizontal: 'horizontal', Stacked: 'stacked', Combined: 'vertical', Pie: 'pie', Semicircle: 'semicircle' };
  const pie = ['Pie', 'Semicircle'].includes(variant);
  return analyticsChart(pie ? 'Claims by payer' : 'Claim submissions', pie ? ['Medicare', 'Aetna', 'Blue Shield', 'UMR'] : labels,
    ['Stacked', 'Combined'].includes(variant) ? monthly : [monthly[0]], {
      variant: types[variant], line: variant === 'Combined' ? { name: 'Total', values: [31, 43, 39, 50] } : null,
    });
}
function matrix() {
  return heatmap('Denial distribution', ['Office', 'Outpatient', 'Other'], [
    ['Bundling', [35, 13, 2]], ['Medical records', [23, 14, 6]], ['Missing information', [12, 5, 1]],
  ]);
}
function chosen(element) {
  element.querySelector('button')?.click();
  return element;
}
export function dropzone(state, withIcon = true) {
  const upload = fileDropzone('Supporting document', {
    required: true, disabled: state === 'Disabled', withIcon,
    file: state === 'Attached' ? new File(['Sample document'], 'sample-records.txt', { type: 'text/plain' }) : null,
  });
  if (state === 'Invalid') upload.validate();
  return upload.element;
}

export function metricCardSpecimen(withIcon = true) {
  return metricCard('Denied claims submitted', '180', {
    glyph: withIcon ? 'Denial' : null, detail: '$42,860.00 in denied charges',
  });
}
function panel(variant = 'Review', open = true) {
  return resolutionSection('Resolution: ' + (variant === 'Pending' ? 'Pending' : 'Appeal letter'),
    el('p', null, 'Review the sample documentation before continuing.'), { open, tone: variant.toLowerCase() });
}

export const referenceSpecimens = {
  ...Object.fromEntries(Object.keys(graphDefinitions).map((name) => [name, () => graphSpecimen(name)])),
  'Product Sidebar': () => sidebar(false),
  'Metric Card': () => metricCardSpecimen(),
  'Analytics Chart': () => chart(),
  Heatmap: matrix,
  'Ranked Breakdown': () => rankedBreakdown('Denial reason breakdown', [
    ['Medical records', '$18,300.00'], ['Bundling', '$14,000.00'], ['Missing information', '$10,560.00'],
  ]),
  'Resolution Section': () => panel('Review'),
  'File Dropzone': () => dropzone('Default'),
  'Document Preview': claimDocumentExample,
  'Claim Comparison': comparisonExample,
};
export const referenceSizes = {
  'Product Sidebar': (size) => sidebar(size === 'Condensed'),
  'Analytics Chart': chart,
  'Resolution Section': panel,
};
export const referenceStates = {
  ...Object.fromEntries(Object.keys(graphDefinitions).map((name) => [name, (state) => graphSpecimen(name, state)])),
  'Product Sidebar': (state) => sidebar(state === 'Condensed'),
  'Analytics Chart': (state) => state === 'Selected' ? chosen(chart('Vertical')) : chart('Vertical'),
  Heatmap: (state) => state === 'Selected' ? chosen(matrix()) : matrix(),
  'Resolution Section': (state) => panel('Review', state === 'Expanded'),
  'File Dropzone': dropzone,
};

export function referenceMiniature(view) {
  if (view === 'payer-mix') return chart('Pie');
  if (view === 'provider-payment') return chart('Horizontal');
  if (view === 'denial-analysis') return matrix();
  if (view === 'denial-dashboard') return chart('Semicircle');
  if (view === 'claim-dashboard') return chart('Stacked');
  if (view === 'procedure-price' || view === 'payment-overview') return chart('Vertical');
  if (view === 'denial-queue') return el('div', { class: 'template-miniature-queue' },
    ['ENC-10482 · Ready for submission', 'ENC-10483 · Missing information', 'ENC-10484 · Corrected claim'].map((label) =>
      el('div', null, button(label, { tone: 'text', size: 'sm' }))));
  if (view === 'medical-appeal') return claimDocumentExample();
  return panel(view === 'pending-resolution' ? 'Pending' : 'Review');
}
