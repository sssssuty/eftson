import { tableContentVariants, tableHeaderVariants } from '../data/table-cell-variants.js';
import { button, el, input } from '../lib/dom.js';
import { cell, dataTable, secondaryTable } from './ui/data-table.js';
import { status, tag } from './ui/feedback.js';
import { icon } from './ui/icon.js';
import { progressMeter } from './ui/progress.js';
import { checkbox, checkboxLabel, toggle } from './ui/selection.js';

const headerTone = { Comparison1: 'comparison-blue', Comparison2: 'comparison-purple' };
const headerEdges = { 'Table Left Corner': 'start', 'Table Right Corner': 'end' };

function headerSample([id, width, kind, scenario, sorting]) {
  const sorted = scenario === 'Regular - Sorting On';
  const options = {
    kind: kind === 'Table Header Checkbox' ? 'checkbox-label' : 'text',
    edge: headerEdges[kind] || (kind === 'Table Header Checkbox' ? 'start' : 'none'),
    tone: headerTone[scenario],
  };
  const label = kind === 'Table Header Checkbox' ? checkboxLabel('Label', { size: 'sm', checked: true }) : kind;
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
    sample.replaceChildren(dataTable([cell(label, options)], [], { class: 'figma-cell-example' }));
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
  tag: () => cell(tag('Worker’s Comp'), { kind: 'tag' }),
  toggle: () => cell(toggle('Example table toggle', { checked: true }), { kind: 'toggle' }),
  notification: () => cell(icon('Dot', { label: 'New notification' }), { kind: 'notification' }),
  'checkbox - unread': () => cell(checkbox({ checked: true, 'aria-label': 'Select unread record' }), { kind: 'unread' }),
};

function contentSample([id, width, kind, usage]) {
  const example = contentExamples[kind.toLowerCase()]();
  const state = usage.endsWith('Expanded') ? 'expanded' : 'default';
  const sample = el('div', { style: { width: width + 'px' } },
    dataTable([], [[example]], { class: 'figma-cell-example', rowStates: [state] }));
  return variantCard(id, width, kind, state === 'expanded' ? 'Expanded' : 'Default', sample);
}

function variantCard(id, width, name, state, sample) {
  return el('div', { class: 'youlify-cell-variant', 'data-figma-node': id },
    el('div', { class: 'youlify-cell-variant-label' }, el('strong', null, name), el('span', null, state + ' · ' + width + ' px')),
    sample);
}

export function tableCellSpecimens(section) {
  return el('div', { class: 'youlify-cell-variants' },
    (!section || section === 'Header') && el('div', { class: 'youlify-variant-group' }, !section && el('h3', null, 'Header cells'), tableHeaderVariants.map(headerSample)),
    (!section || section === 'Body') && el('div', { class: 'youlify-variant-group' }, !section && el('h3', null, 'Content cells'), tableContentVariants.map(contentSample)));
}

export function secondaryTableSpecimen() {
  return secondaryTable(['CPT', 'Units', 'Expected payment', 'Status'], [
    ['99213', '1', '$140.00', cell(status('Paid', 'done'), { kind: 'status' })],
    ['93000', '1', '$175.00', cell(status('Needs review', 'threeQuarters'), { kind: 'status' })],
  ]);
}
