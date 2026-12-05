import { button, el } from '../lib/dom.js';
import { money } from '../prototype/fixtures.js';
import { cell, dataTable } from './ui/data-table.js';
import { icon } from './ui/icon.js';
import { iconOnlyButton } from './ui/icon-only-button.js';
import { multiSelectionInput, selectionInput, shortTextInput } from './ui/input-elements.js';
import { checkbox } from './ui/selection.js';
import { displayFormText } from './ui/surfaces.js';
import { tabs } from './ui/tabs.js';

const dash = '—';

function summaryTable(headers, rows, { total, compact = false } = {}) {
  return dataTable(headers, total ? [...rows, total] : rows, {
    class: 'claim-pattern-table' + (compact ? ' is-compact-summary' : ''),
    rowStates: total ? [...rows.map(() => undefined), 'summary'] : [],
  });
}

export function paymentSummaryPattern() {
  const breakdown = summaryTable(
    ['Procedure Code', 'Modifier', 'Units', 'Payer', 'Charge', 'Allowed', 'Adjusted', 'Ins Paid', 'Pt Paid', 'Write-Off', 'Balance'],
    [
      ['27506', '{Modifier}', '1', 'Medicare', '$2,637.38', '$1,318.69', '$1,318.69', '$1,018.03', dash, dash, dash],
      ['', '{Modifier}', '1', 'HPSJ', '$2,637.38', '$905.34', '$1,732.04', '$0.00', dash, dash, dash],
      ['99223', '{Modifier}', '1', 'Medicare', '$338.02', '$169.01', '$169.01', '$139.48', dash, dash, dash],
      ['', '{Modifier}', '1', 'HPSJ', '$338.02', '$90.51', '$247.51', '$0.00', dash, dash, dash],
    ], { total: ['Effective', '', '', '', '$2,975.40', '$1,487.70', '$1,487.70', '$1,148.51', '$0.00', '$339.19', '$0.00'] });
  const writeOff = tabs([
    { title: 'Insurance Write-Off', glyph: null, content: summaryTable(['Procedure Code', 'Write-Off', 'Amount', 'Reasons'], [
      ['99223', '', '', ''],
      ['27506', cell(checkbox({ size: 'sm', checked: true, disabled: true, 'aria-label': 'Procedure 27506 written off' }), { kind: 'checkbox-label' }),
        dash, 'Primary – Appealed, But Still Denied'],
    ], { compact: true }) },
    { title: 'Patient Write-Off', glyph: null, content: [
      el('dl', null, displayFormText('Suggested Write-Off', '$0.00')),
      summaryTable(['Write-Off', 'Reasons'], [['$40.00', 'Requested by the office']], { compact: true }),
    ] },
    { title: 'Insurance Other', glyph: null, content: summaryTable(['Procedure Code', 'Amount', 'Reason'], [
      ['27506', '$36.92', 'Sequestration'], ['27506', '$263.74', 'Secondary Insurance Write-Off'],
      ['99223', '$4.73', 'Sequestration'], ['99223', '$33.80', 'Secondary Insurance Write-Off'],
    ], { compact: true }) },
  ], { label: 'Write-Off' });
  const responsibility = summaryTable(['Procedure Code', 'Copay', 'Co-Ins', 'Deductible', 'Total'], [
    ['27506', '$0.00', '$0.00', '$0.00', '$0.00'], ['99223', '$0.00', '$0.00', '$0.00', '$0.00'],
  ], { total: ['Total', '$0.00', '$0.00', '$0.00', '$0.00'], compact: true });
  return el('div', { class: 'claim-pattern payment-summary-pattern' },
    el('section', null, el('h3', null, 'Payment Summary'), breakdown),
    el('section', null, el('h3', null, 'Write-Off'), writeOff),
    el('section', null, el('h3', null, 'Patient Responsibility'), responsibility));
}

const initialCharges = [
  { procedure: '99024', modifiers: ['LT'], units: '1', diagnoses: ['S42.402B', 'S52.032S'] },
  { procedure: '20499', modifiers: ['LT'], units: '1', diagnoses: ['S42.402B', 'S52.032S'] },
];
const unitCharges = new Map([['99024', 1678], ['20499', 4000], ['88213', 0], ['73610', null]]);
const modifiers = ['LT', 'RT', '59'];
const diagnoses = ['S42.402B', 'S52.032S', 'S92.412D', 'S21.412D', 'S42.22A'];
const lineTotal = (line) => {
  const unitCharge = unitCharges.get(line.procedure);
  return unitCharge == null ? null : Number(line.units) * unitCharge;
};

