import { tableContentVariants, tableHeaderVariants } from '../data/table-cell-variants.js';
import { button, el, input } from '../lib/dom.js';
import { componentHref } from '../lib/routing.js';
import { claimColumns, claimFixtures, claimSets } from '../prototype/fixtures.js';
import { cell, dataTable, secondaryTable } from './ui/data-table.js';
import { status, categoryTag } from './ui/feedback.js';
import { heatmapCell } from './ui/heatmap-cell.js';
import { icon } from './ui/icon.js';
import { progressMeter } from './ui/progress.js';
import { checkbox, checkboxLabel, toggle } from './ui/selection.js';

const headerTone = { Comparison1: 'comparison-blue', Comparison2: 'comparison-purple' };
const headerEdges = { 'Table Left Corner': 'start', 'Table Right Corner': 'end' };

function headerSample([id, width, kind, scenario, sorting]) {
  const sorted = scenario === 'Regular - Sorting On';
  const isCheckbox = kind === 'Table Header Checkbox';
  const options = {
    edge: headerEdges[kind] || (isCheckbox ? 'start' : 'none'),
    tone: headerTone[scenario],
  };
  const content = isCheckbox ? checkbox({ size: 'sm', checked: true, 'aria-label': 'Select all rows' }) : kind;
  const sample = el('div', { style: { width: width + 'px' } });
  function draw(order) {
    if (sorting === 'Yes') {
      options.order = order;
      options.sortGlyph = 'sort';
      options.onSort = () => {
        draw(order === 'ascending' ? 'descending' : 'ascending');
        sample.querySelector('button')?.focus();
      };
    }
    sample.replaceChildren(dataTable([cell(content, options)], [], { class: 'figma-cell-example' }));
  }
  draw(sorted ? 'ascending' : undefined);
  return variantCard(id, width, kind, scenario, sample);
}

const contentExamples = {
  'text primary': () => cell('Text'),
  'text with icon': () => cell(['Text', icon('Diamond')], { kind: 'text-icon' }),
  input: () => cell(input({ value: 'Input field', 'aria-label': 'Example table input' }), { kind: 'input' }),
  checkbox: () => cell(checkboxLabel('Label', { size: 'sm', checked: true }), { kind: 'checkbox-label' }),
  button: () => cell(button('Primary Button', { tone: 'solid', class: 'is-block' }), { kind: 'action' }),
  status: () => cell(status('1/4', 'quarter'), { kind: 'status' }),
  progress: () => cell([progressMeter(55, { label: 'Example table progress', showValue: false }), 'Text'], { kind: 'progress' }),
  tag: () => cell(categoryTag('Worker’s Comp', 'blue', { size: 'medium' }), { kind: 'tag' }),
  toggle: () => cell(toggle('Example table toggle', { checked: true }), { kind: 'toggle' }),
  notification: () => cell(icon('Dot', { label: 'New notification' }), { kind: 'notification' }),
  'checkbox - unread': () => cell(checkbox({ checked: true, 'aria-label': 'Select unread record' }), { kind: 'unread' }),
};

function contentSample([id, width, kind, usage]) {
  const example = contentExamples[kind.toLowerCase()]();
  const state = usage.endsWith('Expanded') ? 'expanded' : 'default';
  const sample = el('div', { style: { width: width + 'px' } },
    dataTable([], [[example]], { class: 'figma-cell-example', rowStates: [state] }));
  const label = { 'Text Primary': 'Text · No Icon', 'Text with Icon': 'Text · With Icon' }[kind] || kind;
  return variantCard(id, width, label, state === 'expanded' ? 'Expanded' : 'Default', sample);
}

function variantCard(id, width, name, state, sample) {
  return el('div', { class: 'youlify-cell-variant', 'data-figma-node': id },
    el('div', { class: 'youlify-cell-variant-label' }, el('strong', null, name === 'Progress' ? el('a', { class: 'youlify-cell-variant-link', href: componentHref('Progress') }, name) : name), el('span', null, state + ' · ' + width + ' px')),
    sample);
}

export function tableCellSpecimens(section) {
  const samples = section === 'Header' ? tableHeaderVariants.map(headerSample) : tableContentVariants.map(contentSample);
  return el('div', { class: 'youlify-cell-variants' },
    el('div', { class: 'youlify-variant-group' }, samples));
}

export function primaryTableSpecimen() {
  const statusTones = { New: 'quarter', Assigned: 'half', Closed: 'archived' };
  const rows = claimFixtures.filter(({ id }) => claimSets.clearinghouse.includes(id))
    .map(({ id, payer, reason, assignee, status: claimStatus }) => [
      id, payer, reason, assignee || '—', cell(status(claimStatus, statusTones[claimStatus]), { kind: 'status' }),
    ]);
  const headers = ['id', 'payer', 'reason', 'assignee', 'status'].map((key) => claimColumns[key]);
  return dataTable(headers, rows);
}

export function heatmapCellSpecimen(state) {
  const example = (options) => el('table', { class: 'heatmap-cell-specimen', 'aria-label': 'Heatmap cell example' },
    el('tbody', null, el('tr', null, heatmapCell('$Amount', { detail: '(Number of Claims)', ...options }))));
  const output = el('p', { class: 'youlify-chart-output', role: 'status' });
  const action = example({
    opacity: 20, state: state?.toLowerCase(),
    onClick: () => { output.textContent = 'Claim breakdown selected.'; },
  });
  if (state) return action;
  return el('div', { class: 'specimen-stack' },
    el('div', { class: 'native-row specimen-row' },
      el('div', { class: 'specimen-stack' }, el('h3', { class: 'youlify-type-label-medium-semibold' }, 'Read-only'), example()),
      el('div', { class: 'specimen-stack' }, el('h3', { class: 'youlify-type-label-medium-semibold' }, 'Interactive'), action)),
    output);
}

export function secondaryTableSpecimen() {
  return secondaryTable(['CPT', 'Units', 'Expected payment', 'Status'], [
    ['99213', '1', '$140.00', cell(status('Paid', 'done'), { kind: 'status' })],
    ['93000', '1', '$175.00', cell(status('Needs review', 'threeQuarters'), { kind: 'status' })],
  ]);
}
