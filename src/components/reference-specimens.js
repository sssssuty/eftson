import { button, el } from '../lib/dom.js';
import { resolutionCardExample } from './card-specimens.js';
import { appealLetterExample } from '../prototype/denial-workflow.js';
import { analyticsChart, heatmap, rankedBreakdown } from './ui/analytics.js';
import { heatmapSnapshot, paymentBubbleGraph } from './ui/alternate-graphs.js';
import { fileDropzone } from './ui/workspace.js';
import { graphDefinitions } from '../data/graphs.js';
import { graphSpecimen } from './graph-specimens.js';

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
function snapshot() {
  return heatmapSnapshot(['≤14 Days', '15–30 Days', '31–60 Days', '61–90 Days', '91–120 Days', '>120 Days'], [
    { label: 'Missing Information', tag: 'pink', color: 'pink-dark', values: [1, 2, 1, 12, 80, 1] },
    { label: 'Pending Completion', tag: 'yellow', color: 'yellow-dark', values: [1, 2, 1, 25, 0, 1] },
    { label: 'Appeal Letter Ready', tag: 'blue', color: 'primary-default', values: [1, 4, 2, 20, 0, 1] },
    { label: 'Approved for Easy Appeal', tag: 'purple', color: 'purple-dark', values: [1, 4, 2, 20, 0, 1] },
  ]);
}
function bubbles() {
  return paymentBubbleGraph('Allied', [
    { expected: 1000, paid: 2400, size: 11.5, service: 'Injection' },
    { expected: 2400, paid: 1750, size: 2, service: 'Injection' },
    { expected: 2680, paid: 2250, size: 1.5, opacity: 1, service: 'Injection' },
  ]);
}
function ranked() {
  return rankedBreakdown('Denial reason breakdown', [
    ['Medical records', '$18,300.00'], ['Bundling', '$14,000.00'], ['Missing information', '$10,560.00'],
  ]);
}
export function dropzone(state, withIcon = true) {
  const upload = fileDropzone('Supporting document', {
    required: true, disabled: state === 'Disabled', withIcon,
    file: state === 'Attached' ? new File(['Sample document'], 'sample-records.txt', { type: 'text/plain' }) : null,
  });
  if (state === 'Invalid') upload.validate();
  return upload.element;
}

export const referenceSpecimens = {
  ...Object.fromEntries(Object.keys(graphDefinitions).map((name) => [name, () => graphSpecimen(name)])),
  'Analytics Chart': () => chart(),
  Heatmap: matrix,
  'Heatmap 2': snapshot,
  'Dot Graph 2': bubbles,
  'Ranked Breakdown': ranked,
  'File Dropzone': () => dropzone('Default'),
};
export const referenceSizes = {
  'Analytics Chart': chart,
};
export const referenceStates = {
  ...Object.fromEntries(Object.keys(graphDefinitions).map((name) => [name, (state) => graphSpecimen(name, state)])),
  'Analytics Chart': (state) => state === 'Selected' ? chosen(chart('Vertical')) : chart('Vertical'),
  Heatmap: (state) => state === 'Selected' ? chosen(matrix()) : matrix(),
  'Heatmap 2': (state) => state === 'Selected' ? chosen(snapshot()) : snapshot(),
  'Dot Graph 2': (state) => state === 'Selected' ? chosen(bubbles()) : bubbles(),
  'Ranked Breakdown': (state) => state === 'Selected' ? chosen(ranked()) : ranked(),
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
  if (view === 'medical-appeal') return appealLetterExample();
  return resolutionCardExample(view === 'pending-resolution' ? 'Pending' : 'Review', { open: true });
}