export function chargesPattern() {
  const panel = el('section', { class: 'claim-pattern charges-pattern', 'aria-label': 'Charges' });
  const content = el('div', null);
  const feedback = el('p', { class: 'charges-feedback', role: 'status' });
  panel.append(el('h3', null, 'Charges'), content, feedback);
  let saved = structuredClone(initialCharges);
  let draft = [];
  let state = 'view-only';
  let dragging;

  function show(next, focusLabel) {
    state = next;
    panel.dataset.state = state;
    content.replaceChildren(...(state === 'view-only' ? readOnly() : editor()).filter(Boolean));
    if (focusLabel) [...content.querySelectorAll('button')].find((control) =>
      (control.getAttribute('aria-label') || control.textContent.trim()) === focusLabel)?.focus();
  }

  function readOnly() {
    const total = saved.reduce((sum, line) => sum + (lineTotal(line) ?? 0), 0);
    return [
      el('dl', null, displayFormText('Total Charge', money.format(total))),
      summaryTable(['Procedure Code', 'Modifier', 'Units', 'Diagnosis Code', 'Line Total Charge'], saved.map((line) => [
        line.procedure, line.modifiers.join(', ') || dash, line.units, line.diagnoses.join(', ') || dash,
        lineTotal(line) == null ? dash : money.format(lineTotal(line)),
      ])),
      el('div', { class: 'charges-actions' }, button([icon('Edit'), 'Correct Claim'], { onClick: () => {
        feedback.textContent = '';
        draft = structuredClone(saved);
        show('locked', 'Edit');
      } })),
    ];
  }

  function move(from, to) {
    if (from === to || to < 0 || to >= draft.length) return;
    const [line] = draft.splice(from, 1);
    draft.splice(to, 0, line);
    show('editing', 'Move charge ' + (to + 1));
  }

  function editor() {
    const editing = state === 'editing';
    const disabled = editing ? undefined : 'disabled';
    const rows = draft.map((line, index) => {
      const rowNumber = index + 1;
      const procedure = selectionInput([...unitCharges.keys()], {
        label: 'Procedure code for charge ' + rowNumber, state: disabled, value: line.procedure,
      });
      const unitCharge = el('span', null, unitChargeText(line.procedure));
      procedure.addEventListener('change', () => {
        line.procedure = procedure.value;
        unitCharge.textContent = unitChargeText(line.procedure);
      });
      const units = shortTextInput({ label: 'Units for charge ' + rowNumber, state: disabled, value: line.units, inputMode: 'numeric' });
      units.addEventListener('input', () => { line.units = units.value; });
      const tagField = (options, prop, label) => multiSelectionInput(options, {
        state: disabled, values: line[prop], label: label + ' for charge ' + rowNumber,
        onChange: (values) => { line[prop] = values; },
      });
      const handle = editing && iconOnlyButton('Drag and Drop', {
        label: 'Move charge ' + rowNumber, title: 'Drag or use Up and Down arrows to move',
        draggable: true, onDragStart: (event) => { dragging = index; event.dataTransfer.setData('text/plain', String(index)); },
        onDragEnd: () => { dragging = undefined; },
        onKeyDown: (event) => {
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
          event.preventDefault();
          move(index, index + (event.key === 'ArrowUp' ? -1 : 1));
        },
      });
      return [
        ...(editing ? [cell(handle, { kind: 'action' })] : []),
        cell(procedure, { kind: 'input' }), cell(tagField(modifiers, 'modifiers', 'Modifiers'), { kind: 'input' }),
        cell(units, { kind: 'input' }), cell(tagField(diagnoses, 'diagnoses', 'Diagnosis codes'), { kind: 'input' }),
        cell(unitCharge),
        ...(editing ? [cell([
          iconOnlyButton('Duplicate', { label: 'Duplicate charge ' + rowNumber, onClick: () => {
            draft.splice(index + 1, 0, structuredClone(line));
            show('editing', 'Duplicate charge ' + (rowNumber + 1));
          } }),
          iconOnlyButton('Trash', { label: 'Delete charge ' + rowNumber, onClick: () => {
            draft.splice(index, 1);
            show('editing', 'Add New Row');
          } }),
        ], { kind: 'action' })] : []),
      ];
    });
    const table = summaryTable([
      ...(editing ? [''] : []), 'Procedure Code', 'Modifier', 'Units', 'Diagnosis Code', 'Unit Charge', ...(editing ? [''] : []),
    ], rows);
    table.classList.add('charges-editor-table');
    if (editing) table.querySelectorAll('tbody tr').forEach((row, index) => {
      row.addEventListener('dragover', (event) => { if (dragging !== undefined) event.preventDefault(); });
      row.addEventListener('drop', (event) => {
        if (dragging === undefined) return;
        event.preventDefault();
        const from = dragging;
        dragging = undefined;
        move(from, index);
      });
    });
    return [
      table,
      editing && button([icon('Add'), 'Add New Row'], { tone: 'link', onClick: () => {
        draft.push({ procedure: '', modifiers: [], units: '', diagnoses: [] });
        show('editing', 'Add New Row');
      } }),
      el('div', { class: 'charges-actions' },
        button([icon('Edit'), 'Edit'], { 'aria-pressed': editing, onClick: () => {
          feedback.textContent = '';
          show(editing ? 'locked' : 'editing', 'Edit');
        } }),
        editing && button([icon('Save'), 'Save'], { tone: 'solid', onClick: () => {
          if (draft.some((line) => !line.procedure || !/^\d+$/.test(line.units)
            || !Number.isSafeInteger(Number(line.units)) || Number(line.units) < 1)) {
            feedback.textContent = 'Choose a procedure code and enter a positive whole number of units for each charge.';
            return;
          }
          saved = structuredClone(draft);
          show('view-only', 'Correct Claim');
          feedback.textContent = 'Charges saved.';
        } })),
    ];
  }

  show(state);
  return panel;
}

function unitChargeText(procedure) {
  const amount = unitCharges.get(procedure);
  return amount == null ? dash : money.format(amount);
}
