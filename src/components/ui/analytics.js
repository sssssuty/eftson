import { button, el } from '../../lib/dom.js';
import { tableHeaderCell } from './data-table.js';
import { chartAxis, chartGridlines } from './chart-axis.js';
import { icon } from './icon.js';
import { heatmapCell } from './heatmap-cell.js';
import { graphColor, selectionColors } from './graph-color.js';
import { card } from './surfaces.js';

const palette = ['primary-default', 'blue-600', 'blue-300', 'blue-400', 'purple-dark', 'pink-dark', 'yellow-medium-2', 'teal-dark', 'blue-200', 'gray-400'];
const color = (index) => graphColor(palette[index % palette.length]);
const tint = (tone) => tone ? graphColor(tone) : null;

export function metricCard(label, value, { glyph = 'Chart - Up', detail } = {}) {
  return el('div', { class: 'youlify-metric-card' },
    el('div', { class: 'youlify-metric-card-heading' }, icon(glyph),
      el('span', { class: 'youlify-type-label-medium-semibold' }, label)),
    el('div', { class: 'youlify-metric-card-value' }, el('strong', { class: 'youlify-type-h4' }, value),
      detail && el('small', { class: 'youlify-type-label-small-medium' }, detail)));
}

function lineOverlay(values, maximum, toneName) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'youlify-chart-line-path');
  const line = document.createElementNS(ns, 'polyline');
  line.setAttribute('points', values.map((value, i) => ((i + .5) * 100 / values.length) + ',' + (100 - value * 100 / maximum)).join(' '));
  svg.append(line);
  return el('div', { class: 'youlify-chart-line', 'aria-hidden': true, style: { '--youlify-chart-color': graphColor(toneName) } },
    svg, values.map((value, index) => el('i', { class: 'youlify-chart-point', 'data-chart-index': index, style: {
      left: (index + .5) * 100 / values.length + '%', '--youlify-chart-value': value * 100 / maximum + '%',
      ...selectionColors(toneName),
    } })));
}

