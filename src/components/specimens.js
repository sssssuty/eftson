import { cardExample } from './card-specimens.js';
import { buttonExample } from './button-specimens.js';
import { navigationExample, navigationMoleculeExample, navigationOptionExample } from './navigation-specimens.js';
import { profileImage } from './ui/navigation.js';
import { chipFamilyExample } from './chip-specimens.js';
import { fileUploadExample } from './file-upload-specimens.js';
import { referenceSpecimens } from './reference-specimens.js';
import { breadcrumbs, displayFormText, navigationSectionLabel, pagination, productFooter, steps, tooltip, warningBanner } from './ui/surfaces.js';
import { pageHeaderExamples } from './page-header-specimens.js';
import { dataTable } from './ui/data-table.js';
import { tableCellSpecimens, secondaryTableSpecimen } from './table-specimens.js';
import { progressIndicator, progressMeter } from './ui/progress.js';
import { popupExample } from './popup-specimens.js';
import { checkbox, checkboxLabel, radioLabel, toggle } from './ui/selection.js';
import { tabGroupSpecimen, tabItemSpecimen } from './tab-specimens.js';
import { formList, formListRow, formListSection } from './ui/form-list.js';
import { datePicker } from './ui/date-picker.js';
import { conversationTextBlurb } from './ui/conversation.js';
import { alertIcon, alertBox, chip, status, categoryTag, inputTag } from './ui/feedback.js';
import { dropdownItem, dropdownMenu, select } from './ui/dropdown.js';
import { icon, iconNames } from './ui/icon.js';
import { multiSelectionInput, selectionInput, shortTextInput, selectionStatusOption, selectionTagOption, textAreaInput } from './ui/input-elements.js';
import { characterCount, countCharacters, inlineFeedback, response } from './ui/input-feedback.js';
import { button, el, field, input, inputLabel } from '../lib/dom.js';
import { COLOR_GROUPS, CORNER_TOKENS, DIVIDER_TOKENS, ICON_TOKENS, SHADOW_TOKENS, SPACING_TOKENS, TYPE_STYLES } from '../data/foundations.js';
import { inputControlModes } from '../data/componentNav.js';
import { claimFixtures } from '../prototype/fixtures.js';
import { renderPrototype } from '../prototype/render.js';
import { makeSpec } from '../prototype/spec.js';

const row = (...children) => el('div', { class: 'native-row specimen-row' }, children);
const stack = (...children) => el('div', { class: 'specimen-stack' }, children);

function reference(rows, headers) {
  return dataTable(headers, rows, { class: 'token-reference', wrap: true });
}

