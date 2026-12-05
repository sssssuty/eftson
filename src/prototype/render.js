import { workflowCopy } from '../data/writing-style.js';
import { chargesPattern, paymentSummaryPattern } from '../components/claim-payment-patterns.js';
import { quickInfoPattern } from '../components/quick-info-pattern.js';
import { dismissibleWarning, specimen } from '../components/specimens.js';
import { catalogComponent } from './catalog.js';
import { navigationExample } from '../components/navigation-specimens.js';
import { renderAtomSection } from './atom-composition.js';
import { cell, dataTable, secondaryTable } from '../components/ui/data-table.js';
import { conversationTextBlurb, conversationThread } from '../components/ui/conversation.js';
import { popupWindow, showDialog } from '../components/ui/dialog.js';
import { popupPreview } from '../components/ui/popup-preview.js';
import { icon } from '../components/ui/icon.js';
import { checkbox, checkboxLabel } from '../components/ui/selection.js';
import { alertBox, status } from '../components/ui/feedback.js';
import { select } from '../components/ui/dropdown.js';
import { card, displayFormText, pageHeader, pagination } from '../components/ui/surfaces.js';
import { button, el, field, input } from '../lib/dom.js';
import { formBlock, recordBlock, wizardBlock } from './review.js';
import { referenceWorkspace, renderReferenceNode, renderWorkspaceHeading } from './reference-screen.js';
import { assignees, claimColumns, claimFixtures, claimSets, claimStatuses, money, monthlyDenials } from './fixtures.js';

const shortfall = (claim) => claim.expected - claim.paid;
const claimOrder = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
let queueSequence = 0;

export function makeRuntime() {
  return { queues: Object.create(null), month: monthlyDenials.at(-1)[0], checks: Object.create(null), forms: Object.create(null), wizards: Object.create(null), referenceScreens: Object.create(null), atoms: Object.create(null) };
}

function queueState(runtime, id, config) {
  const { source, initialQuery = '', initialSelection = [] } = config;
  const saved = Object.hasOwn(runtime.queues, id) ? runtime.queues[id] : null;
  if (saved?.source === source) return saved;
  const initial = {
    source,
    rows: structuredClone(claimFixtures.filter((claim) => claimSets[source].includes(claim.id))),
    selected: new Set(initialSelection.filter((id) => claimSets[source].includes(id))), query: initialQuery, payer: '', status: '', feedback: '',
    expanded: new Set(),
  };
  runtime.queues[id] = initial;
  return initial;
}

function claimStatus(value) {
  return status(value, { 'Needs review': 'threeQuarters', Assigned: 'half', 'Appeal drafted': 'draft', Closed: 'archived' }[value] || 'quarter');
}

function cellValue(row, column) {
  if (column === 'status') return claimStatus(row.status);
  if (column === 'shortfall') return money.format(shortfall(row));
  if (column === 'expected' || column === 'paid') return money.format(row[column]);
  return row[column] || '—';
}

function openClaim(row, opener) {
  const items = ['date', 'payer', 'cpt', 'expected', 'paid', 'shortfall', 'reason', 'assignee', 'status'];
  const body = el('div', { class: 'youlify-popup-fields' },
    el('dl', { class: 'claim-detail' }, items.map((key) => displayFormText(claimColumns[key], cellValue(row, key), { size: 'small' }))),
    row.appealReason && el('div', { class: 'review-note' }, el('strong', null, 'Appeal draft reason'), el('p', null, row.appealReason)));
  const modal = showDialog(popupWindow('Claim ' + row.id, null, body,
    [button('Close', { onClick: () => modal.close() })], { tone: 'info', side: true }));
  modal.addEventListener('close', () => opener.focus());
}

