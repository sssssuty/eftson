import { referenceSizes, referenceStates } from './reference-specimens.js';
import { cell, dataTable } from './ui/data-table.js';
import { datePicker } from './ui/date-picker.js';
import { actionDropdown, dropdownItem, dropdownItemList, select } from './ui/dropdown.js';
import { popupWindow } from './ui/dialog.js';
import { alertBox, alertIcon, chip, inputTag, status, tag } from './ui/feedback.js';
import { formList, formListRow, formListSection } from './ui/form-list.js';
import { icon } from './ui/icon.js';
import { multiSelectionInput, selectionInput } from './ui/input-elements.js';
import { characterCount, response } from './ui/input-feedback.js';
import { progressIndicator, progressMeter } from './ui/progress.js';
import { checkbox, checkboxLabel, radio, toggle } from './ui/selection.js';
import { breadcrumbs, displayFormText, pagination, tooltip, warningBanner } from './ui/surfaces.js';
import { pageHeaderExamples } from './page-header-specimens.js';
import { tabItem, tabs } from './ui/tabs.js';
import { buttonExample, checkboxExamples, chipExamples, dropdownItemExamples, inputElementExamples, tabItemExamples } from './specimens.js';
import { secondaryTableSpecimen, tableCellSpecimens } from './table-specimens.js';
import { button, el, field, input } from '../lib/dom.js';
import { renderPrototype } from '../prototype/render.js';
import { makeSpec } from '../prototype/spec.js';

const row = (...items) => el('div', { class: 'native-row specimen-row' }, items);
const sizeIds = { Small: 'sm', Medium: 'md', Large: 'lg' };
const formText = (size) => el('dl', null, displayFormText('Payer', 'Blue Shield', { size }));
const removable = (disabled = false) => inputTag('Payer: Aetna', {
  disabled, onRemove: ({ currentTarget }) => {
    const next = currentTarget.nextElementSibling || currentTarget.previousElementSibling;
    next?.focus();
    currentTarget.hidden = true;
  },
});
const statusPreview = (tone) => {
  const names = { text: 'Text', quarter: '1/4', half: '1/2', threeQuarters: '3/4', done: '4/4', denied: 'Denied',
    archived: 'Archived', draft: 'Draft', ai: 'AI', teal: 'Teal', lime: 'Lime', pink: 'Pink' };
  return status(names[tone], tone);
};
const tabGroup = (style) => tabs(['Overview', 'Claims', 'Activity'].map((title) => ({ title, content: title + ' for CLM-10482.' })), {
  label: 'Claim views', style,
});
const tagSelectors = ['Payer: Aetna', 'Medicare', 'Commercial', 'Appeals'];

const chipSizes = (size) => chipExamples(size.toLowerCase());
const tableSizes = (size) => {
  if (size === 'Secondary') return [secondaryTableSpecimen(), '.youlify-data-table'];
  if (size === 'Selection') return [dataTable(['Select', 'Claim'], [[cell(checkbox({ 'aria-label': 'Select claim' }), { kind: 'checkbox', width: 44 }), 'CLM-10482']]), 'tbody td'];
  return [dataTable(['Claim', 'Payer'], [['CLM-10482', 'Aetna']]), size === 'Header' ? 'thead th' : 'tbody td'];
};

const sizeFactories = {
  ...referenceSizes,
  Chips: chipSizes,
  Chip: chipSizes,
  Button: (size) => size === 'Icon only'
    ? row(['lg', 'md', 'sm'].map((name) => button(icon('Add'), { size: name, class: 'is-icon-only', 'aria-label': 'Add claim' })))
    : buttonExample([sizeIds[size]]),
  Checkbox: (size) => checkboxExamples(sizeIds[size]),
  'Tab Menu Item': (size) => tabItemExamples(size === 'Large with background' ? 'background' : size.toLowerCase()),
  Tag: (size) => size === 'Input tag' ? row(removable(), inputTag('Medicare')) : [row(tag('Medicare', 'blue', { size: size === 'Small' ? 'small' : 'default' }),
    tag('Appeals', 'purple', { size: size === 'Small' ? 'small' : 'default' })), '.youlify-tag'],
  'Display Form Text': (size) => formText(size.toLowerCase()),
  'Progress Indicator': (size) => row(progressIndicator(40, { size: size.toLowerCase() })),
  Tabs: (size) => tabGroup(size.toLowerCase()),
  'Page Header': (variant) => pageHeaderExamples[variant](),
  'Date Picker': (size) => size === 'Month and year'
    ? row(datePicker({ date: '2025-02-01', mode: 'month' }), datePicker({ date: '2025-02-01', mode: 'year' }))
    : datePicker({ date: '2021-02-01', range: size === 'Range' }),
  'Dropdown Menu Item': (size, mode) => dropdownItemExamples({ mode, compact: size === 'Compact' }),
  'Input Elements': (size) => [inputElementExamples(false, size), size === 'Inline feedback' ? '.youlify-input-counter' : '[data-input-element]'],
  Status: (size) => size === 'Standard' ? row(statusPreview('quarter'), statusPreview('archived')) : row(statusPreview('teal'), statusPreview('ai')),
  'Data Table': tableSizes,
  'Data Table Cell': (size) => size === 'Header' || size === 'Body'
    ? [tableCellSpecimens(size), size === 'Header' ? 'thead th' : 'tbody td'] : tableSizes(size),
};

