import { workflowCopy } from '../data/writing-style.js';
import { cell, dataTable } from '../components/ui/data-table.js';
import { popupWindow, showDialog } from '../components/ui/dialog.js';
import { select } from '../components/ui/dropdown.js';
import { status } from '../components/ui/feedback.js';
import { icon } from '../components/ui/icon.js';
import { checkbox } from '../components/ui/selection.js';
import { pagination } from '../components/ui/surfaces.js';
import { button, el, field, input } from '../lib/dom.js';
import { denialClaims, denialTeams } from './denial-data.js';
import { money } from './fixtures.js';

const columns = [
  ['date', 'Date of service'], ['patient', 'Patient'], ['payer', 'Payer'], ['order', 'Order of benefits'],
  ['provider', 'Provider'], ['member', 'Member ID'], ['charge', 'Charge'], ['denied', 'Denied charge'],
  ['team', 'Assignee'], ['reason', 'Denial reason'], ['resolution', 'Resolution'], ['state', 'State'],
];

export function denialQueue(state) {
  state.rows ??= structuredClone(denialClaims);
  state.selected ??= new Set();
  const data = state.rows;
  const selected = state.selected;
  const distinct = (key) => [...new Set(data.map((row) => row[key]))];
  const table = el('div', { class: 'template-denial-table' });
  const paging = el('div', { class: 'template-denial-paging' });
  const feedback = el('p', { class: 'template-screen-status', role: 'status' });
  let items = [];
  let page = 1;
  let perPage = 8;
  const lookup = (key, label) => input({ type: 'search', placeholder: label, value: state[key] || '', 'aria-label': label,
    onInput: ({ currentTarget }) => { state[key] = currentTarget.value.trim(); refresh(); },
  });
  const menu = (key, label, values) => select([{ label, value: '' }, ...values], {
    value: state[key], variant: 'filter', 'aria-label': label, onChange: ({ currentTarget }) => {
      state[key] = currentTarget.value;
      refresh();
    },
  });
  const patient = lookup('patientQuery', 'Patient name, EHR or billing account ID');
  const encounter = lookup('encounterQuery', 'Encounter ID');
  const assignee = menu('team', 'Assignee', denialTeams);
  const namedState = menu('state', 'State', distinct('state'));
  const payer = menu('payer', 'Primary payer', distinct('payer'));
  const saved = menu('saved', 'Saved views', ['Ready for submission', 'Missing information', 'Submitted']);
  const assign = button('Assign selected', { tone: 'neutral', disabled: true, onClick: openAssignment });
  const count = el('span', { class: 'youlify-type-label-small-medium' });

  function setChecked(rows, checked) {
    for (const row of rows) {
      if (checked) selected.add(row.id);
      else selected.delete(row.id);
    }
    drawRows();
  }

  function openAssignment() {
    const team = select(denialTeams, { 'aria-label': 'Assign to team' });
    const modal = popupWindow('Assign sample claims', 'Choose an assignee for the selected claims.', field('Assignee', team), [
      button('Cancel', { onClick: () => modal.close() }), button('Assign', { tone: 'solid', onClick: () => {
        const total = selected.size;
        for (const row of data) if (selected.has(row.id)) row.team = team.value;
        selected.clear();
        feedback.textContent = workflowCopy.claimsAssigned(total, team.value);
        modal.close();
        refresh();
        encounter.focus();
      } }),
    ], { tone: 'info' });
    showDialog(modal);
  }

  function moreFilters() {
    const reason = select([{ label: 'All reasons', value: '' }, ...distinct('reason')], { value: state.reason });
    const resolution = select([{ label: 'All resolutions', value: '' }, ...distinct('resolution')], { value: state.resolution });
    const modal = popupWindow('More filters', 'Narrow the queue by denial reason and resolution.',
      el('div', { class: 'template-filter-dialog' }, field('Denial reason', reason), field('Resolution', resolution)), [
        button('Cancel', { onClick: () => modal.close() }),
        button('Apply filters', { tone: 'solid', onClick: () => {
          state.reason = reason.value;
          state.resolution = resolution.value;
          modal.close();
          refresh();
        } }),
      ], { side: true, tone: 'info' });
    showDialog(modal);
  }

  function drawRows(focusKey) {
    const sortKey = state.sort || 'date';
    const ordered = [...items].sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      const order = typeof left === 'number' ? left - right : left.localeCompare(right);
      return state.descending ? -order : order;
    });
    const shown = ordered.slice((page - 1) * perPage, page * perPage);
    const selectedVisible = shown.filter(({ id }) => selected.has(id)).length;
    const selectPage = checkbox({ 'aria-label': 'Select page of claims', disabled: !shown.length,
      checked: Boolean(shown.length && selectedVisible === shown.length), indeterminate: selectedVisible > 0 && selectedVisible < shown.length,
      onChange: ({ target }) => {
        setChecked(shown, target.checked);
        table.querySelector('thead input')?.focus();
      },
    });
    const headers = [cell(selectPage, { kind: 'checkbox', width: 44 }), ...columns.map(([key, label], index) => cell(label, {
      order: sortKey === key ? state.descending ? 'descending' : 'ascending' : undefined,
      onSort: () => {
        state.descending = state.sort === key ? !state.descending : false;
        state.sort = key;
        drawRows(index);
      },
    })), 'Details'];
    const rows = shown.map((row) => [
      cell(checkbox({ checked: selected.has(row.id), 'aria-label': 'Select ' + row.id,
        onChange: ({ target }) => {
          setChecked([row], target.checked);
          table.querySelector('[aria-label="Select ' + row.id + '"]')?.focus();
        },
      }), { kind: 'checkbox' }),
      ...columns.map(([key]) => key === 'state' ? cell(status(row.state, row.tone), { kind: 'status' })
        : ['charge', 'denied'].includes(key) ? money.format(row[key]) : row[key]),
      cell(button([row.id, icon('chevronRight')], { tone: 'link', size: 'sm',
        href: '#/playground?template=' + row.template + '&claim=' + row.id, 'aria-label': 'Open ' + row.id }),
      { kind: 'action' }),
    ]);
    table.replaceChildren(shown.length ? dataTable(headers, rows, { caption: 'Sample denial management claims' })
      : el('p', { role: 'status' }, workflowCopy.noClaimsMatch));
    assign.disabled = !selected.size;
    count.textContent = items.length + (items.length === 1 ? ' claim' : ' claims') + (selected.size ? ' · ' + selected.size + ' selected' : '');
    if (focusKey != null) table.querySelectorAll('thead th button')[focusKey]?.focus();
  }

  function refresh() {
    const match = (value, query) => !query || value.toLowerCase().includes(query.toLowerCase());
    items = data.filter((row) => match([row.patient, row.ehr, row.account].join(' '), state.patientQuery)
      && match(row.id, state.encounterQuery)
      && ['team', 'payer', 'reason', 'resolution', 'state'].every((key) => !state[key] || row[key] === state[key])
      && (!state.saved || row.state === state.saved));
    const included = new Set(items.map(({ id }) => id));
    for (const id of selected) if (!included.has(id)) selected.delete(id);
    page = 1;
    perPage = 8;
    paging.replaceChildren(items.length ? pagination({ total: items.length, sizes: [8, 16, 25], onChange: (next, size) => {
      page = next; perPage = size; drawRows();
    } }) : []);
    drawRows();
  }
  const clear = button(workflowCopy.clearFilters, { tone: 'link', onClick: () => {
    for (const key of ['patientQuery', 'encounterQuery', 'team', 'payer', 'reason', 'resolution', 'state', 'saved']) state[key] = '';
    patient.value = ''; encounter.value = ''; assignee.value = ''; namedState.value = ''; payer.value = ''; saved.value = '';
    refresh();
  } });
  refresh();
  return el('section', { class: 'template-denial-queue', 'aria-label': 'Denial management queue' },
    el('div', { class: 'template-filter-bar' }, patient, encounter, assignee, namedState, payer,
      button([icon('Filter'), 'More filters'], { onClick: moreFilters }), saved, clear, assign),
    count, table, paging, feedback);
}