function confirmBulk(config, state, onComplete) {
  const appeal = config.action === 'appeal';
  const eligible = state.rows.filter((row) => state.selected.has(row.id) &&
    row.status !== 'Closed' && (!appeal || row.status !== 'Appeal drafted'));
  if (!eligible.length) return;
  const count = eligible.length;
  const countLabel = count + (count === 1 ? ' claim' : ' claims');
  const actionLabel = appeal ? 'Create Appeal Draft' + (count === 1 ? '' : 's') : 'Assign Claims';
  const control = appeal
    ? el('textarea', { class: 'native-control', required: true, maxLength: 300, rows: 4, autofocus: true })
    : select([{ label: 'Choose a team', value: '' }, ...assignees], { required: true, autofocus: true });
  const form = el('form', { class: 'youlify-popup-fields', id: 'bulk-action-form' },
    el('p', { class: 'affected-claims' }, eligible.map((row) => row.id).join(', ')),
    field(appeal ? 'Appeal reason' : 'Assignee', control));
  const description = appeal ? 'Create appeal drafts for ' + countLabel + '.' : 'Assign ' + countLabel + ' to a review team.';
  const submit = button(actionLabel, { type: 'submit', tone: 'solid' });
  submit.setAttribute('form', form.id);
  const modal = showDialog(popupWindow(actionLabel, description, form, [
    button('Cancel', { onClick: () => modal.close() }),
    submit,
  ]));
  control.addEventListener('input', () => control.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = control.value.trim();
    if (!value) {
      control.setCustomValidity(appeal ? workflowCopy.appealReasonRequired : 'Choose a team.');
      control.reportValidity();
      return;
    }
    for (const row of eligible) {
      row.status = appeal ? 'Appeal drafted' : 'Assigned';
      if (appeal) row.appealReason = value;
      else row.assignee = value;
    }
    state.selected.clear();
    state.feedback = appeal
      ? workflowCopy.appealDraftsCreated(count)
      : workflowCopy.claimsAssigned(count, value);
    modal.close();
    onComplete();
  });
  return modal;
}