export function sizePreviews(name, sizes, mode) {
  const create = Object.hasOwn(sizeFactories, name) && sizeFactories[name];
  if (!create || Object.keys(sizes || {}).length < 2) return [];
  return Object.entries(sizes).map(([title, note]) => {
    const rendered = create(title, mode);
    const [sample, selector] = Array.isArray(rendered) ? rendered : [rendered];
    return { title, note, sample, selector };
  });
}

function paint(node, state) {
  node.dataset.previewState = state.toLowerCase();
  return node;
}

const chipState = (state) => paint(chip('All payers', {
  withIcon: true, selected: state === 'Selected', disabled: state === 'Disabled',
}), state);

const checkboxState = (state) => {
  const label = checkboxLabel('Select claim', { checked: ['Checked', 'Pressed'].includes(state),
    indeterminate: state === 'Indeterminate', disabled: state === 'Disabled' });
  paint(label.querySelector('input'), state);
  return label;
};

const radioState = (state) => el('label', { class: 'native-row' },
  radio({ checked: state === 'Selected', disabled: state === 'Disabled' }), 'Billing review');

const dropdownState = (state, mode) => paint(dropdownItem('Billing review', {
  selected: state === 'Selected', checkboxMarker: mode?.id === 'multi-select',
  disabled: state === 'Disabled',
}), state);

const inputState = (state) => paint(input({
  placeholder: 'Claim ID', value: state === 'Invalid' ? 'CLM' : '', disabled: state === 'Disabled',
  'aria-invalid': state === 'Invalid' ? true : null,
}), state);

const inputElementState = (state) => state === 'Wrapped'
  ? multiSelectionInput([...tagSelectors, 'Follow-up'], { values: tagSelectors })
  : selectionInput(['Billing review', 'Appeals team'], {
    label: 'Review team', state: state.toLowerCase(), value: state === 'Filled' ? 'Billing review' : '',
  });

function filterState(state) {
  const field = select([{ label: 'All payers', value: '' }, 'Aetna'], {
    value: state === 'Filled' ? 'Aetna' : '', variant: 'filter', disabled: state === 'Disabled', 'aria-label': 'Payer',
  });
  const trigger = field.querySelector('button');
  if (state === 'Invalid') trigger.setAttribute('aria-invalid', 'true');
  if (state !== 'Open') return field;
  trigger.setAttribute('aria-expanded', 'true');
  return el('div', null, field, dropdownItemList([{ content: 'All payers', selected: true }, { content: 'Aetna' }], { label: 'Payers' }));
}

function tableState(state) {
  const heading = state === 'Sorted' ? cell('Claim', { order: 'ascending', onSort() {} }) : 'Claim';
  const selectable = state === 'Disabled' || state === 'Selected';
  const claim = state === 'Unread' ? cell('CLM-10482', { kind: 'unread' }) : 'CLM-10482';
  const cols = selectable ? ['Select', heading, 'Payer'] : [heading, 'Payer'];
  const cells = selectable ? [cell(checkbox({ disabled: state === 'Disabled', checked: state === 'Selected', 'aria-label': 'Select claim' }),
    { kind: 'checkbox', width: 44 }), claim, 'Aetna'] : [claim, 'Aetna'];
  const table = dataTable(cols, [cells], {
    rowStates: [state.toLowerCase()],
    rowDetails: state === 'Expanded' ? [{ content: secondaryTableSpecimen() }] : [],
  });
  if (state === 'Selected') table.querySelector('tbody tr').dataset.selected = 'true';
  return table;
}

