import { el } from '../../lib/dom.js';

export const axisPosition = (fraction) => ({ '--youlify-axis-position': fraction * 100 + '%' });

export function chartAxis(labels, { horizontal = false, className = '' } = {}) {
  return el('div', { class: 'youlify-chart-axis' + (horizontal ? ' is-horizontal' : '') + (className ? ' ' + className : '') },
    labels.map((label, index) => el('span', { style: axisPosition(index / (labels.length - 1)) }, label)));
}

export function chartGridlines(tickCount, { horizontal = false, benchmark } = {}) {
  const ticks = Array.from({ length: tickCount }, (_, index) => index / (tickCount - 1));
  const matchingTick = benchmark ? ticks.findIndex((tick) => Math.abs(tick - benchmark.position) < 1e-9) : -1;
  const lines = ticks.map((position, index) => gridline(position, index === matchingTick ? benchmark.label : null));
  if (benchmark && matchingTick === -1) lines.push(gridline(benchmark.position, benchmark.label));
  return el('div', { class: 'youlify-chart-gridlines' + (horizontal ? ' is-horizontal' : '') }, lines);
}

function gridline(position, label) {
  return el('div', {
    class: 'youlify-chart-gridline' + (label ? ' has-benchmark' : ''),
    style: axisPosition(position),
  }, label && el('span', null, label));
}