function renderQueue(node, runtime, hooks) {
  const config = node.props;
  const state = queueState(runtime, node.id, config);
  const queueId = 'youlify-queue-' + ++queueSequence;
  const filterTrigger = button('Filters', { onClick: openFilters });
  const results = el('div', { class: 'queue-results' });
  const feedback = el('p', { class: 'queue-feedback', role: 'status' }, state.feedback);
  const selectionCount = el('p', { class: 'youlify-table-selection', role: 'status', hidden: true });
  const selectAll = checkbox({ size: 'lg', 'aria-label': 'Select all eligible visible claims' });
  const search = input({ type: 'search', placeholder: 'Search claims', value: state.query, 'aria-label': 'Search claims' });
  const summary = el('p', { class: 'queue-result-count', role: 'status' });
  const bulk = button(config.action === 'appeal' ? 'Create Appeal Draft' : 'Assign Claims', {
    tone: 'solid',
    onClick: () => confirmBulk(config, state, () => { refreshRows(); summary.focus(); }),
  });
  const payerOptions = [...new Set(state.rows.map((row) => row.payer))];
  const payer = select([{ label: 'All payers', value: '' }, ...payerOptions], { value: state.payer, 'aria-label': 'Payer', variant: 'filter' });
  const statusFilter = select([{ label: 'All statuses', value: '' }, ...claimStatuses], { value: state.status, 'aria-label': 'Status', variant: 'filter' });
  let visible = [];
  let rowChecks = [];
  let page = 1;
  let perPage = config.pageSize;
  let lastResultCount;
  const pageControls = config.pageSize && el('div', { class: 'queue-pagination' });

  const eligible = (row) => row.status !== 'Closed' && (config.action !== 'appeal' || row.status !== 'Appeal drafted');

  function syncSelection() {
    const eligibleVisible = visible.filter(eligible);
    const selectedVisible = eligibleVisible.filter((row) => state.selected.has(row.id)).length;
    selectAll.checked = Boolean(eligibleVisible.length && selectedVisible === eligibleVisible.length);
    selectAll.indeterminate = selectedVisible > 0 && selectedVisible < eligibleVisible.length;
    selectAll.disabled = eligibleVisible.length === 0;
    for (const [row, control] of rowChecks) {
      control.checked = state.selected.has(row.id);
      control.closest('tr').dataset.selected = String(control.checked);
    }
    const count = state.rows.filter((row) => eligible(row) && state.selected.has(row.id)).length;
    const hidden = count - selectedVisible;
    bulk.disabled = count === 0;
    selectionCount.hidden = !count;
    selectionCount.textContent = count ? count + ' selected' + (hidden ? ' · ' + hidden
      + (pageControls ? ' outside this page' : ' outside filters') : '') : '';
  }

  function refreshRows() {
    const query = state.query.trim().toLowerCase();
    visible = state.rows.filter((row) => (!state.payer || row.payer === state.payer) &&
      (!state.status || row.status === state.status) && Object.values(row).some((value) => String(value).toLowerCase().includes(query)));
    if (state.sort) {
      const { column, order } = state.sort;
      const value = (row) => column === 'shortfall' ? shortfall(row) : row[column] ?? '';
      visible.sort((left, right) => {
        const a = value(left);
        const b = value(right);
        const difference = typeof a === 'number' && typeof b === 'number' ? a - b : claimOrder.compare(a, b);
        return order === 'ascending' ? difference : -difference;
      });
    }
    rowChecks = [];
    feedback.textContent = state.feedback;
    summary.textContent = visible.length + (visible.length === 1 ? ' claim' : ' claims');
    const activeFilters = [state.query.trim(), state.payer, state.status].filter(Boolean).length;
    filterTrigger.replaceChildren(icon('filter'), activeFilters ? 'Filters (' + activeFilters + ')' : 'Filters');
    if (config.source === 'underpayments') hooks.showPayer?.(state.payer);
    if (pageControls) {
      const total = visible.length;
      page = Math.min(page, Math.max(1, Math.ceil(total / perPage)));
      if (total !== lastResultCount) {
        lastResultCount = total;
        pageControls.replaceChildren(pagination({
          total, page, sizes: [...new Set([perPage, 10, 25, 50])],
          onChange(nextPage, size) { page = nextPage; perPage = size; refreshRows(); },
        }));
      }
      visible = visible.slice((page - 1) * perPage, page * perPage);
    }
    if (!visible.length) {
      results.replaceChildren(el('div', { class: 'queue-empty' }, el('strong', null, workflowCopy.noClaimsMatch),
        button(workflowCopy.clearFilters, { onClick: clearFilters })));
      syncSelection();
      return;
    }
    const rowStates = [];
    const rowDetails = [];
    const rows = visible.map((row, index) => {
      const control = checkbox({ size: 'lg', disabled: !eligible(row), 'aria-label': 'Select claim ' + row.id,
        onChange: () => {
          if (control.checked) state.selected.add(row.id);
          else state.selected.delete(row.id);
          syncSelection();
        },
      });
      rowChecks.push([row, control]);
      const detail = button(config.columns.includes('id') ? 'View details' : row.id, {
        tone: 'text', size: 'sm', 'aria-label': 'View claim ' + row.id, onClick: () => openClaim(row, detail),
      });
      const id = queueId + '-detail-' + index;
      const expanded = state.expanded.has(row.id);
      const expander = button(icon(expanded ? 'chevronUp' : 'chevronDown'), {
        tone: 'text', size: 'sm', class: 'is-icon-only',
        'aria-label': 'Service lines for ' + row.id, 'aria-expanded': expanded, 'aria-controls': id,
        onClick: () => {
          const open = !state.expanded.has(row.id);
          if (open) state.expanded.add(row.id);
          else state.expanded.delete(row.id);
          expander.setAttribute('aria-expanded', String(open));
          expander.replaceChildren(icon(open ? 'chevronUp' : 'chevronDown'));
          expander.closest('tr').dataset.state = open ? 'expanded' : 'default';
          document.getElementById(id).hidden = !open;
        },
      });
      rowStates.push(expanded ? 'expanded' : 'default');
      rowDetails.push({ id, content: secondaryTable(['CPT', 'Expected payment', 'Payment received', 'Shortfall', 'Status'], [
        [row.cpt, money.format(row.expected), money.format(row.paid), money.format(shortfall(row)),
          cell(claimStatus(row.status), { kind: 'status' })],
      ], { caption: 'Service lines for ' + row.id }) });
      return [
        cell(control, { kind: 'checkbox' }),
        ...config.columns.map((column) => cell(cellValue(row, column), { kind: column === 'status' ? 'status' : 'text' })),
        cell([expander, detail], { kind: 'action' }),
      ];
    });
    const headers = config.columns.map((column, index) => cell(claimColumns[column], {
      order: state.sort?.column === column ? state.sort.order : undefined,
      onSort: () => {
        const current = state.sort?.column === column ? state.sort.order : undefined;
        state.sort = current === 'descending' ? undefined : { column, order: current === 'ascending' ? 'descending' : 'ascending' };
        refreshRows();
        results.querySelectorAll('th button')[index]?.focus({ preventScroll: true });
      },
    }));
    const table = dataTable([cell(selectAll, { kind: 'checkbox' }), ...headers, 'Details'], rows, { rowStates, rowDetails });
    const scrollLeft = results.firstElementChild?.scrollLeft || 0;
    results.replaceChildren(table);
    table.scrollLeft = scrollLeft;
    syncSelection();
  }

  function clearFilters() {
    state.payer = ''; state.status = ''; state.query = '';
    search.value = ''; payer.value = ''; statusFilter.value = '';
    refreshRows();
  }

  selectAll.addEventListener('change', () => {
    for (const row of visible.filter(eligible)) {
      if (selectAll.checked) state.selected.add(row.id);
      else state.selected.delete(row.id);
    }
    syncSelection();
  });
  search.addEventListener('input', () => { state.query = search.value; refreshRows(); });
  payer.addEventListener('change', () => { state.payer = payer.value; refreshRows(); });
  statusFilter.addEventListener('change', () => { state.status = statusFilter.value; refreshRows(); });
  summary.tabIndex = -1;
  const clear = button(workflowCopy.clearFilters, { tone: 'text', size: 'sm', onClick: clearFilters });
  function openFilters() {
    const body = el('div', { class: 'youlify-popup-fields' }, field('Search claims', search), field('Payer', payer), field('Status', statusFilter));
    const modal = showDialog(popupWindow('Claim filters', null, body,
      [clear, button('Done', { tone: 'solid', onClick: () => modal.close() })], { tone: 'info', side: true }));
    modal.addEventListener('close', () => filterTrigger.focus());
  }
  const controls = config.filters === 'panel' ? [filterTrigger] : [search, payer, statusFilter, clear];

  if (config.source === 'underpayments') {
    hooks.currentPayer = () => state.payer;
    hooks.filterByPayer = (value) => {
      state.payer = payerOptions.includes(value) && value !== state.payer ? value : '';
      payer.value = state.payer;
      refreshRows();
      return state.payer;
    };
  }
  refreshRows();
  return el('section', { class: 'prototype-block claim-queue' },
    el('div', { class: 'prototype-block-heading' }, el('h2', null, config.title), summary),
    el('div', { class: 'prototype-controls' }, controls, bulk), feedback, selectionCount, results, pageControls);
}

