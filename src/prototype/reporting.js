import { analyticsChart, heatmap, metricCard, rankedBreakdown } from '../components/ui/analytics.js';
import { datePicker } from '../components/ui/date-picker.js';
import { popupWindow, showDialog } from '../components/ui/dialog.js';
import { select } from '../components/ui/dropdown.js';
import { icon } from '../components/ui/icon.js';
import { card } from '../components/ui/surfaces.js';
import { button, downloadFile, el, field, input } from '../lib/dom.js';
import { money } from './fixtures.js';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const payers = ['Medicare', 'UnitedHealthcare', 'Aetna', 'Blue Shield', 'Cigna', 'Humana', 'UMR', 'Health Net', 'Other'];
const providers = ['Sample Provider A', 'Sample Provider B', 'Sample Provider C', 'Sample Provider D'];
const reasons = ['Bundling', 'Medical records', 'Missing information', 'Timely filing', 'Eligibility', 'Other'];
const openStates = ['Ready for review', 'Missing information', 'Preparing appeal', 'Submitted', 'Pending payer response'];
const placeNames = ['Office', 'Outpatient', 'Telehealth', 'Other'];
const procedures = ['99204', '99213', '97140'];
const variants = ['Denied', 'Paid', 'Rejected'];
const tally = (records, predicate) => records.filter(predicate).length;
const sum = (records, key) => records.reduce((total, row) => total + row[key], 0);
const distinct = (values) => [...new Set(values)];
const compactCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
const dollars = (value) => compactCurrency.format(value);

const records = months.flatMap((_, month) => payers.flatMap((payer, p) =>
  Array.from({ length: 3 + (p < 4 ? 7 - p : 0) + month % 3 }, (_, index) => {
    const n = p * 17 + index + month * 5;
    const charge = 190 + (n % 19) * 32 + p * 14;
    const allowed = Math.round(charge * (.64 + (n % 4) * .04));
    const outcome = variants[n % 5 < 3 ? 1 : n % 2 === 0 ? 0 : 2];
    return {
      date: '2025-' + String(month + 1).padStart(2, '0') + '-' + String(1 + (index * 3) % 28).padStart(2, '0'),
      paymentDate: '2025-' + String(month + 1).padStart(2, '0') + '-' + String(1 + (index * 3 + 8) % 28).padStart(2, '0'),
      month, payer, provider: providers[(n + p) % providers.length], place: placeNames[n % placeNames.length],
      procedure: procedures[(n + month) % procedures.length], reason: reasons[(n + p) % reasons.length],
      resolution: (p + index + month) % 3 ? 'Appeal letter' : 'Corrected claim', outcome, charge, allowed,
      paid: outcome === 'Paid' ? allowed : 0, openState: openStates[n % openStates.length],
    };
  })));

const choice = (label, values, handlers) => select([{ label, value: '' }, ...values], {
  'aria-label': label, variant: 'filter', leadingIcon: 'Filter', ...handlers,
});

function dateFilter(state, draw) {
  const control = button([icon('Calendar'), state.start ? 'Time period applied' : 'Time period'], { onClick: open });
  function open() {
    let dateRange = [];
    const calendar = datePicker({ date: state.start || '2025-01-01', range: true, rangeEnd: state.end,
      onChange: (value) => { dateRange = value; } });
    const modal = popupWindow('Time period', 'Select an opening and closing date for the sample report.', calendar, [
      button('Clear', { onClick: () => apply('', '') }),
      button('Apply', { tone: 'solid', onClick: () => {
        if (dateRange[0]) apply(dateRange[0], dateRange[1] || dateRange[0]);
        else modal.close();
      } }),
    ], { tone: 'info' });
    function apply(start, end) {
      Object.assign(state, { start, end });
      control.replaceChildren(icon('Calendar'), start ? 'Time period applied' : 'Time period');
      modal.close();
      draw();
    }
    showDialog(modal);
  }
  return control;
}

function reportLink(id, label, content) {
  return el('div', { class: 'template-chart-link' }, content,
    button(icon('chevronRight'), { href: '#/playground?template=' + id, tone: 'text', size: 'sm', 'aria-label': label }));
}

function payerMix(rows, key = 'payer', byPlace = false) {
  const labels = byPlace ? placeNames : key === 'payer' ? payers : distinct(rows.map((row) => row[key]));
  const dimension = byPlace ? 'place' : key;
  const subset = (label) => rows.filter((row) => row[dimension] === label);
  const axis = dimension === 'place' ? 'Place of service' : 'Payer mix';
  return [
    analyticsChart(axis + ' by claims', labels, [{ name: 'Claims', values: labels.map((label) => subset(label).length) }], { variant: 'pie' }),
    analyticsChart(axis + ' by payments', labels, [{ name: 'Paid', values: labels.map((label) => sum(subset(label), 'paid')) }], { variant: 'pie', format: dollars }),
  ];
}