const disclosures = (label, detail, state) => el('details', { class: 'sample-disclosure', open: state === 'Expanded' },
  el('summary', null, label), el('div', null, detail));

function editableFormState(state) {
  const editing = state === 'Editing';
  const content = state === 'View only' ? formText('large') : formListRow(field('Review note', input({
    value: 'Payment below expected amount', disabled: !editing,
  })));
  return el('div', null, formList([formListSection('Claim details', content),
    editing && row(button('Save review', { tone: 'solid' }), button('Cancel'))], {
    state: state === 'View only' ? 'view-only' : editing ? 'editing' : 'locked',
  }), state === 'Saved' && el('p', null, 'Sample review saved.'));
}

function pickerState(state) {
  const calendar = datePicker({ date: '2025-02-01', selected: state !== 'Default', range: state === 'Range', rangeEnd: '2025-02-12' });
  if (state === 'Focus') paint(calendar.querySelector('.youlify-calendar-grid button'), state);
  return calendar;
}

function analyticsState(state, chat = false) {
  const spec = makeSpec(chat ? 'denial-insights' : 'underpayments');
  spec.nodes = spec.nodes.filter(({ type }) => type === 'chart' || (chat && type === 'chat'));
  const preview = renderPrototype(spec);
  if (state === 'Selected' || state === 'Response') preview.querySelector('.chart-point').click();
  if (state === 'Response') {
    const prompt = preview.querySelector('form input');
    prompt.value = 'What was the denial volume?';
    prompt.form.dispatchEvent(new Event('submit', { cancelable: true }));
  }
  return preview;
}