function renderCatalogComponent({ page, mode: modeId, pageSize, message }) {
  const { record, mode } = catalogComponent(page, modeId);
  if (pageSize) return pagination({ total: 72, sizes: [...new Set([pageSize, 10, 25, 50])] });
  if (message) return dismissibleWarning('Visible', message);
  return specimen(record, { primary: true, mode });
}

function renderMetrics({ mode }) {
  const shortfalls = claimFixtures.filter((row) => claimSets.underpayments.includes(row.id) && shortfall(row) > 0);
  const metrics = mode === 'shortfall'
    ? [['Underpaid claims', shortfalls.length], ['Total shortfall', money.format(shortfalls.reduce((sum, row) => sum + shortfall(row), 0))], ['Payers affected', new Set(shortfalls.map((row) => row.payer)).size]]
    : [['Denials in June', monthlyDenials.at(-1)[1]], ['Change from May', '−34%'], ['Six-month total', monthlyDenials.reduce((sum, [, value]) => sum + value, 0)]];
  return el('section', { class: 'metric-grid', 'aria-label': 'Summary metrics' }, metrics.map(([label, value]) =>
    card(label, el('strong', { class: 'youlify-type-h5' }, value))));
}

function chartData(mode) {
  if (mode === 'denials') return monthlyDenials;
  const groups = new Map();
  for (const row of claimFixtures.filter(({ id }) => claimSets.underpayments.includes(id))) {
    groups.set(row.payer, (groups.get(row.payer) || 0) + shortfall(row));
  }
  return [...groups.entries()];
}

