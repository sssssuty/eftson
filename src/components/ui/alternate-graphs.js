import { button, el } from '../../lib/dom.js';
import { chartAxis, chartGridlines } from './chart-axis.js';
import { tableHeaderCell } from './data-table.js';
import { categoryTag } from './feedback.js';
import { graphColor, selectionColors } from './graph-color.js';
import { card } from './surfaces.js';

export function heatmapSnapshot(columns, rows) {
  const output = el('p', { class: 'youlify-chart-output', role: 'status' });
  const scale = [5, 20, 80, 100];
  const legend = el('div', { class: 'youlify-snapshot-legend', 'aria-label': 'Intensity scale, low to high' },
    rows.map(({ color }) => el('span', { 'aria-hidden': true }, scale.map((opacity) =>
      el('i', { style: { backgroundColor: 'color-mix(in srgb, ' + graphColor(color) + ' ' + opacity + '%, transparent)' } })))),
    el('span', null, 'Low → High'));
  const table = el('table', { class: 'youlify-snapshot', 'aria-label': 'Queued claims by age and status' },
    el('thead', null, el('tr', null, ['', ...columns, 'Total'].map(tableHeaderCell))),
    el('tbody', null, rows.map(({ label, tag, color, values }) => el('tr', null,
      el('th', { scope: 'row' }, categoryTag(label, tag, { glyph: null })),
      values.map((value, index) => {
        const opacity = value >= 20 ? 100 : value >= 10 ? 25 : 5;
        const foreground = opacity === 100 ? 'gray-0' : 'gray-900';
        return el('td', {
          style: {
            '--snapshot-cell-fill': 'color-mix(in srgb, ' + graphColor(color) + ' ' + opacity + '%, transparent)',
            '--snapshot-cell-text': graphColor(foreground),
            ...selectionColors(color),
          },
        }, button(String(value), {
          tone: 'text', 'aria-label': label + ', ' + columns[index] + ', ' + value + ' claims',
          'aria-pressed': false,
          onClick: ({ currentTarget }) => {
            for (const item of table.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === currentTarget));
            output.textContent = label + ' · ' + columns[index] + ' · ' + value + ' claims';
          },
        }));
      }), el('td', { class: 'youlify-snapshot-total' }, values.reduce((sum, value) => sum + value, 0))))));
  return card('Snapshot', [
    el('p', { class: 'youlify-snapshot-description' }, 'Based on queued claims as of the last update.'),
    legend, el('div', { class: 'native-table-scroll' }, table), output,
  ]);
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const serviceTones = [
  ['Surgery', 'blue-300'], ['E&M', 'green-medium'], ['PT/OT', 'pink-medium'],
  ['Radiology', 'yellow-medium'], ['Spine Surgery', 'purple-medium'], ['Injection', 'teal-medium'],
];

export function paymentBubbleGraph(title, observations) {
  const output = el('p', { class: 'youlify-chart-output', role: 'status' });
  const xTicks = Array.from({ length: 9 }, (_, index) => currency.format(index * 500));
  const yTicks = Array.from({ length: 11 }, (_, index) => currency.format(5000 - index * 500));
  const ns = 'http://www.w3.org/2000/svg';
  const baseline = document.createElementNS(ns, 'svg');
  baseline.setAttribute('viewBox', '0 0 100 100');
  baseline.setAttribute('preserveAspectRatio', 'none');
  baseline.setAttribute('aria-hidden', 'true');
  const diagonal = document.createElementNS(ns, 'line');
  for (const [key, value] of Object.entries({ x1: 0, y1: 100, x2: 100, y2: 20, 'vector-effect': 'non-scaling-stroke' })) {
    diagonal.setAttribute(key, value);
  }
  baseline.append(diagonal, diagonal.cloneNode());
  const plot = el('div', { class: 'youlify-bubble-plot' },
    chartGridlines(yTicks.length), baseline, el('span', { class: 'youlify-bubble-baseline-label' }, 'Paid As Expected'),
    observations.map(({ expected, paid, size, opacity = 0.7, service }) => {
      const tone = serviceTones.find(([name]) => name === service)[1];
      const summary = service + ' · Expected ' + currency.format(expected) + ' · Paid ' + currency.format(paid);
      return button(null, {
        tone: 'text', class: 'youlify-bubble', 'aria-label': summary, title: summary, 'aria-pressed': false,
        style: {
          left: expected / 40 + '%', bottom: paid / 50 + '%', '--bubble-diameter': size + '%',
          '--bubble-fill': graphColor(tone), '--bubble-opacity': opacity, ...selectionColors(tone),
        },
        onClick: ({ currentTarget }) => {
          for (const point of plot.querySelectorAll('button')) point.setAttribute('aria-pressed', String(point === currentTarget));
          output.textContent = summary;
        },
      });
    }));
  const scaleLegend = (label, className, endLabels) => el('div', { class: 'youlify-bubble-legend-scale' },
    el('strong', null, label), el('span', { class: className, 'aria-label': endLabels },
      Array.from({ length: 5 }, (_, index) => el('i', { 'aria-hidden': true, style: { '--legend-step': index + 1 } }))));
  const legend = el('div', { class: 'youlify-bubble-legend' },
    scaleLegend('Volume', 'youlify-volume-scale', 'Low to high'),
    scaleLegend('Total Amount', 'youlify-amount-scale', 'Small to large'),
    el('div', { class: 'youlify-bubble-legend-scale' }, el('strong', null, 'Service Type'),
      serviceTones.map(([label, tone]) => el('span', { class: 'youlify-service-key', style: { backgroundColor: graphColor(tone) } }, label))));
  return card(title, [
    el('div', { class: 'youlify-bubble-description' },
      el('p', null, 'Avg Paid Allowed Amount'),
      el('p', null, 'Total underpayment from sample observations: ',
        currency.format(observations.reduce((sum, { expected, paid }) => sum + Math.max(expected - paid, 0), 0)))),
    el('div', { class: 'youlify-chart-scroll' },
      el('div', { class: 'youlify-bubble-chart' },
        chartAxis(yTicks, { className: 'youlify-bubble-y' }),
        plot, chartAxis(xTicks, { horizontal: true, className: 'youlify-bubble-x' }))),
    legend, output,
  ]);
}