const stateFactories = {
  ...referenceStates,
  Chips: chipState, Chip: chipState,
  'Character Count': (state) => characterCount({ Empty: 0, 'Within limit': 26, 'Over limit': 41 }[state], 40).counter,
  Response: (state) => response({ Success: 'Review saved.', Warning: 'Check the payer information.', Error: 'Enter an appeal reason.',
    Loading: 'Checking the claim…', 'AI response': 'Suggested appeal wording is ready.' }[state], state === 'AI response' ? 'ai' : state.toLowerCase()),
  Button: (state) => row(['solid', 'soft', 'outline', 'text'].map((tone, index) => paint(button(
    ['Save changes', 'Review', 'Cancel', 'View details'][index], {
      tone, disabled: state === 'Disabled', class: { Hover: 'is-hover', Pressed: 'is-pressed' }[state],
    }), state))),
  Checkbox: checkboxState,
  'Radio Selection Element': radioState, 'Radio Selection': radioState,
  'Dropdown Menu Item': dropdownState,
  'Dropdown Menu': (state) => state === 'Open' ? dropdownItemList([{ content: 'View details', selected: true }, { content: 'Assign claim' }], { label: 'Claim actions' })
    : state === 'Default' ? actionDropdown('Claim actions', [{ label: 'View details' }]) : dropdownState(state),
  Input: inputState, 'Input Elements': inputElementState,
  'Filter Item': filterState, 'Filter Bar & Dropdown Menu': filterState,
  'Breadcrumbs Item': (state) => state === 'Separator' ? el('span', { class: 'youlify-breadcrumb-slash' }, '/')
    : paint(breadcrumbs([{ label: 'Claims', href: state === 'Current' ? undefined : '#/templates' }], { preview: true }), state),
  Breadcrumbs: (state) => paint(breadcrumbs(state === 'Current' ? [{ label: 'Underpaid claims' }] :
    [{ label: 'Claims', href: '#/templates' }, { label: 'Underpaid claims' }], { preview: true }), state),
  'Alert Icon': (state) => {
    const tones = { Informational: 'info', 'White surface': 'success', Numbered: 'info' };
    return alertIcon(tones[state] || state.toLowerCase(), state, { white: state === 'White surface', number: state === 'Numbered' ? 1 : undefined });
  },
  Alert: (state) => alertBox({ Info: 'Review in progress', Success: 'Review saved', Warning: 'Filing deadline approaching',
    Error: 'Payment details missing' }[state], 'Review the details for this claim.', state.toLowerCase()),
  Status: (state) => {
    const tones = { Default: ['text'], '1/4 and Draft': ['quarter', 'draft'], '1/2': ['half'], '3/4': ['threeQuarters'],
      '4/4': ['done'], Denied: ['denied'], Archived: ['archived'], AI: ['ai'], 'Teal, Lime, Pink': ['teal', 'lime', 'pink'] };
    return row(tones[state].map(statusPreview));
  },
  'Tab Menu Item': (state) => tabItem('Claims', { selected: state === 'Selected', editing: state === 'Editing', disabled: state === 'Disabled' }),
  Tabs: (state) => row(paint(tabItem('Claims', { selected: state === 'Selected' }), state), tabItem('Activity')),
  'Navigation Tab': (state) => row(paint(button('Claims', { tone: 'text', role: 'tab', 'aria-selected': state === 'Selected' }), state), button('Denials', { tone: 'text' })),
  Navigation: (state) => row(paint(button('Claims', { tone: 'text', role: 'tab', 'aria-selected': state === 'Selected' }), state), button('Denials', { tone: 'text' })),
  Tag: (state) => state === 'Default' ? tag('Medicare') : removable(state === 'Disabled'),
  Steps: (state) => el('ol', { class: 'sample-steps' }, el('li', { 'aria-current': state === 'Current' ? 'step' : null }, 'Review')),
  'Data Table': tableState, 'Data Table Cell': tableState,
  'Warning Banner': (state) => state === 'Visible' ? warningBanner('Confirm payer eligibility before submitting this claim.', button('Dismiss', { tone: 'text', size: 'sm' }))
    : button('Show warning'),
  Message: (state) => el('p', { class: 'message-bubble' + (state === 'Received' ? ' reply' : '') },
    state === 'Received' ? '4 sample claims are awaiting review.' : 'Show claims awaiting review.'),
  Toggle: (state) => paint(toggle('Show closed claims', { checked: state === 'On', disabled: state === 'Disabled' }), state),
  Tooltips: (state) => paint(tooltip('Expected payment', 'The contracted amount for this service.'), state),
  'Progress Indicator': (state) => progressIndicator(state === 'Complete' ? 100 : 40),
  Progress: (state) => row(progressMeter({ Empty: 0, 'In progress': 68, Complete: 100 }[state])),
  'Form List Row & Section': (state) => formListSection('Claim details', formListRow(field('Payer',
    paint(input({ value: 'Aetna' }), state)))),
  'Form List': editableFormState,
  'Navigation Profile': (state) => disclosures('Alex Rivera', row(el('span', { class: 'native-avatar' }), 'Billing review'), state),
  'Quick Info': (state) => disclosures('What is expected payment?', 'The contracted amount for this service.', state),
  'Log In': (state) => state === 'Submitted' ? el('p', null, 'Sample form validated.')
    : field('Sample email', paint(input({ type: 'email', value: state === 'Invalid' ? 'reviewer' : 'reviewer@example.invalid' }), state)),
  Pagination: (state) => pagination({ total: state === 'Disabled' ? 0 : 72, page: state === 'Current' ? 2 : 1 }),
  'Popup Window': (state) => {
    if (state !== 'Open') return button('Open review dialog');
    const dialog = popupWindow('Review claim', 'Confirm the payment before continuing.', null,
      [button('Cancel'), button('Confirm', { tone: 'solid' })]);
    dialog.open = true;
    return dialog;
  },
  Slider: (state) => row(paint(input({ type: 'range', value: state === 'Dragging' ? 65 : 40 }), state),
    el('output', null, state === 'Dragging' ? '65%' : '40%')),
  'Date Picker': pickerState,
  Icon: (state) => el('span', { class: state === 'Disabled' ? 'youlify-text-gray-500' : null }, icon('Search', { label: 'Search' })),
  Footer: (state) => paint(el('footer', { class: 'youlify-product-footer' }, el('a', {
    href: 'mailto:onboarding@youlify.com', 'data-preview-state': state.toLowerCase(),
  }, 'Contact us'), el('small', null, 'Youlify')), state),
  'Upload & Download': (state) => state === 'Export' ? button('Download sample')
    : row(input({ type: 'file', 'aria-label': 'Choose a sample file' }), state === 'Selected' && el('span', null, 'sample-claims.json')),
  'Conversational AI': (state) => analyticsState(state, true),
  'Data Visualization Axis': (state) => analyticsState(state),
};

export function statePreview(name, state, mode) {
  return Object.hasOwn(stateFactories, name) ? stateFactories[name](state, mode) : null;
}
