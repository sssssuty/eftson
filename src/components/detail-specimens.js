import { agenticProcessExample } from './agentic-process-card-specimens.js';
import { buttonExample } from './button-specimens.js';
import { navigationExample, navigationMoleculeExample, navigationOptionExample, primaryNavigationSectionLabelExample, secondaryNavigationExample } from './navigation-specimens.js';
import { chipFamilyExample, chipFamilyState } from './chip-specimens.js';
import { fileUploadExample, fileUploadVariant } from './file-upload-specimens.js';
import { dropzone, referenceSizes, referenceStates } from './reference-specimens.js';
import { cell, dataTable } from './ui/data-table.js';
import { datePicker } from './ui/date-picker.js';
import { dialog, showDialog } from './ui/dialog.js';
import { messageBox } from './ui/message-box.js';
import { conversationTextBlurb } from './ui/conversation.js';
import { dropdownItem, dropdownMenu, select } from './ui/dropdown.js';
import { popupExample } from './popup-specimens.js';
import { alertIcon, chip, inputTag, status, categoryTag } from './ui/feedback.js';
import { formList, formListRow, formListSection } from './ui/form-list.js';
import { icon } from './ui/icon.js';
import { selectionInput } from './ui/input-elements.js';
import { response } from './ui/input-feedback.js';
import { progressIndicator, progressMeter } from './ui/progress.js';
import { checkbox, checkboxLabel, radioLabel, toggle } from './ui/selection.js';
import { breadcrumbs, displayFormText, pagination, steps } from './ui/surfaces.js';
import { pageHeaderExamples } from './page-header-specimens.js';
import { buttonTabState, tabGroupSpecimen, tabItemSpecimen } from './tab-specimens.js';
import { checkboxExamples, chipExamples, dismissibleWarning, dropdownExample, dropdownItemExamples, filterExample, formListExample, informationIconExample, inlineFeedbackExample, inputElementExample, inputFieldExample, notificationPopupExample, sliderExample } from './specimens.js';
import { button, el, field, input } from '../lib/dom.js';
import { heatmapCellSpecimen } from './table-specimens.js';
import { inputControlModes } from '../data/componentNav.js';

const row = (...items) => el('div', { class: 'native-row specimen-row' }, items);
const iconVariantFactories = {
  Button: (withIcon, mode) => buttonExample({ withIcon, mode }),
  'Dropdown Menu Item': (withIcon, mode) => dropdownItemExamples({ mode, primary: true, glyph: withIcon ? 'Diamond' : null }),
  Chips: (withIcon) => chip('All payers', { withIcon }),
  Checkbox: (withText) => checkboxExamples('md', withText),
  Status: (withIcon) => status('Needs review', 'threeQuarters', { withIcon }),
  'Underline Tabs Item': (withIcon) => el('div', { class: 'specimen-stack' }, ['Default', 'Selected'].map((state) =>
    row(el('span', { class: 'youlify-type-label-small-medium' }, state), tabItemSpecimen('underline', state, { withIcon })))),
  'Category Tag': (withIcon) => row(...['default', 'small'].map((size) =>
    categoryTag('Worker’s Comp', 'teal', { size, glyph: withIcon ? 'Diamond' : null }))),
  'Filter Item': (withIcon) => filterExample(false, withIcon),
  'Dropdown Menu': (withIcon) => dropdownExample(withIcon ? 'Diamond' : null),
  'Filter Bar & Dropdown Menu': (withIcon) => filterExample(true, withIcon),
  'Underline Tab': (withIcon) => tabGroupSpecimen('underline', { withIcon }),
  'File Dropzone': (withIcon) => dropzone('Default', withIcon),
  'File Upload': (withIcon) => fileUploadExample('Attached', withIcon),
};