function drawLine(canvas, values, max) {
  const context = canvas.getContext('2d');
  const left = 24;
  const right = canvas.width - 24;
  const height = canvas.height - 24;
  context.strokeStyle = '#2D40CB';
  context.lineWidth = 4;
  context.beginPath();
  values.forEach(([, number], index) => {
    const x = left + index * (right - left) / (values.length - 1);
    const y = height - number / max * (height - 16);
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();
}

function renderChart({ mode, style, title }, runtime, hooks) {
  const values = chartData(mode);
  const max = Math.max(...values.map(([, number]) => number));
  const formatted = (number) => mode === 'payer' ? money.format(number) : number + ' denials';
  const report = el('p', { class: 'chart-selection', role: 'status' });
  const points = [];
  const selectPoint = (name, number) => {
    if (mode === 'denials') {
      runtime.month = name;
      hooks.describeMonth?.();
      report.textContent = name + ' · ' + formatted(number);
    } else if (!hooks.filterByPayer) {
      report.textContent = name + ' · ' + formatted(number);
    }
    const selected = mode === 'payer' && hooks.filterByPayer ? hooks.filterByPayer(name) : name;
    if (mode === 'payer' && hooks.filterByPayer) {
      report.textContent = selected ? 'Claims filtered to ' + selected + ' · ' + formatted(number) : 'Payer filter cleared.';
    }
    for (const [label, point] of points) point.setAttribute('aria-pressed', String(label === selected));
  };
  for (const [name, number] of values) {
    const point = el('button', {
      type: 'button', class: 'chart-point', 'aria-label': name + ', ' + formatted(number),
      'aria-pressed': mode === 'denials' && name === runtime.month,
      onClick: () => selectPoint(name, number),
    }, style === 'bar' && el('span', { class: 'chart-track', 'aria-hidden': true },
      el('i', { style: { height: number / max * 100 + '%' } })),
    el('strong', null, name), el('span', null, formatted(number)));
    points.push([name, point]);
  }
  let line;
  if (style === 'line') {
    line = el('canvas', { width: 720, height: 140, 'aria-hidden': true });
    drawLine(line, values, max);
  }
  if (mode === 'payer') {
    hooks.showPayer = (payer) => {
      for (const [label, point] of points) point.setAttribute('aria-pressed', String(label === payer));
      const selected = values.find(([name]) => name === payer);
      report.textContent = selected ? 'Claims filtered to ' + payer + ' · ' + formatted(selected[1]) : 'Choose a payer to inspect its shortfall.';
    };
  }
  const initial = mode === 'denials' ? values.find(([name]) => name === runtime.month) : null;
  report.textContent = initial ? initial[0] + ' · ' + formatted(initial[1]) : 'Choose a payer to inspect its shortfall.';
  return el('section', { class: 'prototype-block chart-block' }, el('h2', null, title),
    line, el('div', { class: 'chart-points', style: { '--youlify-chart-point-count': String(points.length) } }, points.map(([, point]) => point)), report);
}

function renderChat(config, runtime, hooks) {
  const userTurn = el('div', { hidden: true });
  const response = el('p', { class: 'chat-response', role: 'status' }, 'Choose a month to inspect its sample denial volume.');
  const prompt = input({ required: true, maxLength: 240, placeholder: config.placeholder, 'aria-label': 'Sample denial question' });
  const form = el('form', { class: 'native-row' }, prompt, button('Ask', { tone: 'solid', type: 'submit' }));
  hooks.describeMonth = () => { response.textContent = 'Selected month: ' + runtime.month + '.'; };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!prompt.value.trim()) return;
    const [, volume] = monthlyDenials.find(([month]) => month === runtime.month);
    userTurn.replaceChildren(conversationTextBlurb(prompt.value));
    userTurn.hidden = false;
    response.textContent = 'Sample response: ' + runtime.month + ' had ' + volume + ' denials. Review the trend to choose another month.';
    prompt.value = '';
  });
  return card(config.title, el('div', { class: 'prototype-chat' }, conversationThread(userTurn, response), form));
}