function foundation(name) {
  if (name === 'Colors') {
    return el('div', { class: 'foundation-color-reference' }, COLOR_GROUPS.map((group) =>
      el('div', null, el('h3', null, group.name),
        el('div', { class: 'swatch-grid' }, group.tokens.map((token) =>
          el('div', { class: 'swatch' }, el('span', { class: 'swatch-color ' + token.className }),
            el('strong', null, token.name), el('small', null, token.hex), el('code', null, token.cssVar)))))));
  }
  if (name === 'Typography') {
    return stack(el('div', { class: 'type-sample' }, el('strong', { class: 'youlify-type-h1' }, 'Ag'),
      el('div', null, el('strong', null, 'Elza'), el('p', null, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'), el('p', null, 'abcdefghijklmnopqrstuvwxyz 0123456789'))),
      el('div', { class: 'type-variants' }, TYPE_STYLES.map(({ style, size, weight, line, className }) =>
        el('div', { class: 'type-variant' }, el('span', { class: className }, style),
          el('small', null, size + ' px / ' + line + ' px · ' + weight),
          el('code', null, className)))));
  }
  if (name === 'Shadow') {
    return stack(el('div', { class: 'shadow-sample youlify-shadow-small' }, 'Small shadow'),
      reference(SHADOW_TOKENS.map((token) => [token.name, token.css, el('code', null, token.cssVar)]), ['Token', 'Value', 'CSS variable']));
  }
  const tokens = { Spacing: SPACING_TOKENS, 'Corner Radius': CORNER_TOKENS, Divider: DIVIDER_TOKENS, Icon: ICON_TOKENS }[name];
  function sample(token) {
    if (name === 'Divider') return el('hr', { class: 'youlify-divider ' + token.className });
    if (name === 'Icon') return icon('search', { size: Number.parseInt(token.size, 10) });
    if (name === 'Corner Radius') return el('span', { class: 'corner-sample ' + token.className });
    return el('span', { class: 'space-sample', style: { width: 'var(' + token.cssVar + ')' } });
  }
  const tokenTable = reference(tokens.map((token) => [
    token.token, token.size, sample(token), token.use || '—', el('code', null, token.cssVar),
  ]), ['Token', 'Size', 'Sample', 'Use', 'CSS variable']);
  if (name !== 'Icon') return tokenTable;
  const results = el('div', { class: 'product-icon-grid' });
  const count = el('p', { role: 'status' });
  const search = input({ type: 'search', placeholder: 'Search product icons', 'aria-label': 'Search product icons' });
  function renderIcons() {
    const normalize = (label) => label.toLowerCase().replaceAll('-', ' ');
    const query = normalize(search.value.trim());
    const names = iconNames.filter((label) => normalize(label).includes(query));
    count.textContent = names.length + ' product icons';
    results.replaceChildren(...names.map((label) => el('div', null, icon(label, { size: 16 }), label)));
  }
  search.addEventListener('input', renderIcons);
  renderIcons();
  return stack(tokenTable, search, count, results);

}

export function checkboxExamples(size, withText = true) {
  const example = (label, attributes) => withText
    ? checkboxLabel(label, { size, ...attributes })
    : checkbox({ size, 'aria-label': label, ...attributes });
  return row(example('Unselected'), example('Selected', { checked: true }),
    example('Indeterminate', { indeterminate: true }), example('Disabled', { disabled: true }),
    example('Selected and disabled', { disabled: true, checked: true }));
}

function checkExample() {
  return stack(...[['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']].map(([size, name]) => el('div', null,
    el('h3', { class: 'youlify-type-label-medium-semibold' }, name), checkboxExamples(size))));
}

function radioExample(name) {
  return el('fieldset', { class: 'native-fieldset' }, el('legend', null, name),
    ['Billing review', 'Payer follow-up', 'Appeals', 'Closed team'].map((label, index) =>
      radioLabel(label, { name: 'review-team', checked: index === 0, disabled: index === 3 })));
}

function interactiveFeedbackExample() {
  const limit = 40;
  const count = characterCount(0, limit, { id: 'inline-feedback-count' });
  const message = el('div', { id: 'inline-feedback-message', role: 'status' }, 'Enter up to 40 characters.');
  const control = shortTextInput();
  control.setAttribute('aria-describedby', message.id + ' ' + count.counter.id);
  control.addEventListener('input', () => {
    const length = countCharacters(control.value);
    const overLimit = length > limit;
    count.setCount(length);
    control.setAttribute('aria-invalid', String(overLimit));
    control.dataset.inputState = overLimit ? 'error' : 'default';
    if (overLimit && !message.querySelector('.is-error')) {
      message.replaceChildren(response('Use 40 characters or fewer.', 'error'));
    } else if (!overLimit && message.firstElementChild) {
      message.textContent = 'Enter up to 40 characters.';
    }
  });
  return stack(field('Review Note', control), inlineFeedback(message, count.counter));
}

const inputDemoTags = ['Worker’s Comp', 'Medicare', 'Commercial', 'Appeals', 'Primary', 'Secondary', 'In network', 'Follow-up', 'Review'];
const inputDemoText = ['Billing review', 'Appeals team', 'Payer follow-up'];

export function inputElementExample(type, state, label) {
  const value = state === 'filled' ? 'Ready for review.' : '';
  if (type === 'tag-selection') {
    const count = { hover: 3, focus: 3, filled: 3, error: 3, disabled: 3, wrapped: 8 }[state] || 0;
    return multiSelectionInput(inputDemoTags, { state, label, values: inputDemoTags.slice(0, count) });
  }
  if (type === 'short-text-input') return shortTextInput({ label, state, value });
  if (type === 'text-area' || type === 'message-box') {
    return textAreaInput({ label, state, value, composer: type === 'message-box' });
  }
  return selectionInput(inputDemoText, { state, label, value: state === 'filled' ? inputDemoText[0] : '' });
}

const inputFieldCopy = {
  selection: ['Review team', 'Choose the team responsible for the claim.'],
  'tag-selection': ['Payer tags', 'Choose all that apply.'],
  'short-text-input': ['Review summary', 'Enter a short description for the queue.'],
  'text-area': ['Review note', 'Explain why the claim needs review.'],
};

export function inputFieldExample(type, state = 'default') {
  const [label, hint] = inputFieldCopy[type];
  return field(label, inputElementExample(type, state, label), hint);
}

export function inlineFeedbackExample(state = 'Empty') {
  const count = { Empty: 0, 'Within limit': 26, 'Over limit': 41 }[state];
  const message = {
    Empty: 'Enter up to 40 characters.',
    'Within limit': response('Message is within the limit.', 'success'),
    'Over limit': response('Use 40 characters or fewer.', 'error'),
  }[state];
  return inlineFeedback(el('div', null, message), characterCount(count, 40).counter);
}

function inputElementExamples(mode, primary) {
  const type = mode?.id || 'selection';
  const name = mode?.name || 'Selection';
  if (type === 'input-label') return inputLabel('Review Note');
  if (primary) return inputElementExample(type, 'default', name);
  if (type !== 'selection') return inputElementExample(type, 'filled', name);
  return el('div', { class: 'input-element-grid' },
    ...[
      ['Text', inputDemoText, inputDemoText[0]],
      ['Tag', inputDemoTags.slice(0, 3).map((tag, index) => selectionTagOption(tag, ['teal', 'yellow', 'purple'][index])), inputDemoTags[0]],
      ['Status', [selectionStatusOption('1/4', 'quarter'), selectionStatusOption('Complete', 'done'), selectionStatusOption('Archived', 'archived')], '1/4'],
    ].map(([kind, options, value]) => el('section', { class: 'input-element-variants' },
      el('h3', { class: 'youlify-type-label-large-semibold' }, kind),
      selectionInput(options, { label: 'Selection – ' + kind, value }))));
}

export function chipExamples(size) {
  return row(chip('All payers', { size, withIcon: true }), chip('Needs review', { size, tone: 'orange', selected: true }),
    chip('Closed', { size, disabled: true }));
}

function disclosure(label, content) {
  return el('details', { class: 'sample-disclosure' }, el('summary', null, label), el('div', null, content));
}

export function dropdownItemExamples({ mode, primary, compact, glyph }) {
  const multiple = mode?.id === 'multi-select';
  const groups = [
    ['Text', 'Billing review'],
    ['Status', status('In review', 'quarter')],
    ['Tag', categoryTag('Worker’s Comp', 'pink')],
  ];
  const item = (content, iconName) => dropdownItem(content, {
    selected: true, checkboxMarker: multiple, marked: !multiple, compact, glyph: iconName,
  });
  if (primary) return el('div', { class: 'dropdown-item-preview', inert: true }, item(groups[0][1], glyph));
  return el('div', { class: 'dropdown-item-examples', inert: true }, groups.map(([label, content]) =>
    el('div', null, el('h3', { class: 'youlify-type-label-medium-semibold' }, label), item(content))));
}

export function dropdownExample(glyph) {
  return dropdownMenu(['View details', 'Assign claim', 'Create appeal draft'].map((label) =>
    dropdownItem(label, { role: 'menuitem', glyph, compact: true })), { specimen: true });
}

export function filterExample(withSearch, withIcon = true) {
  const result = el('p', { role: 'status' }, '6 sample claims');
  const payer = select([{ label: 'All payers', value: '' }, 'Aetna', 'Blue Shield', 'Medicare'], {
    'aria-label': 'Payer', variant: 'filter', leadingIcon: withIcon ? 'Diamond' : null,
  });
  const search = input({ type: 'search', placeholder: 'Claim ID', 'aria-label': 'Claim ID' });
  const update = () => {
    const count = claimFixtures.filter((claim) => (!payer.value || claim.payer === payer.value) &&
      (!withSearch || claim.id.toLowerCase().includes(search.value.trim().toLowerCase()))).length;
    result.textContent = count + (count === 1 ? ' sample claim' : ' sample claims');
  };
  payer.addEventListener('change', update);
  search.addEventListener('input', update);
  return stack(row(withSearch && search, payer, button('Clear', { tone: 'text', onClick: () => { payer.value = ''; search.value = ''; update(); } })), result);
}

function signInExample() {
  const message = el('p', { role: 'status', class: 'specimen-feedback' });
  return el('form', { class: 'specimen-stack', onSubmit: (event) => {
    event.preventDefault();
    message.textContent = 'Sample form validated.';
  } },
  field('Sample email', input({ type: 'email', required: true, value: 'reviewer@example.invalid' })),
  field('Sample password', input({ type: 'password', required: true, value: 'sample-password' })),
  row(button('Try sample sign-in', { tone: 'solid', type: 'submit' })), message);
}

function claimFormSection(note, payer) {
  return formListSection('Claim details',
    formListRow(field('Claim ID', input({ value: 'CLM-10482', readOnly: true })), field('Payer', payer),
      field('CPT', input({ value: '99213', readOnly: true }))),
    formListRow(field('Review note', note)));
}

function formListExample(primary) {
  let saved = { payer: 'Blue Shield', note: 'Payment below expected amount' };
  const payer = select(['Blue Shield', 'Aetna', 'Medicare'], { required: true });
  const note = input({ required: true });
  const fields = el('fieldset', { class: 'youlify-form-list-fields' }, claimFormSection(note, payer));
  const message = el('p', { role: 'status' });
  const submit = button('Save review', { tone: 'solid', type: 'submit' });
  const edit = button('Edit review', { tone: 'solid', onClick: () => setEditing(true) });
  const cancel = button('Cancel', { onClick: () => { load(); setEditing(false); } });
  const form = formList([fields, el('div', { class: 'youlify-form-list-actions' }, edit, cancel, submit)], {
    state: 'locked', onSubmit: (event) => {
      event.preventDefault();
      saved = { payer: payer.value, note: note.value };
      setEditing(false);
      message.textContent = 'Sample review saved.';
    },
  });
  function load() { payer.value = saved.payer; note.value = saved.note; }
  function setEditing(editing, focus = true) {
    fields.disabled = !editing;
    form.classList.toggle('is-editing', editing);
    form.classList.toggle('is-locked', !editing);
    edit.hidden = editing;
    submit.hidden = cancel.hidden = !editing;
    if (focus) (editing ? payer : edit).focus();
  }
  load();
  setEditing(false, false);
  const readOnly = () => formList([formListSection('Payment details', el('dl', null, displayFormText('Expected payment', '$240.00'),
    displayFormText('Payment received', '$145.00')))], { state: 'view-only' });
  return primary ? stack(form, message) : readOnly();
}

export function sliderExample(state) {
  const output = el('output');
  const control = el('input', {
    class: 'youlify-slider', type: 'range', min: 0, max: 100, value: state === 'Dragging' ? 65 : 40,
    'data-preview-state': state?.toLowerCase(),
    'aria-label': state ? 'Review threshold' : null,
    onInput: sync,
  });
  function sync() {
    control.style.setProperty('--youlify-slider-progress', control.valueAsNumber / 100);
    output.value = control.value + '%';
  }
  sync();
  if (state) return row(control, output);
  const labeled = field('Review threshold', control);
  output.htmlFor = control.id;
  return stack(labeled, output);
}

function progressExample(compact) {
  if (compact) return row(progressIndicator(15, { size: 'small' }), progressIndicator(15));
  return stack([24, 68, 100].map((value) => row(progressMeter(value, { label: 'Review progress' }))));
}

export function dismissibleWarning(state) {
  const dismissed = state === 'Dismissed';
  const notice = warningBanner('Confirm payer eligibility before submitting this claim.');
  notice.hidden = dismissed;
  const close = button('Dismiss', { tone: 'link', size: 'sm', onClick: () => { notice.hidden = true; restore.hidden = false; restore.focus(); } });
  const restore = button('Show warning', { hidden: !dismissed, onClick: () => { notice.hidden = false; restore.hidden = true; close.focus(); } });
  notice.append(close);
  return stack(notice, row(restore));
}

function tableExample() {
  const spec = makeSpec('clearinghouse');
  spec.nodes.shift();
  return renderPrototype(spec);
}

function datePickerExample() {
  const selected = el('p', { role: 'status' });
  const show = (value) => { selected.textContent = Array.isArray(value) ? value.filter(Boolean).join(' – ') : value; };
  return stack(row(
    datePicker({ date: '2021-02-01', onChange: show }),
    datePicker({ date: '2025-02-01', mode: 'month', onChange: show }),
    datePicker({ date: '2025-02-01', mode: 'year', onChange: show })),
    datePicker({ date: '2021-02-01', range: true, onChange: show }), selected);
}

function crumbs(single) {
  const items = [{ label: 'Claims', href: '#/templates' }, { label: 'Underpaid claims' }];
  return breadcrumbs(single ? items.slice(0, 1) : items, { preview: true });
}

export function notificationPopupExample(state) {
  return state === 'Failed'
    ? alertBox('Add the remittance to continue.', null, 'error')
    : alertBox('Review saved.', null, 'success');
}

const primaryExamples = {
  Shadow: () => el('div', { class: 'shadow-sample youlify-shadow-small' }, 'Small shadow'),
  Divider: () => el('hr', { class: 'youlify-divider youlify-divider-primary' }),
  'Icon Symbol': () => alertIcon('warning', 'Warning'),
  Checkbox: () => checkboxLabel('Select claim for review'),
  Chips: () => chip('Needs review', { withIcon: true }),
  Status: () => status('Needs review', 'threeQuarters'),
  'Input Tag': () => {
    const filter = row();
    const removable = inputTag('Payer: Aetna', { onRemove: () => { removable.hidden = true; restore.hidden = false; restore.focus(); } });
    const restore = button('Restore filter', { hidden: true, onClick: () => { removable.hidden = false; restore.hidden = true; removable.focus(); } });
    filter.append(inputTag('Medicare'), removable, restore);
    return filter;
  },
  'Category Tag': () => row(categoryTag('Worker’s Comp', 'teal'), categoryTag('Worker’s Comp', 'teal', { size: 'small' })),
  'Toast': () => notificationPopupExample('Success'),
  Message: () => el('p', { class: 'message-bubble' }, 'Show claims awaiting review.'),
  'Table Header Cell': () => dataTable(['Claim ID', 'Payer', 'Expected payment'], []),
  'Table Content Cell': () => dataTable([], [['CLM-10482', 'Aetna', '$240.00']]),
  'Primary Table': tableExample,
  Toggle: () => toggle('Show closed claims'),
  'Progress Indicator': () => progressIndicator(15),
  Progress: () => row(progressMeter(68, { label: 'Review progress' })),
  'Date Picker': () => datePicker({ date: '2021-02-01', range: true }),
  'Page Header': pageHeaderExamples['Claim Detail · Complex'],
};

export function specimen(record, { primary = false, mode } = {}) {
  if (record.name === 'Chip') return chipFamilyExample(mode, { primary });
  if (Object.hasOwn(referenceSpecimens, record.name)) return referenceSpecimens[record.name]();
  if (primary && Object.hasOwn(primaryExamples, record.name)) return primaryExamples[record.name]();
  if (record.group === 'Foundations' || record.name === 'Shadow' || record.name === 'Divider') return foundation(record.name);
  switch (record.name) {
    case 'Icon Symbol': return row(
      alertIcon('warning', 'Warning'), alertIcon('delete', 'Delete'), alertIcon('error', 'Alert'),
      alertIcon('pending', 'Pending'), alertIcon('success', 'Success'), alertIcon('loading', 'Loading'),
      alertIcon('timeout', 'Time Out'), alertIcon('info', 'Number', { number: 1 }), alertIcon('info', 'Information'),
      alertIcon('error', 'Alert on white', { white: true }), alertIcon('success', 'Success on white', { white: true }),
      alertIcon('step-active', 'Step Active', { number: 1 }), alertIcon('step-inactive', 'Step Inactive', { number: 1 }));
    case 'Profile Image': return profileImage();
    case 'Response': return response('Review saved.', 'success');
    case 'Breadcrumbs Item': return crumbs(true);
    case 'Breadcrumbs': return crumbs(false);
    case 'Button': return buttonExample({ mode });
    case 'Checkbox': return checkExample();
    case 'Dropdown Menu Item': return dropdownItemExamples({ mode, primary });
    case 'Dropdown Menu': return dropdownExample();
    case 'Input Elements': return inputElementExamples(mode, primary);
    case 'Message Box': return field('Review message', textAreaInput({ composer: true, feedback: true }), 'Keep the message to 40 characters.');
    case 'Inline Feedback': return interactiveFeedbackExample();
    case 'Input': return el('div', { class: 'input-element-grid input-field-grid' },
      inputControlModes.map(({ id }) => inputFieldExample(id)));
    case 'Chips': return stack(...['large', 'medium', 'small'].map(chipExamples));
    case 'Navigation Section Label': return navigationSectionLabel('Revenue cycle');
    case 'Primary Navigation Option': return navigationOptionExample('primary');
    case 'Secondary Navigation Option': return navigationOptionExample('secondary');
    case 'Navigation Header': return navigationMoleculeExample('header');
    case 'Navigation Section': return navigationMoleculeExample('section');
    case 'Navigation Footer': return navigationMoleculeExample('footer');
    case 'Navigation': return navigationExample();
    case 'Status': return row(
      status('1/4', 'quarter'), status('1/2', 'half'), status('3/4', 'threeQuarters'), status('4/4', 'done'),
      status('AI', 'ai'), status('Denied', 'denied'), status('Draft', 'draft'), status('Archived', 'archived'),
      status('Text', 'text'), status('Placeholder', 'teal'), status('Placeholder', 'lime'), status('Placeholder', 'pink'));
    case 'Underline Tabs Item': return tabItemSpecimen('underline', 'Selected');
    case 'Button Tab Item': return tabItemSpecimen('button', 'Selected');
    case 'Underline Tab': return tabGroupSpecimen('underline');
    case 'Button Tab': return tabGroupSpecimen('button');
    case 'Input Tag': return primaryExamples['Input Tag']();
    case 'Category Tag': return primaryExamples['Category Tag']();
    case 'Steps': return steps(['Add Payment Batch Info', 'Add EOB Details'], { current: 1 });
    case 'Radio Selection Item': return radioExample('Assign to');
    case 'Radio Selection': return radioExample('Review team');
    case 'Toast': return stack(notificationPopupExample('Success'), notificationPopupExample('Failed'));
    case 'Card': return cardExample(mode?.id);
    case 'Display Form Text': return el('dl', null, displayFormText('Payer', 'Blue Shield'));
    case 'Filter Item': return filterExample(false);
    case 'Filter Bar & Dropdown Menu': return filterExample(true);
    case 'Slider': return sliderExample();
    case 'Table Header Cell': return tableCellSpecimens('Header');
    case 'Table Content Cell': return tableCellSpecimens('Body');
    case 'Secondary Table': return secondaryTableSpecimen();
    case 'Primary Table': return tableExample();
    case 'Warning Banner': return dismissibleWarning();
    case 'Footer': return productFooter(['Questions? Email us at ', el('a', { href: 'mailto:onboarding@youlify.com' }, 'onboarding@youlify.com')], 'Copyright © 2024-2025 Youlify. All rights reserved.');
    case 'Toggle': return row(toggle('Show closed claims'), toggle('Show unread claims', { checked: true }), toggle('Locked setting', { disabled: true }));
    case 'Tooltips': {
      const message = 'Contracted payment amount';
      if (primary) return tooltip(message);
      return el('div', { class: 'tooltip-variants' },
        ['Bottom Left', 'Bottom Right', 'Left Up', 'Right Up', 'Up Left', 'Up Right'].map((direction) =>
          el('div', null, el('h3', null, direction),
            tooltip(message, { direction: direction.toLowerCase().replace(' ', '-') }))));
    }
    case 'Progress Indicator': return progressExample(true);
    case 'Progress': return progressExample(false);
    case 'Form List Row & Section': return claimFormSection(input({ value: 'Payment below expected amount' }), select(['Blue Shield', 'Aetna', 'Medicare']));
    case 'Navigation Profile': return disclosure('Alex Rivera', row(profileImage(), 'Billing review'));
    case 'Conversation Text Blurb': return conversationTextBlurb('How many claims are awaiting review?');
    case 'Date Picker': return datePickerExample();
    case 'Page Header': return stack(Object.values(pageHeaderExamples).map((example) => example()));
    case 'Log In': return signInExample();
    case 'Form List': return formListExample(primary);
    case 'Message': return stack(el('p', { class: 'message-bubble' }, 'Show claims awaiting review.'), el('p', { class: 'message-bubble reply' }, '4 sample claims are awaiting review.'));
    case 'Pagination': return pagination({ total: 72 });
    case 'Popup Window': return popupExample(mode?.id, { primary });
    case 'Upload File': return fileUploadExample();
    default: throw new Error('Missing specimen for ' + record.name);
  }
}

export function hasVariantExamples(name, mode) {
  if (name === 'Button' && mode?.id === 'date-button') return false;
  if (name === 'Popup Window') return mode?.id === 'input';
  if (name === 'Input Elements') return !mode || mode.id === 'selection';
  if (name === 'Input Tag') return false;
  if (name === 'Tooltips') return true;
  return Object.hasOwn(primaryExamples, name) || ['Form List', 'Dropdown Menu Item', 'Chip'].includes(name);
}
