import { referenceSpecimens } from './reference-specimens.js';
import { breadcrumbs, displayFormText, informationCard, navigationSectionLabel, pagination, productFooter, steps, tooltip, warningBanner } from './ui/surfaces.js';
import { pageHeaderExamples } from './page-header-specimens.js';
import { dataTable } from './ui/data-table.js';
import { tableCellSpecimens, secondaryTableSpecimen } from './table-specimens.js';
import { progressIndicator, progressMeter } from './ui/progress.js';
import { popupWindow, showDialog } from './ui/dialog.js';
import { checkboxLabel, radio, toggle } from './ui/selection.js';
import { tabItem, tabs } from './ui/tabs.js';
import { formList, formListRow, formListSection } from './ui/form-list.js';
import { datePicker } from './ui/date-picker.js';
import { alertIcon, alertBox, chip, status, tag, inputTag } from './ui/feedback.js';
import { actionDropdown, dropdownItemList, select } from './ui/dropdown.js';
import { icon, iconNames } from './ui/icon.js';
import { multiSelectionInput, selectionInput, selectionStatusOption, selectionTagOption, textAreaInput } from './ui/input-elements.js';
import { characterCount, countCharacters, response } from './ui/input-feedback.js';
import { button, downloadJSON, el, field, input } from '../lib/dom.js';
import { COLOR_GROUPS, CORNER_TOKENS, DIVIDER_TOKENS, ICON_TOKENS, SHADOW_TOKENS, SPACING_TOKENS, TYPE_STYLES } from '../data/foundations.js';
import { claimFixtures } from '../prototype/fixtures.js';
import { renderPrototype } from '../prototype/render.js';
import { makeSpec } from '../prototype/spec.js';