function procedurePrice(rows, code, grouped = false) {
  const paid = rows.filter((row) => row.procedure === code && row.paid);
  const labels = grouped ? payers.map((_, index) => 'Payer group ' + (index + 1)) : payers;
  const values = payers.map((payer) => {
    const matches = paid.filter((row) => row.payer === payer);
    return Math.round(sum(matches, 'paid') / (matches.length || 1));
  });
  return analyticsChart('CPT code ' + code, labels, [{ name: 'Average payment', values, tone: 'blue-300' }], {
    format: dollars, benchmark: { value: Math.round(sum(paid, 'paid') / (paid.length || 1)), label: 'Average payment' },
  });
}

const amounts = { paid: 'Paid amount', charge: 'Charge amount', allowed: 'Allowed amount' };
function providerPayment(rows, amount) {
  return analyticsChart('Provider payment', providers, [{ name: amounts[amount],
    values: providers.map((name) => sum(rows.filter((row) => row.provider === name), amount)), tone: 'blue-200' }],
  { variant: 'horizontal', format: dollars });
}

function reportGrid(layout, ...columns) {
  return el('div', { class: 'template-report-board is-' + layout }, columns);
}
function reportRail(...parts) {
  return el('div', { class: 'template-report-rail' }, parts);
}

function dashboard(rows, denial) {
  const count = rows.length;
  const denied = rows.filter(({ outcome }) => outcome === 'Denied');
  const paid = tally(rows, ({ outcome }) => outcome === 'Paid');
  const total = denial ? denied : rows;
  const metrics = el('div', { class: 'template-metrics' }, [
    metricCard(denial ? 'Denied claims submitted' : 'Claims submitted', total.length.toLocaleString(), { glyph: 'Checkmark', detail: money.format(sum(total, 'charge')) }),
    metricCard(denial ? 'Total recovered' : 'Total submitted charge', money.format(sum(denial ? rows : total, denial ? 'paid' : 'charge')), { glyph: 'Claims' }),
    metricCard(denial ? 'First-pass paid rate' : 'Paid to date', denial ? Math.round(100 * paid / (count || 1)) + '%' : money.format(sum(total, 'paid')), { glyph: 'Chart - Up' }),
    denial && metricCard('Open denials', denied.length, { glyph: 'Denial' }),
    denial && metricCard('Corrected claims', tally(denied, ({ resolution }) => resolution === 'Corrected claim'), { glyph: 'File' }),
  ]);
  const monthValues = (pool, metric) => months.map((_, index) => metric(pool.filter((row) => row.month === index)));
  const stateSeries = variants.map((name, index) => ({ name, tone: ['pink-dark', 'primary-default', 'yellow-medium-2'][index],
    values: monthValues(rows, (group) => tally(group, ({ outcome }) => outcome === name)) }));
  const counts = groups => groups.map((state) => tally(denied, ({ openState }) => openState === state));
  const chart = analyticsChart(denial ? 'First claim status' : 'Review charge distribution', months, denial ? stateSeries : providers.map((name) => ({
    name, values: monthValues(rows, (group) => sum(group.filter((item) => item.provider === name), 'charge')),
  })), { format: denial ? String : dollars, line: { name: 'Total', values: monthValues(rows, (group) => denial ? group.length : sum(group, 'charge')) } });
  const supporting = denial ? reportRail(
    analyticsChart('State of open claims', openStates, [{ name: 'Open claims', values: counts(openStates) }], { variant: 'semicircle' }),
    heatmap('Open claim aging', ['0–30 days', '31–60 days', '61+ days'], reasons.slice(0, 4).map((reason) => [
      reason, [0, 1, 2].map((range) => Math.round(100 * tally(denied, (row) => row.reason === reason && Math.floor(row.month / 2) === range) / (denied.length || 1))),
    ])),
  ) : analyticsChart('Claim submission population', months, stateSeries, { variant: 'stacked' });
  return [metrics, reportGrid(denial ? 'denial-dashboard' : 'claim-review', supporting, chart), denial && el('div', { class: 'template-metrics' },
    metricCard('Denial records reviewed', denied.length), metricCard('Missing information', tally(denied, (row) => row.reason === 'Missing information')),
    metricCard('Ready for review', tally(denied, (row) => row.openState === 'Ready for review')))];
}

function denialAnalysis(rows) {
  const denied = rows.filter(({ outcome }) => outcome === 'Denied');
  const categories = ['Office', 'Outpatient', 'Telehealth', 'Other'];
  const percentage = (group, place) => Math.round(100 * tally(group, (row) => row.place === place) / (group.length || 1));
  function rank(labels, key) {
    return labels.map((label) => [label, sum(denied.filter((row) => row[key] === label), 'charge')])
      .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([label, value]) => [label, money.format(value)]);
  }
  return [el('div', { class: 'template-metrics' },
    metricCard('Total allowed', money.format(sum(rows, 'allowed')), { glyph: 'Claims' }),
    metricCard('Denial rate', denied.length + '/' + rows.length + ' (' + Math.round(100 * denied.length / (rows.length || 1)) + '%)', { glyph: 'Chart - Up' }),
    metricCard('Denied charges', money.format(sum(denied, 'charge')), { glyph: 'Denial' }),
    metricCard('Total charges', money.format(sum(rows, 'charge')), { glyph: 'File' })),
  reportGrid('denial-analysis', heatmap('Denial distribution by claim type', categories,
    reasons.map((reason) => [reason, categories.map((place) => percentage(denied.filter((row) => row.reason === reason), place))])),
  reportRail(rankedBreakdown('Denial reason breakdown', rank(reasons, 'reason')), rankedBreakdown('Payer breakdown', rank(payers, 'payer'))))];
}