export function iconVariantPreviews(name, mode) {
  if (name === 'Button' && mode && mode.id !== 'text-button') return null;
  if (name === 'Chip' && mode?.id && mode.id !== 'functional-chip') return null;
  const preview = Object.hasOwn(iconVariantFactories, name) && iconVariantFactories[name];
  if (!preview) return null;
  return (name === 'Checkbox' ? [false, true] : [true, false]).map((withIcon) => ({
    title: name === 'Checkbox' ? (withIcon ? 'Icon + Text' : 'Icon Only') : (withIcon ? 'With Icon' : 'No Icon'),
    glyph: null,
    content: el('div', { class: 'specimen-frame' }, preview(withIcon, mode)),
  }));
}
const sizeIds = { Small: 'sm', Medium: 'md', Large: 'lg' };
function formTextExamples(sizeName) {
  const size = sizeName.toLowerCase();
  const large = size === 'large';
  const small = size === 'small';
  const label = 'Display Content ' + sizeName;
  const action = (text, glyph, leading = false) => {
    const symbol = icon(glyph, { size: small ? 12 : 16 });
    return button([leading && symbol, el('span', null, text), !leading && symbol], {
      tone: 'link', class: 'youlify-form-display-action',
      onClick: () => showDialog(dialog(text, el('p', null, 'This action uses sample data.'))),
    });
  };
  const cta = () => large ? action('PDF', 'File', true) : action('Primary Button', 'Edit');
  const examples = [
    ['Text Only', displayFormText(label, 'Placeholder text', { size })],
    [large ? 'With Icon' : 'With CTA', displayFormText(label, null, { size, action: cta() })],
    ['Light on Dark', displayFormText(label, null, { size, action: cta(), light: true })],
    ['With Button', displayFormText(label, '4567982', {
      size, action: large ? action('PDF', 'File') : action('Primary Button', small ? 'Add' : 'Diamond'),
    })],
  ];
  return el('div', { class: 'form-display-examples' }, examples.map(([title, example]) =>
    el('div', null, el('h3', { class: 'youlify-type-label-medium-semibold' }, title), el('dl', null, example))));
}
const categoryTagTones = [
  ['Teal', 'teal'], ['Lime', 'lime'], ['Pink', 'pink'], ['Blue', 'blue'], ['Purple', 'purple'],
  ['Yellow', 'yellow'], ['Muted gray', 'muted-gray'], ['Green', 'green'], ['Red', 'red'],
  ['Dark gray', 'dark-gray'], ['Dark green', 'dark-green'], ['Dark orange', 'dark-orange'],
  ['Dark red', 'dark-red'], ['Dark purple', 'dark-purple'], ['Dark blue', 'dark-blue'],
];
const statusPreview = (tone) => {
  const names = { text: 'Text', quarter: '1/4', half: '1/2', threeQuarters: '3/4', done: '4/4', denied: 'Denied',
    archived: 'Archived', draft: 'Draft', ai: 'AI', teal: 'Teal', lime: 'Lime', pink: 'Pink' };
  return status(names[tone], tone);
};
const chipSizes = (size) => chipExamples(size.toLowerCase());
const tableSizes = (size) => {
  if (size === 'Selection') return [dataTable(['Select', 'Claim'], [[cell(checkbox({ 'aria-label': 'Select claim' }), { kind: 'checkbox', width: 44 }), 'CLM-10482']]), 'tbody td'];
  return [dataTable(['Claim', 'Payer'], [['CLM-10482', 'Aetna']]), size === 'Header' ? 'thead th' : 'tbody td'];
};

const sizeFactories = {
  ...referenceSizes,
  Chips: chipSizes,
  Chip: (size, mode) => chipFamilyExample(mode, { size: size.toLowerCase() }),
  Button: (size, mode) => buttonExample({ mode, size: sizeIds[size], placements: true }),
  Checkbox: (size) => checkboxExamples(sizeIds[size]),
  'Information Icon Symbol': informationIconExample,
  'File Upload': fileUploadVariant,
  'Form Input': (name) => inputFieldExample(inputControlModes.find((mode) => mode.name === name).id),
  'Category Tag': (size) => row(categoryTagTones.map(([label, tone]) =>
    categoryTag(label, tone, { size: size === 'Small' ? 'small' : 'default' }))),
  'Form Display Text': formTextExamples,
  'Progress Indicator': (size) => row(progressIndicator(40, { size: size.toLowerCase() })),
  'Page Header': (variant) => pageHeaderExamples[variant](),
  'Date Picker': (size) => size === 'Month and year'
    ? row(datePicker({ date: '2025-02-01', mode: 'month' }), datePicker({ date: '2025-02-01', mode: 'year' }))
    : datePicker({ date: '2021-02-01', range: size === 'Range' }),
  'Dropdown Menu Item': (variant, mode) => dropdownItemExamples({ mode, variant }),
  Status: (size) => size === 'Standard' ? row(statusPreview('quarter'), statusPreview('archived')) : row(statusPreview('teal'), statusPreview('ai')),
  'Primary Table': tableSizes,
};

