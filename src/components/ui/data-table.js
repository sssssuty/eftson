import { el } from '../../lib/dom.js';
import { icon } from './icon.js';

export function cell(content, { kind = 'text', tone, order, onSort, sortGlyph, width, edge } = {}) {
  return { content, kind, tone, order, onSort, sortGlyph, width, edge };
}

function renderCell(value, heading) {
  const spec = value && typeof value === 'object' && Object.hasOwn(value, 'content') ? value : cell(value);
  const attributes = {
    class: 'youlify-data-cell is-' + spec.kind + (spec.tone ? ' has-' + spec.tone : ''),
    scope: heading ? 'col' : undefined,
    'data-edge': spec.edge,
    'aria-sort': spec.order,
    style: spec.width ? { width: spec.width + 'px' } : undefined,
  };
  if (spec.onSort) {
    const sortGlyph = spec.sortGlyph || { ascending: 'chevronUp', descending: 'chevronDown' }[spec.order] || 'sort';
    return el('th', attributes, el('button', {
      type: 'button', class: 'youlify-data-cell-sort', onClick: spec.onSort,
    }, el('span', { class: 'youlify-data-cell-label', title: spec.content }, spec.content), icon(sortGlyph, { size: 16 })));
  }
  if (spec.kind === 'text' && typeof spec.content === 'string') {
    return el(heading ? 'th' : 'td', attributes,
      el('span', { class: 'youlify-data-cell-label', title: spec.content }, spec.content));
  }
  return el(heading ? 'th' : 'td', attributes,
    el('div', { class: 'youlify-data-cell-content' }, spec.content));
}

export function tableHeaderCell(value) {
  return renderCell(value, true);
}

export function dataTable(headers, rows, { caption, class: extra = '', rowStates = [], rowDetails = [], wrap = false } = {}) {
  return el('div', { class: 'native-table-scroll ' + extra },
    el('table', { class: 'youlify-data-table' + (wrap ? ' can-wrap' : '') },
      caption && el('caption', null, caption),
      headers.length > 0 && el('thead', null, el('tr', null, headers.map(tableHeaderCell))),
      el('tbody', null, rows.map((row, index) => {
        const main = el('tr', { 'data-state': rowStates[index] }, row.map((value) => renderCell(value, false)));
        const detail = rowDetails[index];
        return [main, detail && el('tr', {
          class: 'youlify-data-table-detail', id: detail.id, hidden: rowStates[index] !== 'expanded',
        }, el('td', { colSpan: row.length }, detail.content))];
      }))));
}

export function secondaryTable(headers, rows, options) {
  return el('div', { class: 'youlify-secondary-table' }, dataTable(headers, rows, options));
}