function chartPair(title, charts) {
  const result = card(title, reportRail(charts));
  result.classList.add('template-chart-pair');
  return result;
}

function reportContents(view, data, state) {
  switch (view) {
    case 'payment-overview': return reportGrid('payment',
      reportLink('procedure-price', 'Open Procedure Price', procedurePrice(data, '99204')),
      reportLink('payer-mix', 'Open Payer Mix', chartPair('Payer mix', payerMix(data))),
      reportLink('provider-payment', 'Open Provider Payment', providerPayment(data, 'paid')),
      chartPair('Place of service', payerMix(data, 'payer', true)));
    case 'payer-mix': return chartPair('Payer mix', payerMix(data, state.grouping || 'payer'));
    case 'procedure-price': return procedurePrice(data, state.procedure || procedures[0], state.grouping === 'groups');
    case 'provider-payment': return providerPayment(data, state.amount || 'paid');
    case 'denial-dashboard': return dashboard(data, true);
    case 'claim-dashboard': return dashboard(data, false);
    case 'denial-analysis': return denialAnalysis(data);
  }
}

export function reportingScreen(view, state) {
  const stage = el('div', { class: 'template-report-stage' });
  const reportStatus = el('p', { class: 'template-screen-status', role: 'status', hidden: true });
  const payment = ['payment-overview', 'payer-mix', 'procedure-price', 'provider-payment'].includes(view);
  const isOverview = view === 'payment-overview';
  const isAnalysis = view === 'denial-analysis';
  function filtered() {
    return records.filter((row) => {
      const date = state.dateType === 'Payment date' ? row.paymentDate : row.date;
      return (!state.start || date >= state.start) && (!state.end || date <= state.end)
        && (!state.payer || row.payer === state.payer) && (!state.place || row.place === state.place)
        && (!state.reason || row.reason === state.reason) && (!state.resolution || row.resolution === state.resolution);
    });
  }
  const filter = (label, key, values) => choice(label, values, { value: state[key], onChange: ({ currentTarget }) => {
    state[key] = currentTarget.value;
    draw();
  } });
  const submit = button([icon('Download'), 'Download sample data'], { onClick: () => {
    const keys = ['date', 'payer', 'provider', 'procedure', 'outcome', 'reason', 'charge', 'paid'];
    const rows = filtered().map((row) => keys.map((key) => row[key]).join(','));
    downloadFile([keys.join(','), ...rows].join('\n'), 'text/csv', view + '.csv');
  } });
  const cpt = input({ type: 'search', placeholder: 'Search CPT code', value: state.procedure || '',
    'aria-label': 'Search CPT code', onInput: ({ currentTarget }) => { state.procedure = currentTarget.value.trim(); draw(); },
  });
  const toolbar = !isOverview && el('div', { class: 'template-filter-bar' },
    !payment && filter('Date type', 'dateType', ['Date of service', 'Payment date']),
    view === 'procedure-price' && cpt,
    dateFilter(state, draw),
    view === 'payer-mix' && filter('Payer name', 'payer', payers),
    view === 'payer-mix' && filter('Group by', 'grouping', [{ label: 'Payer', value: 'payer' }, { label: 'Place of service', value: 'place' }]),
    view === 'procedure-price' && filter('Payer name', 'grouping', [{ label: 'Display payer name', value: 'names' }, { label: 'Group payer names', value: 'groups' }]),
    view === 'provider-payment' && filter('Count by', 'amount', Object.entries(amounts).map(([value, label]) => ({ value, label }))),
    !payment && filter('Claim attribute', 'place', placeNames),
    isAnalysis && filter('Payer name', 'payer', payers),
    ['denial-dashboard', 'denial-analysis'].includes(view) && filter('Denial reason', 'reason', reasons),
    view === 'denial-dashboard' && filter('Resolution', 'resolution', ['Appeal letter', 'Corrected claim']),
    isAnalysis ? submit : view === 'denial-dashboard' && button([icon('Refresh'), 'Refresh'], {
      onClick: () => { draw(); reportStatus.hidden = false; reportStatus.textContent = 'Sample report refreshed.'; },
    }));
  function draw() {
    const rows = filtered();
    if (view === 'procedure-price' && state.procedure && !procedures.includes(state.procedure)) {
      stage.replaceChildren(el('p', { role: 'status' }, 'No sample payments for that CPT code. Try 99204, 99213, or 97140.'));
    } else if (!rows.length) {
      stage.replaceChildren(el('p', { role: 'status' }, 'No sample results for these filters.'));
    } else {
      stage.replaceChildren(...[reportContents(view, rows, state)].flat(Infinity).filter(Boolean));
    }
  }
  draw();
  return el('div', { class: 'template-report' }, toolbar, reportStatus, stage);
}