function renderChecklist({ id, props }, runtime) {
  const saved = Object.hasOwn(runtime.checks, id) ? runtime.checks[id] : new Set();
  runtime.checks[id] = saved;
  return card(props.title, el('div', { class: 'review-checklist youlify-gap-12', role: 'group', 'aria-label': props.title },
    props.items.map((label) => checkboxLabel(label, {
      checked: saved.has(label), onChange: ({ target }) => {
        if (target.checked) saved.add(label);
        else saved.delete(label);
      },
    }))));
}

export function renderPrototype(spec, runtime = makeRuntime(), { embedded = false, renderPopup = popupPreview, showHeading = true } = {}) {
  const hooks = {};
  const popupOnly = embedded && spec.template === 'popup-window';
  const workspace = spec.nodes.some(({ type }) => ['analytics-report', 'denial-queue', 'denial-resolution'].includes(type));
  const nodes = popupOnly ? spec.nodes.slice(1) : spec.nodes;
  const parts = nodes.filter((node) => showHeading || node.type !== 'heading').map((node) => {
    const props = node.props;
    let piece;
    switch (node.type) {
      case 'heading':
        piece = spec.template === 'atom-composition' || spec.componentUsage === 'foundations'
          ? el('header', { class: 'prototype-atom-heading' }, el('h1', { class: 'youlify-type-h6' }, props.title),
            props.description && el('p', { class: 'youlify-type-label-medium-medium' }, props.description))
          : workspace ? renderWorkspaceHeading(spec, runtime) : pageHeader(props.title, props.description);
        break;
      case 'payment-summary': piece = paymentSummaryPattern(); break;
      case 'charges': piece = chargesPattern(); break;
      case 'quick-info': piece = quickInfoPattern(props); break;
      case 'atom-section': piece = renderAtomSection(node, runtime); break;
      case 'catalog-component': piece = renderCatalogComponent(props); break;
      case 'navigation': piece = navigationExample({ groups: props.groups }); break;
      case 'screen-section': piece = renderAtomSection(node, runtime, spec.componentUsage ?? 'catalog'); break;
      case 'popup': piece = renderPopup(props); break;
      case 'metrics': piece = renderMetrics(props); break;
      case 'chart': piece = renderChart(props, runtime, hooks); break;
      case 'queue': piece = renderQueue(node, runtime, hooks); break;
      case 'note': piece = alertBox(props.title, props.body, props.tone); break;
      case 'chat': piece = renderChat(props, runtime, hooks); break;
      case 'checklist': piece = renderChecklist(node, runtime); break;
      case 'record': piece = recordBlock(props); break;
      case 'form': piece = formBlock(node, runtime); break;
      case 'wizard': piece = wizardBlock(node, runtime); break;
      case 'analytics-report':
      case 'denial-queue':
      case 'denial-resolution': piece = renderReferenceNode(node, runtime); break;
    }
    piece.dataset.component = node.id;
    return piece;
  });
  if (hooks.currentPayer) hooks.showPayer?.(hooks.currentPayer());
  const layout = !popupOnly && spec.layout ? spec.layout
    .map((row) => row.map((id) => parts.find((part) => part.dataset.component === id)).filter(Boolean))
    .filter((row) => row.length)
    .map((row) => row.length === 1 ? row[0] : el('div', { class: 'prototype-layout-row' }, row)) : parts;
  const channels = spec.appearance.primary.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16) / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  const appearance = spec.appearance.primary.toLowerCase() === '#2d40cb' ? {} : {
    '--youlify-color-primary-default': spec.appearance.primary,
    '--youlify-button-solid-text-color': luminance > 0.179 ? '#000' : '#fff',
    '--youlify-button-solid-hover-background': 'color-mix(in srgb, var(--youlify-color-primary-default), var(--youlify-button-solid-text-color) 10%)',
    '--youlify-button-solid-pressed-background': 'color-mix(in srgb, var(--youlify-color-primary-default), var(--youlify-button-solid-text-color) 18%)',
  };
  return el('div', { class: 'prototype-ui' + (spec.appearance.compact ? ' is-compact' : ''),
    'data-button-platform': spec.platform,
    style: {
      '--youlify-prototype-primary-color': spec.appearance.primary,
      ...appearance,
      '--youlify-prototype-corner-radius': spec.appearance.radius + 'px',
    } }, workspace ? referenceWorkspace(spec, layout) : layout);
}