export function analyticsChart(title, labels, series, {
  variant = 'vertical', format = String, line, benchmark, onSelect, colors,
} = {}) {
  const output = el('p', { class: 'youlify-chart-output', role: 'status' });
  const pie = variant === 'pie' || variant === 'semicircle';
  const stacked = variant === 'stacked';
  const horizontal = variant === 'horizontal';
  const dot = variant === 'dot';
  const connected = variant === 'line';
  const chart = card(title);
  chart.classList.add('youlify-analytics-chart');
  const choose = (label, text) => {
    output.textContent = label + ' · ' + text;
    onSelect?.(label);
  };
  if (pie) {
    const values = series[0].values;
    const total = values.reduce((sum, value) => sum + value, 0);
    const arc = variant === 'semicircle' ? 180 : 360;
    let position = 0;
    const segmentTone = (index) => colors?.[index] || palette[index % palette.length];
    const bounds = [];
    const segments = values.map((value, i) => {
      const start = position;
      position += total ? value * arc / total : 0;
      bounds.push([start, position]);
      return graphColor(segmentTone(i)) + ' ' + start + 'deg ' + position + 'deg';
    });
    if (position < 360) segments.push('transparent ' + position + 'deg 360deg');
    const disc = el('div', { class: 'youlify-chart-disc is-' + variant, 'aria-hidden': true, style: {
      '--youlify-chart-gradient': 'conic-gradient(from ' + (arc === 180 ? '-90' : '0') + 'deg, ' + segments.join(',') + ')',
    } }, arc === 180 && el('div', { class: 'youlify-chart-disc-center' }, el('strong', null, format(total)), el('small', null, series[0].name)));
    const legend = el('ul', { class: 'youlify-chart-legend' }, labels.map((label, i) =>
      el('li', null, button([el('i', { style: { '--youlify-chart-color': graphColor(segmentTone(i)), ...selectionColors(segmentTone(i)) } }), label, el('span', null, format(values[i]))], {
        tone: 'text', size: 'sm', 'aria-pressed': false,
        onClick: ({ currentTarget }) => {
          for (const entry of legend.querySelectorAll('button')) entry.setAttribute('aria-pressed', String(entry === currentTarget));
          for (const [key, value] of Object.entries(selectionColors(segmentTone(i)))) disc.style.setProperty(key, value);
          const [start, end] = bounds[i];
          disc.style.setProperty('--youlify-chart-selection-mask', 'conic-gradient(from '
            + (arc === 180 ? '-90' : '0') + 'deg, transparent 0deg ' + start + 'deg, black '
            + start + 'deg ' + end + 'deg, transparent ' + end + 'deg 360deg)');
          disc.dataset.selected = '';
          choose(label, format(values[i]));
        },
      }))));
    const body = el('div', { class: 'youlify-chart-pie-layout is-' + variant }, legend, disc);
    chart.append(body, output);
    return chart;
  }

  const tops = labels.map((_, i) => stacked ? series.reduce((sum, item) => sum + item.values[i], 0)
    : Math.max(...series.map(({ values }) => values[i])));
  const peak = Math.max(...tops, ...(line?.values ?? []), benchmark?.value ?? 0, 1);
  const increment = 10 ** Math.floor(Math.log10(peak));
  const max = Math.ceil(peak / increment) * increment;
  const markers = [1, .75, .5, .25, 0].map((step) => format(max * step));
  const columns = el('div', { class: 'youlify-chart-columns' }, labels.map((label, i) => {
    const text = series.map(({ name, values }) => name + ' ' + format(values[i])).concat(line ? line.name + ' ' + format(line.values[i]) : []).join(' · ');
    const marks = !connected && series.map(({ values, tone }, j) => {
      const mark = el('i', { class: dot ? 'youlify-chart-point' : null, style: {
        '--youlify-chart-value': values[i] * 100 / max + '%',
        '--youlify-chart-color': tint(tone) || color(j),
        ...selectionColors(tone || palette[j % palette.length]),
      } });
      return dot ? el('span', null, mark) : mark;
    });
    return button(el('span', { class: dot ? 'youlify-chart-dot-group' : 'youlify-chart-bar-group' }, marks), {
      tone: 'text', class: 'youlify-chart-mark', 'aria-label': label + ', ' + text, 'aria-pressed': false,
      onClick: ({ currentTarget, target }) => {
        for (const item of columns.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === currentTarget));
        for (const mark of columns.querySelectorAll('i')) {
          mark.toggleAttribute('data-selected', currentTarget.contains(mark) && (target.tagName !== 'I' || mark === target));
        }
        for (const mark of plot.querySelectorAll('[data-chart-index]')) {
          mark.toggleAttribute('data-selected', Number(mark.dataset.chartIndex) === i);
        }
        choose(label, text);
      },
    });
  }));
  const gridBenchmark = benchmark && { label: benchmark.label, position: horizontal ? benchmark.value / max : 1 - benchmark.value / max };
  const plot = el('div', { class: 'youlify-chart-plot is-' + variant },
    chartGridlines(markers.length, { horizontal, benchmark: gridBenchmark }), columns,
    connected && series.map(({ values, tone }, index) => lineOverlay(values, max, tone || palette[index % palette.length])),
    line && lineOverlay(line.values, max, line.tone || 'gray-900'));
  const axis = chartAxis(horizontal ? [...markers].reverse() : markers, { horizontal });
  const labelsAxis = el('div', { class: 'youlify-chart-labels' }, labels.map((label) => el('span', { title: label }, label)));
  const items = series.concat(line ? [{ name: line.name, tone: line.tone || 'gray-900' }] : []);
  const legend = items.length > 1 && el('ul', { class: 'youlify-chart-series' }, items.map(({ name, tone }, i) =>
    el('li', null, el('i', { style: { '--youlify-chart-color': tint(tone) || color(i) } }), name)));
  chart.append(el('div', { class: 'youlify-chart-scroll' },
    el('div', { class: 'youlify-chart-grid is-' + variant, style: { '--youlify-chart-count': labels.length } }, axis, plot, labelsAxis)), legend, output);
  return chart;
}

export function heatmap(title, columns, rows, { onSelect } = {}) {
  const selection = el('p', { class: 'youlify-chart-output', role: 'status' });
  const headings = el('tr', null, ['Denial reason', ...columns].map(tableHeaderCell));
  const body = rows.map(([reason, values]) => {
    const cells = values.map((value, index) => {
      const label = value + '%';
      if (value >= 20) return heatmapCell(label);
      return heatmapCell(label, {
        opacity: value >= 10 ? 20 : value > 0 ? 10 : 0,
        label: reason + ', ' + columns[index] + ', ' + label,
        selected: false, onClick: ({ currentTarget }) => {
          for (const item of board.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === currentTarget));
          selection.textContent = reason + ' · ' + columns[index] + ' · ' + value + '%';
          onSelect?.(reason, columns[index]);
        },
      });
    });
    return el('tr', null, el('th', { scope: 'row' }, reason), cells);
  });
  const table = el('table', { class: 'youlify-heatmap', 'aria-label': title },
    el('thead', null, headings), el('tbody', null, body));
  const board = card(title, [el('div', { class: 'native-table-scroll' }, table), selection]);
  return board;
}

export function rankedBreakdown(title, rows) {
  const list = el('ol', { class: 'youlify-ranked-breakdown' }, rows.map(([label, value]) => el('li', null,
    button([el('span', null, label), el('strong', null, value)], {
      tone: 'text', 'aria-pressed': false,
      onClick: ({ currentTarget }) => {
        for (const item of list.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === currentTarget));
      },
    }))));
  return card(title, list);
}