export function sizePreviews(name, sizes, mode) {
  const create = Object.hasOwn(sizeFactories, name) && sizeFactories[name];
  if (!create || Object.keys(sizes || {}).length < 2) return [];
  return Object.entries(sizes).map(([title, measurements]) => {
    const rendered = create(title, mode);
    const [sample, selector] = Array.isArray(rendered) ? rendered : [rendered];
    return { title, measurements, sample, selector };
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

const radioState = (state) => radioLabel('Billing review', {
  checked: state === 'Selected' || state === 'Selected and disabled',
  disabled: state === 'Disabled' || state === 'Selected and disabled',
});

const dropdownState = (state, mode) => paint(dropdownItem('Billing review', {
  selected: state === 'Selected', checkboxMarker: mode?.id === 'multi-select',
  disabled: state === 'Disabled',
}), state);


function filterState(state) {
  const field = select([{ label: 'All payers', value: '' }, 'Aetna'], {
    value: state === 'Filled' ? 'Aetna' : '', variant: 'filter', disabled: state === 'Disabled', 'aria-label': 'Payer',
  });
  const trigger = field.querySelector('button');
  if (state === 'Invalid') trigger.setAttribute('aria-invalid', 'true');
  if (state !== 'Open') return field;
  trigger.setAttribute('aria-expanded', 'true');
  return el('div', null, field, dropdownMenu([dropdownItem('All payers', { selected: true }), dropdownItem('Aetna')], { specimen: true }));
}

function tableState(state) {
  const heading = state === 'Sorted' ? cell('Claim', { order: 'ascending', onSort() {} }) : 'Claim';
  const selectable = state === 'Disabled' || state === 'Selected';
  const claim = state === 'Unread' ? cell('CLM-10482', { kind: 'unread' }) : 'CLM-10482';
  const cols = selectable ? ['Select', heading, 'Payer'] : [heading, 'Payer'];
  const cells = selectable ? [cell(checkbox({ disabled: state === 'Disabled', checked: state === 'Selected', 'aria-label': 'Select claim' }),
    { kind: 'checkbox', width: 44 }), claim, 'Aetna'] : [claim, 'Aetna'];
  const table = dataTable(cols, [cells], { rowStates: [state.toLowerCase()] });
  if (state === 'Selected') table.querySelector('tbody tr').dataset.selected = 'true';
  return table;
}

function editableFormState(state) {
  if (state === 'View Only') return formList([formListSection('Claim details',
    el('dl', null, displayFormText('Payer', 'Blue Shield')))], { state: 'view-only' });
  return formListExample(true, { initiallyEditing: state === 'Editing', compact: true });
}

function pickerState(state) {
  const calendar = datePicker({ date: '2025-02-01', selected: state !== 'Default', range: state === 'Range', rangeEnd: '2025-02-12' });
  if (state === 'Focus') paint(calendar.querySelector('.youlify-calendar-grid button'), state);
  return calendar;
}

const stateFactories = {
  ...referenceStates,
  Chips: chipState, Chip: chipFamilyState,
  Response: (state) => response({ Success: 'Review saved.', Warning: 'Check the payer information.', Error: 'Enter an appeal reason.',
    Loading: 'Checking the claim…', 'AI response': 'Suggested appeal wording is ready.' }[state], state === 'AI response' ? 'ai' : state.toLowerCase()),
  Button: (state, mode) => buttonExample({ mode, state }),
  Checkbox: checkboxState,
  'Radio Selection Item': radioState, 'Radio Selection': radioState,
  'Dropdown Menu Item': dropdownState,
  'Form Input': (state) => {
    const example = inputFieldExample('short-text-input', state.toLowerCase());
    if (state !== 'Error') return example;
    const message = response('Enter a review summary.', 'error');
    const control = example.querySelector('[data-input-element]');
    message.id = control.id + '-error';
    control.setAttribute('aria-describedby', [message.id, control.getAttribute('aria-describedby')].filter(Boolean).join(' '));
    example.append(message);
    return example;
  },
  'Form Input Element': (state, mode) => inputElementExample(mode?.id || 'selection', state.toLowerCase(), mode?.name || 'Selection'),
  'Message Box': (state) => messageBox({ state: state.toLowerCase(), value: state === 'Filled' ? 'Ready for review.' : '' }),
  'Inline Feedback': inlineFeedbackExample,
  'Filter Item': filterState, 'Filter Bar & Dropdown Menu': filterState,
  'Breadcrumbs Item': (state) => state === 'Separator' ? el('span', { class: 'youlify-breadcrumb-slash' }, '/')
    : paint(breadcrumbs([{ label: 'Claims', href: state === 'Current' ? undefined : '#/templates' }], { preview: true }), state),
  Breadcrumbs: (state) => paint(breadcrumbs(state === 'Current' ? [{ label: 'Underpaid claims' }] :
    [{ label: 'Claims', href: '#/templates' }, { label: 'Underpaid claims' }], { preview: true }), state),
  'Instruction Icon Symbol': (state) => {
    const tones = { Informational: 'info', 'White surface': 'success', Numbered: 'info' };
    const numbered = ['Numbered', 'Step Active', 'Step Inactive'].includes(state);
    return alertIcon(tones[state] || state.toLowerCase().replaceAll(' ', '-'), state, {
      white: state === 'White surface', number: numbered ? 1 : undefined,
    });
  },
  'Toast': notificationPopupExample,
  Status: (state) => {
    const tones = { Default: ['text'], '1/4 and Draft': ['quarter', 'draft'], '1/2': ['half'], '3/4': ['threeQuarters'],
      '4/4': ['done'], Denied: ['denied'], Archived: ['archived'], AI: ['ai'], 'Teal, Lime, Pink': ['teal', 'lime', 'pink'] };
    return row(tones[state].map(statusPreview));
  },
  'Underline Tabs Item': (state) => tabItemSpecimen('underline', state),
  'Button Tab Item': (state) => tabItemSpecimen('button', state),
  'Underline Tab': (state) => tabGroupSpecimen('underline', { selectedIndex: state === 'First selected' ? 0 : 2 }),
  'Button Tab': buttonTabState,
  'Primary Navigation Option': (state) => navigationOptionExample('primary', state),
  'Primary Navigation Section Label': primaryNavigationSectionLabelExample,
  'Secondary Navigation Option': (state) => navigationOptionExample('secondary', state),
  'Navigation Header': (state) => navigationMoleculeExample('header', state),
  'Navigation Section': (state) => navigationMoleculeExample('section', state),
  'Navigation Footer': (state) => navigationMoleculeExample('footer', state),
  'Primary Navigation': (state) => navigationExample({ collapsed: state.endsWith('Collapsed') }),
  'Secondary Navigation': (state) => secondaryNavigationExample({ current: state === 'Selected' ? 0 : -1 }),
  'Input Tag': (state) => {
    const disabled = state === 'Disabled';
    return row(
      el('div', null, el('small', null, 'No Clear Icon'), row(inputTag('Medicare', { disabled }))),
      el('div', null, el('small', null, 'With Clear Icon'), row(inputTag('Medicare', { disabled, withClearIcon: true }))));
  },
  Steps: (state) => steps(['Add Payment Batch Info'], { current: state === 'Current' ? 0 : null }),
  'Primary Table': tableState,
  'Table Header Cell': tableState, 'Table Content Cell': tableState,
  'Heatmap Cell': heatmapCellSpecimen,
  'Warning Banner': dismissibleWarning,
  Message: (state) => el('p', { class: 'message-bubble' + (state === 'Received' ? ' reply' : '') },
    state === 'Received' ? '4 sample claims are awaiting review.' : 'Show claims awaiting review.'),
  Toggle: (state) => paint(toggle('Show closed claims', { checked: state === 'On', disabled: state === 'Disabled' }), state),
  'Progress Indicator': (state) => progressIndicator(state === 'Complete' ? 100 : 40),
  Progress: (state) => row(progressMeter({ Empty: 0, 'In progress': 68, Complete: 100 }[state])),
  'Form List Row and Section': (state) => formListSection('Claim details', formListRow(field('Payer',
    selectionInput(['Blue Shield', 'Aetna', 'Medicare'], { value: 'Aetna', state: state.toLowerCase() })))),
  'Form List': editableFormState,
  'Log In': (state) => state === 'Submitted' ? el('p', null, 'Sample form validated.')
    : field('Sample email', paint(input({ type: 'email', value: state === 'Invalid' ? 'reviewer' : 'reviewer@example.invalid' }), state)),
  Pagination: (state) => pagination({ total: state === 'Disabled' ? 0 : 72, page: state === 'Current' ? 2 : 1 }),
  'Popup Window': (state, mode) => popupExample(mode?.id, { state }),
  Slider: sliderExample,
  'Date Picker': pickerState,
  Icon: (state) => el('span', { class: state === 'Disabled' ? 'youlify-text-gray-500' : null }, icon('Search', { label: 'Search' })),
  Footer: (state) => paint(el('footer', { class: 'youlify-product-footer' }, el('a', {
    href: 'mailto:onboarding@youlify.com', 'data-preview-state': state.toLowerCase(),
  }, 'Contact us'), el('small', null, 'Youlify')), state),
  'File Upload': (state) => fileUploadExample(state),
  'Conversation Text Blurb': (state) => conversationTextBlurb(state === 'Multi-Line'
    ? 'Show me how denial volume changed over the last six months. Break it down by claim state and highlight the month with the most claims missing information.'
    : 'How many claims are awaiting review?'),
};

export function statePreview(name, state, mode) {
  if (name === 'Card' && mode?.id === 'agentic-process-card') return agenticProcessExample(state);
  return Object.hasOwn(stateFactories, name) ? stateFactories[name](state, mode) : null;
}