const row = (...children) => el('div', { class: 'native-row specimen-row' }, children);
const stack = (...children) => el('div', { class: 'specimen-stack' }, children);
const avatar = () => el('span', { class: 'native-avatar', role: 'img', 'aria-label': 'Profile image' });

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
      reference(TYPE_STYLES.map((entry) =>
        [el('span', { class: entry.className }, entry.style), entry.size + ' px', entry.weight, entry.line + ' px', el('code', null, entry.className)]),
      ['Style', 'Size', 'Weight', 'Line height', 'Class']));
  }
  if (name === 'Shadow') {
    return stack(el('div', { class: 'shadow-sample youlify-shadow-small' }, 'Small shadow'),
      reference(SHADOW_TOKENS.map((token) => [token.name, token.css, el('code', null, token.cssVar)]), ['Token', 'Value', 'CSS variable']));
  }
  const tokens = { Spacing: SPACING_TOKENS, Corner: CORNER_TOKENS, Divider: DIVIDER_TOKENS, Icon: ICON_TOKENS }[name];
  function sample(token) {
    if (name === 'Divider') return el('hr', { class: 'youlify-divider ' + token.className });
    if (name === 'Icon') return icon('search', { size: Number.parseInt(token.size, 10) });
    if (name === 'Corner') return el('span', { class: 'corner-sample ' + token.className });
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

export function buttonExample(sizes = ['lg', 'md', 'sm']) {
  const message = el('span', { role: 'status', class: 'specimen-feedback' });
  const controls = sizes.map((size) => row(
    ...[['solid', 'Save changes'], ['soft', 'Review'], ['outline', 'Cancel'], ['text', 'View details']].map(([tone, label]) =>
      button(label, { tone, size, onClick: () => { message.textContent = label + ' selected.'; } })),
    button('Disabled', { tone: 'solid', size, disabled: true })));
  return stack(...controls, message);
}

export function checkboxExamples(size) {
  return row(checkboxLabel('Unselected', { size }),
      checkboxLabel('Selected', { size, checked: true }),
      checkboxLabel('Indeterminate', { size, indeterminate: true }),
      checkboxLabel('Disabled', { size, disabled: true }),
      checkboxLabel('Selected and disabled', { size, disabled: true, checked: true }));
}

function checkExample() {
  return stack(...[['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']].map(([size, name]) => el('div', null,
    el('h3', { class: 'youlify-type-label-medium-semibold' }, name), checkboxExamples(size))));
}

function radioExample(name) {
  return el('fieldset', { class: 'native-fieldset' }, el('legend', null, name),
    ['Billing review', 'Payer follow-up', 'Appeals', 'Closed team'].map((label, index) => el('label', null,
      radio({ name: 'review-team', checked: index === 0, disabled: index === 3 }), label)));
}

function inputExample(elementsOnly) {
  const control = input({ type: 'search', placeholder: 'Claim ID or payer', required: true });
  if (elementsOnly) return field('Search claims', control, 'The browser provides the clear action when a value is present.');
  return stack(
    field('Claim search', control),
    field('Expected payment', input({ type: 'number', min: '0', step: '0.01', value: '240.00' }), 'USD'),
    field('Assignment', input({ value: 'Billing review', disabled: true })),
    field('Appeal reason', el('textarea', { class: 'native-control', rows: 3, placeholder: 'Add a review note' })));
}

function characterCountExample() {
  const count = characterCount(0, 40, { id: 'youlify-character-count-example' });
  const control = input({ placeholder: 'Please enter', 'aria-describedby': count.counter.id,
    onInput: ({ target }) => count.setCount(countCharacters(target.value)) });
  return stack(field('Review note', control), count.counter);
}

export function inputElementExamples(primary, variant) {
  if (primary) return field('Review message', textAreaInput({ composer: true, feedback: true }), 'Keep the message to 40 characters.');

  const states = ['Default', 'Hover', 'Focus', 'Filled', 'Error', 'Disabled'];
  const tags = ['Worker’s Comp', 'Medicare', 'Commercial', 'Appeals', 'Primary', 'Secondary', 'In network', 'Follow-up', 'Review'];
  const text = ['Billing review', 'Appeals team', 'Payer follow-up'];
  const tagOptions = [selectionTagOption(tags[0], 'teal'), selectionTagOption(tags[1], 'yellow'), selectionTagOption(tags[2], 'purple')];
  const statuses = [selectionStatusOption('1/4', 'quarter'), selectionStatusOption('Complete', 'done'), selectionStatusOption('Archived', 'archived')];

  function group(name, examples, create) {
    return el('section', { class: 'input-element-variants' },
      el('h3', { class: 'youlify-type-label-large-semibold' }, name),
      examples.map((caption) => el('div', { class: 'input-element-variant' },
        el('strong', { class: 'youlify-type-label-small-semibold' }, caption), create(caption.toLowerCase(), name + ' – ' + caption))));
  }
  function single(name, options, filled, disabled = '') {
    return group(name, states, (state, label) => selectionInput(options, {
      state, label, value: state === 'filled' ? filled : state === 'disabled' ? disabled : '',
    }));
  }
  function area(name, composer) {
    return group(name, ['Default', 'Filled', 'Disabled'], (state, label) => textAreaInput({
      state, label, composer, value: state === 'filled' || (composer && state === 'disabled') ? 'Ready for review.' : '',
    }));
  }

  const examples = {
    'Single Selection': () => el('div', { class: 'input-element-grid' }, single('Single Selection Text', text, text[0]),
      single('Single Selection Tag', tagOptions, tags[0], tags[0]), single('Single Selection Status', statuses, '1/4', 'Archived')),
    'Multi Selection': () => group('Multi Selection', [...states, 'Wrapped'], (state, label) => multiSelectionInput(tags, {
      state, label, values: tags.slice(0, state === 'wrapped' ? 8 : 3),
    })),
    'Text Area': () => area('Text Area', false),
    'Message Box': () => area('Message Box', true),
    'Inline feedback': () => stack(
      row(button('Response', { href: '#/components/response', tone: 'link' }),
        button('Character Count', { href: '#/components/character-count', tone: 'link' })),
      el('div', { class: 'input-element-grid' },
        field('Empty message', textAreaInput({ composer: true, feedback: true }), 'Enter up to 40 characters.'),
        field('Message over the limit', textAreaInput({ composer: true, feedback: true,
          value: 'Check the remittance before filing appeal' }), 'Shorten the message to clear the error.'))),
  };
  return variant ? examples[variant]() : stack(Object.values(examples).map((render) => render()));
}

function tabExample(labels, style = '') {
  const output = el('div', { class: 'tab-sample-panel', role: 'tabpanel', tabIndex: 0 });
  const group = el('div', { class: 'grouped-controls ' + style, role: 'tablist', 'aria-label': 'Claim views' });
  const tabs = labels.map((label, index) =>
    button(label, { tone: 'text', role: 'tab', id: 'specimen-tab-' + index, 'aria-controls': 'specimen-tab-panel',
      onClick: () => activate(index), onKeyDown: (event) => {
        const moves = { ArrowLeft: (index + labels.length - 1) % labels.length, ArrowRight: (index + 1) % labels.length, Home: 0, End: labels.length - 1 };
        if (!Object.hasOwn(moves, event.key)) return;
        event.preventDefault();
        activate(moves[event.key]);
        tabs[moves[event.key]].focus();
      } }));
  function activate(index) {
    tabs.forEach((control, position) => {
      control.setAttribute('aria-selected', String(index === position));
      control.tabIndex = index === position ? 0 : -1;
    });
    output.setAttribute('aria-labelledby', tabs[index].id);
    output.textContent = labels[index] + ' for claim CLM-10482.';
  }
  output.id = 'specimen-tab-panel';
  group.append(...tabs);
  activate(0);
  return stack(group, output);
}

function tabsExample() {
  const makePanel = (title) => ({ title, content: title + ' for claim CLM-10482.' });
  return stack(
    tabs(['Overview', 'Details', 'Activity'].map(makePanel), { label: 'Claim views' }),
    tabs(['All', 'Open', 'Closed'].map(makePanel), { label: 'Claim statuses', style: 'button' }));
}

const tabSizes = [
  ['Medium', 'medium', ['2206:2970', '2028:736', '7860:3757', '7860:3783', '7974:113', '7974:139']],
  ['Large', 'large', ['6720:1035', '6720:1048', '7860:3763', '7860:3789', '7974:119', '7974:145']],
  ['Large with background', 'background', ['9893:8674', '9893:8692', '9893:8686', '9893:8704', '9893:8680', '9893:8698']],
];

export function tabItemExamples(variant) {
  const states = ['View only', 'Editing', 'Disabled'];
  return el('div', { class: 'youlify-tab-variants' }, tabSizes.filter(([, size]) => !variant || variant === size).map(([title, size, ids]) =>
    el('section', null, !variant && el('h3', null, title), el('div', { class: 'native-row' }, ids.map((id, index) => {
      const selected = index % 2 === 1;
      return el('div', { 'data-figma-node': id },
        el('small', null, states[Math.floor(index / 2)] + (selected ? ' · Selected' : '')),
        tabItem('Tab', { size, selected, editing: index === 2 || index === 3, disabled: index >= 4 }));
    })))));
}

export function chipExamples(size) {
  return row(chip('All payers', { size, withIcon: true }), chip('Needs review', { size, tone: 'orange', selected: true }),
    chip('Closed', { size, disabled: true }));
}

function disclosure(label, content) {
  return el('details', { class: 'sample-disclosure' }, el('summary', null, label), el('div', null, content));
}

export function dropdownItemExamples({ mode, primary, compact }) {
  const multiple = mode?.id === 'multi-select';
  const groups = [
    ['Text', ['Billing review', 'Appeals team', 'Payer follow-up', 'Closed team']],
    ['Status', [status('In review', 'quarter'), status('In progress', 'half'), status('Complete', 'done')]],
    ['Tag', [tag('Worker’s Comp', 'pink'), tag('Medicare', 'yellow'), tag('Commercial', 'teal'), tag('Appeals', 'purple')]],
  ];
  function menu([label, options]) {
    return dropdownItemList(options.map((content, index) => ({
      content, selected: index === 1 || (multiple && index === 0), disabled: label === 'Text' && index === 3,
    })), { label: label + ' options', multiple, compact });
  }
  if (primary) return menu(groups[0]);
  return el('div', { class: 'dropdown-item-examples' }, groups.map((group) => el('div', null,
    el('h3', { class: 'youlify-type-label-large-semibold' }, group[0]), menu(group))));
}

function dropdownExample() {
  const message = el('p', { role: 'status', class: 'specimen-feedback' });
  const actions = ['View details', 'Assign claim', 'Create appeal draft'].map((label) => ({
    label, onSelect: () => { message.textContent = label + ' selected.'; },
  }));
  return stack(row(actionDropdown('Claim actions', actions)), message);
}

function filterExample(withSearch) {
  const result = el('p', { role: 'status' }, '6 sample claims');
  const payer = select([{ label: 'All payers', value: '' }, 'Aetna', 'Blue Shield', 'Medicare'], { 'aria-label': 'Payer', variant: 'filter' });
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

function progressExample(compact) {
  if (compact) return row(progressIndicator(15, { size: 'small' }), progressIndicator(15));
  return stack([24, 68, 100].map((value) => row(progressMeter(value, { label: 'Review progress' }))));
}

function dismissibleWarning() {
  const notice = warningBanner('Confirm payer eligibility before submitting this claim.');
  const close = button('Dismiss', { tone: 'text', size: 'sm', onClick: () => { notice.hidden = true; restore.hidden = false; restore.focus(); } });
  const restore = button('Show warning', { hidden: true, onClick: () => { notice.hidden = false; restore.hidden = true; close.focus(); } });
  notice.append(close);
  return stack(notice, row(restore));
}

function tableExample(primary = false) {
  const spec = makeSpec('clearinghouse');
  spec.nodes.shift();
  const queue = renderPrototype(spec);
  return primary ? queue : disclosure('View example line items', secondaryTableSpecimen());
}

function detailsExample(label) {
  return disclosure(label, 'The selected payer determines the next review step for the claim.');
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

function fileExample() {
  const label = el('span', { role: 'status' }, 'Choose a sample file.');
  const upload = input({ type: 'file', accept: '.csv,.json', 'aria-label': 'Choose a sample file', onChange: ({ target }) => {
    label.textContent = target.files[0]?.name || 'Choose a sample file.';
  } });
  return stack(upload, label, row(button('Download sample', { onClick: () => downloadJSON([{ id: 'CLM-10482', status: 'New' }], 'sample-claims.json') })));
}

function crumbs(single) {
  const items = [{ label: 'Claims', href: '#/templates' }, { label: 'Underpaid claims' }];
  return breadcrumbs(single ? items.slice(0, 1) : items, { preview: true });
}

const primaryExamples = {
  Shadow: () => el('div', { class: 'shadow-sample youlify-shadow-small' }, 'Small shadow'),
  Divider: () => el('hr', { class: 'youlify-divider youlify-divider-primary' }),
  'Alert Icon': () => alertIcon('warning', 'Warning'),
  Button: () => {
    const feedback = el('span', { role: 'status' });
    return row(button('Save changes', { tone: 'solid', onClick: () => { feedback.textContent = 'Sample saved.'; } }), feedback);
  },
  Checkbox: () => checkboxLabel('Select claim for review'),
  Input: () => inputExample(true),
  Chips: () => chip('Needs review', { withIcon: true }),
  Chip: () => chip('Needs review', { withIcon: true }),
  Status: () => status('Needs review', 'threeQuarters'),
  'Tab Menu Item': () => tabs(['Overview', 'Activity'].map((title) => ({ title, content: title + ' for claim CLM-10482.' })), { label: 'Claim views' }),
  Tabs: () => tabs(['Overview', 'Details', 'Activity'].map((title) => ({ title, content: title + ' for claim CLM-10482.' })), { label: 'Claim views' }),
  Tag: () => {
    const filter = row();
    const removable = inputTag('Payer: Aetna', { onRemove: () => { removable.hidden = true; restore.hidden = false; restore.focus(); } });
    const restore = button('Restore filter', { hidden: true, onClick: () => { removable.hidden = false; restore.hidden = true; removable.focus(); } });
    filter.append(removable, restore);
    return filter;
  },
  Alert: () => alertBox('Review saved', 'Claim changes are ready for the billing team.', 'success'),
  Message: () => el('p', { class: 'message-bubble' }, 'Show claims awaiting review.'),
  'Data Table Cell': () => tableExample(true),
  'Data Table': () => tableExample(true),
  Toggle: () => toggle('Show closed claims'),
  'Progress Indicator': () => progressIndicator(15),
  Progress: () => row(progressMeter(68, { label: 'Review progress' })),
  'Date Picker': () => datePicker({ date: '2021-02-01', range: true }),
  'Page Header': pageHeaderExamples['Claim Detail · Complex'],
};

export function specimen(record, { primary = false, mode } = {}) {
  if (Object.hasOwn(referenceSpecimens, record.name)) return referenceSpecimens[record.name]();
  if (primary && Object.hasOwn(primaryExamples, record.name)) return primaryExamples[record.name]();
  if (record.group === 'Foundations' || record.name === 'Shadow' || record.name === 'Divider') return foundation(record.name);
  switch (record.name) {
    case 'Alert Icon': return row(
      alertIcon('warning', 'Warning'), alertIcon('delete', 'Delete'), alertIcon('error', 'Alert'),
      alertIcon('pending', 'Pending'), alertIcon('success', 'Success'), alertIcon('loading', 'Loading'),
      alertIcon('timeout', 'Time Out'), alertIcon('info', 'Number', { number: 1 }), alertIcon('info', 'Information'),
      alertIcon('error', 'Alert on white', { white: true }), alertIcon('success', 'Success on white', { white: true }));
    case 'Profile Image': return row(avatar(), el('span', null, 'Alex Rivera'));
    case 'Character Count': return characterCountExample();
    case 'Response': return response('Review saved.', 'success');
    case 'Breadcrumbs Item': return crumbs(true);
    case 'Breadcrumbs': return crumbs(false);
    case 'Button': return buttonExample();
    case 'Checkbox': return checkExample();
    case 'Dropdown Menu Item': return dropdownItemExamples({ mode, primary });
    case 'Dropdown Menu': return dropdownExample();
    case 'Input Elements': return inputElementExamples(primary);
    case 'Input': return inputExample(false);
    case 'Chips':
    case 'Chip': return stack(...['large', 'medium', 'small'].map(chipExamples));
    case 'Navigation Section Label': return navigationSectionLabel('Revenue cycle');
    case 'Navigation Tab': return tabExample(['Claims', 'Denials'], 'navigation-example');
    case 'Navigation': return tabExample(['Overview', 'Claims', 'Denials'], 'navigation-example');
    case 'Quick Info Header': return row(el('strong', null, 'Expected payment'), icon('information'));
    case 'Status': return row(
      status('1/4', 'quarter'), status('1/2', 'half'), status('3/4', 'threeQuarters'), status('4/4', 'done'),
      status('AI', 'ai'), status('Denied', 'denied'), status('Draft', 'draft'), status('Archived', 'archived'),
      status('Text', 'text'), status('Placeholder', 'teal'), status('Placeholder', 'lime'), status('Placeholder', 'pink'));
    case 'Tab Menu Item': return tabItemExamples();
    case 'Tabs': return tabsExample();
    case 'Tag': return stack(row(tag('Medicare'), tag('Appeals', 'purple'), tag('Needs review', 'yellow')),
      row(tag('Medicare', 'blue', { size: 'small' }), tag('Appeals', 'purple', { size: 'small' }), inputTag('Tag Button')),
      row(inputTag('Payer: Aetna', { onRemove: ({ currentTarget }) => { currentTarget.hidden = true; } })));
    case 'Steps': return steps(['Review', 'Prepare', 'Confirm']);
    case 'Radio Selection Element': return radioExample('Assign to');
    case 'Radio Selection': return radioExample('Review team');
    case 'Alert': return stack(alertBox('Review saved', 'Claim changes are ready for the billing team.', 'success'),
      alertBox('Payment details missing', 'Add the remittance before continuing.', 'error'),
      alertBox('Filing deadline approaching', 'Submit the appeal by Friday.', 'warning'),
      alertBox('Review in progress', 'The claim is assigned to billing review.'));
    case 'Card': return informationCard('Claim information', [['Claim ID', 'CLM-10482'], ['Payer', 'Blue Shield'], ['Shortfall', '$95.00']]);
    case 'Display Form Text': return el('dl', null, displayFormText('Payer', 'Blue Shield'));
    case 'Filter Item': return filterExample(false);
    case 'Filter Bar & Dropdown Menu': return filterExample(true);
    case 'Slider': {
      const value = el('output', null, '40%');
      return stack(field('Review threshold', el('input', { type: 'range', min: 0, max: 100, value: 40,
        onInput: ({ target }) => { value.textContent = target.value + '%'; } })), value);
    }
    case 'Data Table Cell': return tableCellSpecimens();
    case 'Data Table': return tableExample();
    case 'Warning Banner': return dismissibleWarning();
    case 'Text Paragraph': return el('p', { class: 'youlify-type-label-medium-medium' }, 'The payer reimbursed less than expected. Review the remittance and determine whether to appeal.');
    case 'Footer': return productFooter(['Questions? Email us at ', el('a', { href: 'mailto:onboarding@youlify.com' }, 'onboarding@youlify.com')], 'Copyright © 2024-2025 Youlify. All rights reserved.');
    case 'Toggle': return row(toggle('Show closed claims'), toggle('Show unread claims', { checked: true }), toggle('Locked setting', { disabled: true }));
    case 'Tooltips': return tooltip('Expected payment', 'The contracted amount for this service.');
    case 'Progress Indicator': return progressExample(true);
    case 'Progress': return progressExample(false);
    case 'Form List Row & Section': return claimFormSection(input({ value: 'Payment below expected amount' }), select(['Blue Shield', 'Aetna', 'Medicare']));
    case 'Navigation Profile': return disclosure('Alex Rivera', row(avatar(), 'Billing review'));
    case 'Conversational AI': {
      const spec = makeSpec('denial-insights');
      spec.nodes = spec.nodes.filter((item) => item.type === 'chart' || item.type === 'chat');
      return renderPrototype(spec);
    }
    case 'Date Picker': return datePickerExample();
    case 'Page Header': return stack(Object.values(pageHeaderExamples).map((example) => example()));
    case 'Log In': return signInExample();
    case 'Form List': return formListExample(primary);
    case 'Message': return stack(el('p', { class: 'message-bubble' }, 'Show claims awaiting review.'), el('p', { class: 'message-bubble reply' }, '4 sample claims are awaiting review.'));
    case 'Pagination': return pagination({ total: 72 });
    case 'Popup Window': return button('Open review dialog', { onClick: () => {
      const modal = popupWindow('Review claim', 'Confirm the payment and payer before continuing.', null, [
        button('Cancel', { onClick: () => modal.close() }),
        button('Confirm', { tone: 'solid', onClick: () => modal.close() }),
      ]);
      showDialog(modal);
    } });
    case 'Quick Info': return detailsExample('What is expected payment?');
    case 'Upload & Download': return fileExample();
    case 'Data Visualization Axis': {
      const spec = makeSpec('underpayments');
      spec.nodes = spec.nodes.filter((item) => item.type === 'chart');
      return renderPrototype(spec);
    }
    default: throw new Error('Missing specimen for ' + record.name);
  }
}

export function hasVariantExamples(name) {
  return Object.hasOwn(primaryExamples, name) || ['Form List', 'Dropdown Menu Item', 'Input Elements'].includes(name);
}
