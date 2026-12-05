import assert from 'node:assert/strict';
import test from 'node:test';
import { inventory } from '../src/data/inventory.js';
import { chipFamilyDetails, componentDetails, iconOnlyButtonDetails, inputElementDetails } from '../src/data/component-details.js';
import { catalogComponentConsumers, compositionTags, directDependencies } from '../src/data/component-composition.js';
import { componentNameSuggestions, searchComponentSidebar } from '../src/data/component-search.js';
import { componentNavSections } from '../src/data/componentNav.js';
import { agentWritingGuide, marketingWritingExamples, uxWritingExamples, workflowCopy } from '../src/data/writing-style.js';
import { reviewPrototypeCopy } from '../src/prototype/copy-review.js';
import { indexedPatterns, patterns } from '../src/data/patterns.js';
import { templates } from '../src/data/templates.js';
import { componentHref, parseRoute } from '../src/lib/routing.js';
import { applyPlaygroundBrief, createPrototype } from '../src/prototype/create.js';
import { matchCatalog, playgroundCatalog } from '../src/prototype/catalog.js';
import { designIndex, playgroundIndexContext } from '../src/prototype/design-index.js';
import { parseLocalEdit } from '../src/prototype/edits.js';
import { makePatternSpec } from '../src/prototype/patterns.js';
import { resolveSharedReview } from '../src/prototype/share.js';
import { makeSpec, validatePlaygroundSpec, validateSpec } from '../src/prototype/spec.js';

test('the shared index covers routed templates, patterns, elements, and variants', () => {
  assert.equal(new Set(designIndex.map(({ type, id }) => `${type}/${id}`)).size, designIndex.length);
  assert.deepEqual(designIndex.filter(({ type }) => type === 'template').map(({ id }) => id), templates.map(({ id }) => id));
  assert.deepEqual(designIndex.filter(({ type }) => type === 'pattern').map(({ id }) => id), indexedPatterns.map(({ id }) => id));
  const components = designIndex.filter(({ page }) => page);
  assert.equal(components.length, playgroundCatalog.length);
  for (const { name, page, mode, required } of components) {
    assert.ok(required, name);
    assert.equal(parseRoute(componentHref(page, mode)).title, page);
  }
  for (const template of templates) {
    assert.equal(parseRoute('#/templates/' + template.id).template, template);
    assert.doesNotThrow(() => validatePlaygroundSpec(makeSpec(template.id)));
  }
  for (const pattern of indexedPatterns) {
    assert.equal(parseRoute('#/patterns/' + pattern.id).pattern, pattern);
    assert.doesNotThrow(() => validatePlaygroundSpec(makePatternSpec(pattern.id)));
  }
  const warning = playgroundIndexContext('Build a Warning Popup').relevantDefinitions.find(({ name }) => name === 'Warning Popup');
  assert.equal(warning.required, 'Title, body text, and at least one CTA');
  assert.ok(playgroundIndexContext('做一个确认弹窗').relevantDefinitions.some(({ name }) => name === 'Warning Popup'));
});

test('prototype platform survives validation and linked review templates', () => {
  for (const platform of ['rcm', 'onboarding', 'patient']) {
    const spec = makeSpec('payment-analysis', { platform });
    assert.equal(validatePlaygroundSpec(JSON.parse(JSON.stringify(spec))).platform, platform);
    assert.equal(resolveSharedReview(spec, '#/playground?template=payer-mix').platform, platform);
  }
  assert.throws(() => validateSpec({ ...makeSpec(), platform: 'other' }), /Choose RCM/);
});

test('Playground inserts named options in the existing Navigation with Icon foundation glyphs', () => {
  const brief = 'i want you to prototype a navigation. below the current All Claim option, add a new option called "Diamond". with the diamond Icon';
  const original = createPrototype(brief);
  const claimOptions = (spec) => spec.nodes[1].props.groups.find(({ title }) => title === 'Claims').items;
  assert.equal(original.template, 'navigation-preview');
  assert.deepEqual(claimOptions(original).slice(-2), [
    { label: 'All Claims', glyph: 'All Claims' },
    { label: 'Diamond', glyph: 'Diamond' },
  ]);
  const next = applyPlaygroundBrief('Add “Audit” above “Diamond” with the Search icon.', original);
  assert.equal(next.newScreen, false);
  assert.deepEqual(claimOptions(next.spec).slice(-2), [
    { label: 'Audit', glyph: 'Search' },
    { label: 'Diamond', glyph: 'Diamond' },
  ]);
  assert.equal(claimOptions(original).at(-2).label, 'All Claims');
  assert.throws(() => applyPlaygroundBrief('Add Audit below Claim Review with the Search icon.', original), /more than one section/);
  assert.throws(() => applyPlaygroundBrief('Add Audit after Diamond with the nonexistent icon.', original), /Icon foundation/);
});

test('Popup Window routes and Playground briefs resolve all three variants', () => {
  const loading = createPrototype('Show a loading popup while checking payer eligibility.');
  assert.deepEqual(loading.nodes[1].props, {
    variant: 'loading', title: 'Loading…', description: 'Checking payer eligibility.',
  });
  const warning = createPrototype('Create a warning popup titled “Delete Invoice” with the message “This removes the sample invoice.” and a confirm button labeled “Delete Invoice”.');
  assert.deepEqual(warning.nodes[1].props, {
    variant: 'warning', title: 'Delete Invoice', description: 'This removes the sample invoice.', confirmLabel: 'Delete Invoice',
  });
  const { spec: input, newScreen } = applyPlaygroundBrief('Create an input popup that asks for the Claim ID and Date of Service.', warning);
  assert.equal(newScreen, true);
  assert.deepEqual(input.nodes[1].props.fields, [{ label: 'Claim ID', kind: 'text' }, { label: 'Date of Service', kind: 'date' }]);
  assert.equal(createPrototype('创建一个输入弹窗，填写理赔编号和服务日期。', 'atoms').nodes[1].props.fields[1].kind, 'date');
  assert.deepEqual(validatePlaygroundSpec(JSON.parse(JSON.stringify(input))), input);
  for (const variant of ['loading', 'warning', 'input']) {
    assert.equal(parseRoute(componentHref('Popup Window', variant)).mode.id, variant);
  }
  assert.equal(parseRoute(componentHref('Popup Window')).mode.id, 'warning');
  assert.throws(() => validateSpec({ ...loading, nodes: [loading.nodes[0], {
    ...loading.nodes[1], props: { ...loading.nodes[1].props, confirmLabel: 'Continue' },
  }] }), /Loading popups cannot have action buttons/);
});

test('a warning popup keeps the supplied claim copy and beats workflow keywords', () => {
  const brief = 'help me build a warning popup with the text below:\n'
    + '**This claim will be moved to the Claim Review Work Queue.&#x20;**&#x20;If it passes all claim checks, it will be queued for submission. Otherwise, it will remain in Claim Review for your review.  Back/Confirm';
  const { spec, newScreen } = applyPlaygroundBrief(brief, makeSpec());
  assert.equal(newScreen, true);
  assert.equal(spec.template, 'popup-window');
  assert.deepEqual(spec.nodes[1].props, {
    variant: 'warning',
    title: 'This claim will be moved to the Claim Review Work Queue.',
    description: 'If it passes all claim checks, it will be queued for submission. Otherwise, it will remain in Claim Review for your review.',
    cancelLabel: 'Back',
    confirmLabel: 'Confirm',
  });
});

test('a request to prototype a warning message uses its copy and CTA labels', () => {
  const title = 'This claim will be moved to the Claim Review Work Queue.';
  const description = 'If it passes all claim checks, it will be queued for submission. Otherwise, it will remain in Claim Review for your review.';
  const backConfirmBriefs = [
    'I need you to prototype a warning message with the text and cta:\n\n' + title + '\n' + description + '\n\nBack/Confirm',
    'build a prototype of a warning message with copy and CTA\n\n' + title + '\n' + description + '\n\nBack/Confirm',
    'build a prototype of a warning message with copy and CTA  ' + title + '  ' + description + '  Back/Confirm',
  ];
  const cases = [
    ...backConfirmBriefs.map((brief) => [brief, 'Back', 'Confirm']),
    [backConfirmBriefs[2].replace('Back/Confirm', 'No/Confirm'), 'No', 'Confirm'],
    [backConfirmBriefs[1].replace('Back/Confirm', 'Keep as Draft / Send for Review'), 'Keep as Draft', 'Send for Review'],
  ];
  for (const [brief, cancelLabel, confirmLabel] of cases) {
    const { spec, newScreen } = applyPlaygroundBrief(brief, makeSpec());
    assert.equal(newScreen, true);
    assert.equal(spec.template, 'popup-window');
    assert.deepEqual(spec.nodes[1].props, { variant: 'warning', title, description, cancelLabel, confirmLabel });
  }
  assert.ok(createPrototype('Build a claim work queue with a warning message for missing information.').nodes.some(({ type }) => type === 'queue'));
});

test('every catalog entry has a measurement target and usage', () => {
  assert.deepEqual(Object.keys(componentDetails).sort(), inventory.map(({ name }) => name).sort());
  for (const [name, [selector, usage, states]] of Object.entries(componentDetails)) {
    assert.ok(selector && usage, name);
    if (['Tooltips', 'Dropdown Menu', 'Information Icon Symbol'].includes(name)) assert.deepEqual(states, {});
    else assert.ok(Object.keys(states).length, name);
  }
});

test('variant measurement details are individual property and value rows', () => {
  const details = { ...componentDetails, ...chipFamilyDetails, ...inputElementDetails, 'Icon Only Button': iconOnlyButtonDetails };
  for (const [name, [, , , variants]] of Object.entries(details)) {
    for (const [variant, rows] of Object.entries(variants || {})) {
      if (rows == null) continue;
      assert.ok(Array.isArray(rows), name + ' / ' + variant);
      for (const row of rows) {
        assert.ok(Array.isArray(row) && row.length === 2 && row.every((value) => typeof value === 'string' && value.length > 0),
          name + ' / ' + variant);
      }
    }
  }
});

test('composition covers every component and only links to catalog entries', () => {
  const catalog = componentNavSections.flatMap(({ title, items }) => items.flatMap(({ name, variants, children }) =>
    (children || [name, ...(variants || []).map((variant) => variant.name)]).map((name) => ({ name, group: title }))));
  const names = new Set(catalog.map(({ name }) => name));
  for (const entry of catalog) {
    const isFamily = componentNavSections.some(({ items }) => items.some(({ name, variants }) => name === entry.name && variants));
    if (entry.group === 'Foundations' || isFamily) continue;
    const dependencies = directDependencies(entry);
    assert.ok(dependencies, entry.name);
    for (const { name } of dependencies) assert.ok(names.has(name), entry.name + ' → ' + name);
  }
  const { atoms, foundations } = compositionTags('Page Header');
  assert.ok(atoms.some(({ name, page, mode }) => name === 'Text Button' && page === 'Button' && mode === 'text-button'));
  assert.ok(atoms.some(({ name }) => name === 'Breadcrumbs Item'));
  assert.ok(foundations.some(({ name }) => name === 'Typography'));
  assert.ok(!compositionTags('Form Input Element', 'tag-selection').atoms.some(({ name }) => name === 'Status'));
});

test('catalog usage resolves direct consumers across detail pages', () => {
  assert.deepEqual(catalogComponentConsumers('Button', 'date-button').map(({ name }) => name), ['Date Picker', 'Pagination']);
  assert.deepEqual(compositionTags('Pagination').atoms.map(({ name }) => name), ['Date Button', 'Icon Only Button', 'Selection', 'Short Text Input']);
  assert.deepEqual(catalogComponentConsumers('Breadcrumbs Item'), [{
    name: 'Breadcrumbs', page: 'Breadcrumbs', mode: null, group: 'Molecules',
  }]);
  assert.deepEqual(catalogComponentConsumers('Form Input Element', 'selection').map(({ name }) => name), ['Form Input', 'Form List Row and Section', 'Pagination']);
  assert.ok(catalogComponentConsumers('Instruction Icon Symbol').some(({ mode }) => mode === 'warning'));
  assert.deepEqual(catalogComponentConsumers('Information Icon Symbol').map(({ name }) => name), ['File Upload']);
  assert.ok(catalogComponentConsumers('Profile Image').some(({ name }) => name === 'Navigation Profile'));
  assert.deepEqual(catalogComponentConsumers('Navigation Profile').map(({ name }) => name), ['Navigation Header', 'Navigation Footer']);
  assert.ok(compositionTags('Primary Navigation').atoms.some(({ name }) => name === 'Navigation Profile'));
  assert.deepEqual(compositionTags('Secondary Navigation').atoms.map(({ name }) => name), ['Secondary Navigation Option']);
  assert.equal(parseRoute('#/components/navigation').title, 'Primary Navigation');
  assert.deepEqual(compositionTags('Primary Table').atoms.map(({ name }) => name), ['Table Content Cell', 'Table Header Cell']);
  assert.deepEqual(catalogComponentConsumers('Missing catalog entry'), []);
});

test('sidebar suggests catalog names and filters selected names or dependencies', () => {
  const items = (query, operator) => searchComponentSidebar(query, operator).flatMap(({ items }) => items);
  assert.equal(componentNameSuggestions(' PoP ')[0], 'Popup Window');
  assert.ok(componentNameSuggestions('toast').includes('Toast'));
  assert.ok(componentNameSuggestions('symbol').includes('Instruction Icon Symbol'));
  assert.ok(componentNameSuggestions('pop').includes('Warning Popup'));
  assert.ok(componentNameSuggestions('text').includes('Text Button'));
  assert.deepEqual(componentNameSuggestions('Typography'), []);
  const contains = items('Text Button', 'includes').map(({ name }) => name);
  assert.ok(contains.includes('Page Header'));
  assert.ok(items('Table Content Cell', 'includes').find(({ name }) => name === 'Table').children.includes('Primary Table'));
  assert.ok(!contains.includes('File Upload'));
  assert.ok(!contains.includes('Button'));
  const checkbox = items('Checkbox', 'includes').find(({ name }) => name === 'Dropdown Menu Item');
  assert.deepEqual(checkbox.variants.map(({ name }) => name), ['Multi-Select']);
  assert.ok(items('Shadow', 'includes').some(({ name }) => name === 'Dropdown Menu'));
  assert.deepEqual(items('Popup Window').map(({ name }) => name), ['Popup Window']);
  assert.deepEqual(items('Button Tab Item').map(({ name, children }) => [name, children]), [['Tab Item', ['Button Tab Item']]]);
  assert.deepEqual(items('Button Tab Item', 'includes').find(({ name }) => name === 'Tabs').children, ['Button Tab']);
});

test('templates, patterns, and component routes resolve after the migration', () => {
  for (const { id } of templates) assert.equal(validatePlaygroundSpec(makeSpec(id)).template, id);
  for (const { id } of patterns) {
    assert.equal(parseRoute('#/patterns/' + id).pattern.id, id);
    assert.deepEqual(validateSpec(makePatternSpec(id)), makePatternSpec(id));
  }
  assert.deepEqual(validatePlaygroundSpec(makePatternSpec('quick-info', { emptyNotes: true })).nodes.at(-1).props, { emptyNotes: true });
  assert.equal(createPrototype('Build a Quick Info pattern.').nodes.at(-1).type, 'quick-info');
  for (const record of inventory) assert.equal(parseRoute(componentHref(record.name)).title, record.name);
  assert.equal(parseRoute('#/components/conversational-ai').title, 'Conversation Text Blurb');
  assert.equal(parseRoute('#/components/data-table').title, 'Primary Table');
  assert.equal(componentHref('File Upload'), '#/components/file-upload');
  assert.equal(parseRoute('#/components/upload-file').title, 'File Upload');
  for (const route of ['resolution-section', 'agentic-process-card', 'card?mode=information-card&variant=resolution-section']) {
    assert.equal(parseRoute('#/components/' + route).mode.id, 'agentic-process-card');
  }
  for (const slug of ['quick-info', 'data-visualization-axis', 'claim-comparison', 'document-preview', 'product-sidebar', 'upload-file-window', 'upload-download']) {
    assert.equal(parseRoute('#/components/' + slug).section, 'missing');
  }
  assert.equal(parseRoute('#/components/alert-icon').title, 'Instruction Icon Symbol');
  assert.equal(parseRoute('#/components/icon-symbol').title, 'Instruction Icon Symbol');
  assert.equal(parseRoute('#/components/corner').title, 'Corner Radius');
  assert.equal(parseRoute('#/components/system-notification-popup').title, 'Toast');
  assert.equal(parseRoute('#/components/button').mode.name, 'Text Button');
  assert.equal(parseRoute('#/components/button?mode=text-button').mode.name, 'Text Button');
  assert.equal(parseRoute('#/components/button?mode=icon-only-button').mode.name, 'Icon Only Button');
  assert.equal(componentHref('Form Input'), '#/components/form-input');
  assert.equal(parseRoute('#/components/input').title, 'Form Input');
  assert.equal(parseRoute('#/components/form-input').title, 'Form Input');
  assert.equal(parseRoute('#/components/input-elements').mode.name, 'Selection');
  assert.equal(componentHref('Form Input Element', 'input-label'), '#/components/form-input-element?mode=input-label');
  assert.equal(parseRoute('#/components/input-elements?mode=input-label').title, 'Form Input Element');
  assert.equal(parseRoute('#/components/form-input-element?mode=input-label').mode.name, 'Input Label');
  assert.equal(parseRoute('#/components/metric-card').mode.id, 'metric-card');
  for (const [id, name] of [['tag-selection', 'Tag Selection'], ['short-text-input', 'Short Text Input'], ['text-area', 'Text Area']]) {
    assert.equal(parseRoute('#/components/input-elements?mode=' + id).mode.name, name);
  }
  assert.equal(parseRoute('#/components/constructor').section, 'missing');
  assert.equal(parseRoute('#/docs/spec/copywriting').page.id, 'writing-style');
});

test('older template exports migrate to the current prototype schema', () => {
  const spec = validateSpec({ template: 'clearinghouse', title: 'Rejected claims', primaryColor: '#102030', radius: 8, compact: true });
  assert.equal(spec.nodes[0].props.title, 'Rejected claims');
  assert.deepEqual(spec.appearance, { primary: '#102030', radius: 8, compact: true });
  assert.equal(spec.nodes[1].type, 'queue');
});

test('incremental edits preserve stable IDs and unrelated components', () => {
  const original = makeSpec();
  const chart = parseLocalEdit('把 Chart 换成折线图。', original);
  const cpt = parseLocalEdit('Table 增加一个 CPT Column。', chart);
  const filters = parseLocalEdit('把 Filter 移到 Side Panel。', cpt);
  assert.deepEqual(original.nodes.map(({ id }) => id), filters.nodes.map(({ id }) => id));
  assert.deepEqual(original.nodes.slice(0, 2), filters.nodes.slice(0, 2));
  assert.equal(original.nodes[2].props.style, 'bar');
  assert.equal(filters.nodes[2].props.style, 'line');
  assert.equal(filters.nodes[3].props.columns[1], 'cpt');
  assert.equal(filters.nodes[3].props.filters, 'panel');
});

test('validation rejects unsupported component types and malformed layout rows', () => {
  const wrongType = makeSpec();
  wrongType.nodes[0].type = ['heading'];
  assert.throws(() => validateSpec(wrongType), /unsupported component type/);
  const badLayout = makePatternSpec('review-form');
  badLayout.layout[1][0] = badLayout.layout[1][1];
  assert.throws(() => validateSpec(badLayout), /Place each component once/);
  const badColumn = makeSpec();
  badColumn.nodes.at(-1).props.columns[0] = ['id'];
  assert.throws(() => validateSpec(badColumn), /column IDs/);
});

test('claim selections belong to the selected synthetic queue', () => {
  const spec = makePatternSpec('bulk-assignment');
  spec.nodes[1].props.initialSelection = ['CLM-10482'];
  assert.throws(() => validateSpec(spec), /sample source/);
});

test('Playground builds a supported brief and applies a local edit', () => {
  const brief = 'Build an underpaid claims dashboard so billing managers can find payment shortfalls by payer.';
  const prototype = createPrototype(brief);
  assert.equal(prototype.nodes[0].props.description, 'Billing managers can find payment shortfalls by payer.');
  assert.deepEqual(prototype.nodes.map(({ type }) => type), ['heading', 'metrics', 'chart', 'queue']);
  const edited = applyPlaygroundBrief('Add a CPT column', prototype);
  assert.equal(edited.newScreen, false);
  assert.ok(edited.spec.nodes.find(({ type }) => type === 'queue').props.columns.includes('cpt'));
  assert.throws(() => createPrototype('Build an approval screen with a custom widget.'), /Components catalog/);
  assert.throws(() => createPrototype('A weather map'), /supported screen/);
});

test('Playground accepts catalog patterns and rejects unsupported imported components and styles', () => {
  for (const { id } of patterns) assert.deepEqual(validatePlaygroundSpec(makePatternSpec(id)), makePatternSpec(id));
  const external = makeSpec();
  external.nodes.push({ id: 'custom', type: 'custom-widget', props: {} });
  assert.throws(() => validatePlaygroundSpec(external), /unsupported component type/);
  const offBrand = makeSpec();
  offBrand.appearance.primary = '#FF00FF';
  assert.throws(() => validatePlaygroundSpec(offBrand), /standard Youlify colors/);
});

test('Playground matches the complete catalog, including variants, by name and Usage', () => {
  const pages = new Set(playgroundCatalog.map(({ page }) => page));
  assert.deepEqual(pages, new Set(inventory.map(({ name }) => name)));
  for (const family of componentNavSections.flatMap(({ items }) => items)) {
    for (const mode of family.variants || []) {
      assert.ok(playgroundCatalog.some((entry) => entry.page === family.name && entry.mode?.id === mode.id));
    }
  }
  const draft = createPrototype('Build a screen with a Payment Card, Bar and Line Chart, and File Upload.');
  assert.deepEqual(draft.nodes.slice(1).map(({ props }) => props), [
    { page: 'Card', mode: 'payment-card' }, { page: 'Bar and Line Chart' }, { page: 'File Upload' },
  ]);
  assert.equal(createPrototype('Add Upload File.').nodes[1].props.page, 'File Upload');
  const previous = structuredClone(draft);
  previous.nodes.at(-1).props.page = 'Upload File';
  assert.doesNotThrow(() => validatePlaygroundSpec(previous));
  const prompt = 'Keep frequent filters visible and make applied criteria reversible.';
  assert.ok(matchCatalog(prompt).some(({ entry, source }) => entry.name === 'Filter Bar & Dropdown Menu' && source === 'usage'));
  assert.equal(createPrototype(prompt).nodes[1].props.page, 'Filter Bar & Dropdown Menu');
  const edit = applyPlaygroundBrief('Add a Date Picker', draft);
  assert.equal(edit.newScreen, false);
  assert.equal(edit.spec.nodes.at(-1).props.page, 'Date Picker');
  assert.equal(draft.nodes.length, 4);
});

test('Playground links paging to the matched claims table when a brief describes the workflow', () => {
  const prompt = 'Build a claims work queue that can filter by payer and show 50 records per page.';
  const matches = matchCatalog(prompt).map(({ entry }) => entry.name);
  for (const name of ['Primary Table', 'Filter Bar & Dropdown Menu', 'Pagination']) assert.ok(matches.includes(name), name);
  const draft = createPrototype(prompt);
  const queue = draft.nodes.find(({ type }) => type === 'queue');
  assert.equal(queue.props.pageSize, 50);
  assert.equal(queue.props.filters, 'toolbar');
  assert.deepEqual(validatePlaygroundSpec(JSON.parse(JSON.stringify(draft))), draft);
});

test('Playground composes a new workflow and revises it without changing the original', () => {
  const brief = 'Build a vendor intake form with fields for Company name, Email, and Start date. Actions: Save vendor';
  const first = createPrototype(brief);
  assert.equal(first.template, 'screen-composition');
  assert.deepEqual(first.nodes[1].props.atoms, [
    { kind: 'text', label: 'Company name' }, { kind: 'email', label: 'Email' },
    { kind: 'date', label: 'Start date' }, { kind: 'button', label: 'Save vendor' },
  ]);
  const revised = applyPlaygroundBrief('Add a Notes field', first);
  assert.equal(revised.newScreen, false);
  assert.deepEqual(revised.spec.nodes[1].props.atoms.at(-1), { kind: 'input', label: 'Notes' });
  assert.equal(first.nodes[1].props.atoms.length, 4);
  const next = applyPlaygroundBrief('Build a support dashboard that shows Open tickets and Resolved tickets', revised.spec);
  assert.equal(next.newScreen, true);
  assert.deepEqual(next.spec.nodes[1].props.metrics, ['Open tickets', 'Resolved tickets']);
});

test('Foundations-only briefs use composed screens and preserve their requested fields', () => {
  const first = createPrototype('Build an inventory table. Columns: Item, Quantity, and Status. Actions: Add item', 'foundations');
  assert.equal(first.componentUsage, 'foundations');
  assert.deepEqual(first.nodes[1].props.columns, ['Item', 'Quantity', 'Status']);
  assert.deepEqual(first.nodes[1].props.atoms, [{ kind: 'button', label: 'Add item' }]);
  const next = applyPlaygroundBrief('Add a Location column', first);
  assert.deepEqual(next.spec.nodes[1].props.columns, ['Item', 'Quantity', 'Status', 'Location']);
  assert.throws(() => validatePlaygroundSpec({ ...makeSpec(), componentUsage: 'foundations' }), /composed screen/);
});

test('SVG-derived templates resolve catalog views and use the selected synthetic encounter', () => {
  assert.equal(createPrototype('Build the Payer Mix screen so analysts can compare payment shares.').template, 'payer-mix');
  const selected = makeSpec('medical-records-appeal-letter', { claim: 'ENC-10485' });
  assert.equal(selected.nodes[0].props.title, 'Encounter #ENC-10485');
  assert.equal(selected.nodes[1].props.claim, 'ENC-10485');
  assert.deepEqual(validatePlaygroundSpec(selected), selected);
  selected.nodes[1].props.claim = 'ENC-10483';
  assert.throws(() => validatePlaygroundSpec(selected), /belongs to this resolution/);
});

test('writing examples open supported Playground patterns and appear in the agent guide', () => {
  const guide = agentWritingGuide();
  assert.ok(uxWritingExamples.length >= 5 && marketingWritingExamples.length >= 5);
  for (const example of uxWritingExamples) assert.ok(validatePlaygroundSpec(makePatternSpec(example.pattern)));
  for (const example of [...uxWritingExamples, ...marketingWritingExamples]) assert.ok(guide.includes(example.after));
  assert.equal(workflowCopy.claimsAssigned(1, 'Appeals team'), '1 claim assigned to Appeals team.');
});

test('Playground reviews editable copy and can revise it with a description edit', () => {
  for (const mode of ['catalog', 'atoms']) {
    assert.throws(() => createPrototype('Build an underpaid claims dashboard.\nPurpose: guarantee error-free coding', mode), /Writing Style/);
  }
  const spec = createPrototype('Build an underpaid claims dashboard.');
  assert.throws(() => applyPlaygroundBrief('Change the description to “guaranteed error-free coding”', spec), /Writing Style/);
  const revised = applyPlaygroundBrief('Change the description to “review payment shortfalls by payer”', spec);
  assert.equal(revised.spec.nodes[0].props.description, 'Review payment shortfalls by payer.');
  assert.deepEqual(reviewPrototypeCopy(revised.spec), []);
  assert.deepEqual(revised.spec.nodes.slice(1), spec.nodes.slice(1));
});

test('a shared review opens the linked encounter and returns to the edited original', () => {
  const embedded = makeSpec('denial-management-queue');
  embedded.nodes[0].props.title = 'My edited denial queue';
  const detail = resolveSharedReview(embedded, '#/playground?template=medical-records-appeal-letter&claim=ENC-10485');
  assert.equal(detail.nodes[1].props.claim, 'ENC-10485');
  assert.strictEqual(resolveSharedReview(embedded, '#/playground?template=denial-management-queue'), embedded);
  assert.strictEqual(resolveSharedReview(embedded, '#'), embedded);
  assert.strictEqual(resolveSharedReview(embedded, '#/playground?template=unavailable'), embedded);
});

test('flexible Playground builds and edits compositions from catalog atoms', () => {
  const brief = 'Build a custom review screen with a checkbox "Reviewed", a text area "Review note", and a button "Save review".';
  assert.throws(() => createPrototype(brief), /Youlify Components catalog/);
  const draft = createPrototype(brief, 'atoms');
  assert.equal(draft.componentUsage, 'atoms');
  assert.equal(draft.template, 'atom-composition');
  assert.deepEqual(draft.nodes[1].props.atoms, [
    { kind: 'checkbox', label: 'Reviewed' },
    { kind: 'input', label: 'Review note' },
    { kind: 'button', label: 'Save review' },
  ]);
  assert.deepEqual(validatePlaygroundSpec(JSON.parse(JSON.stringify(draft))), draft);
  assert.throws(() => applyPlaygroundBrief('Rename the title to "Review"', draft, 'catalog'), /flexible Component Usage/);
  const withAtoms = applyPlaygroundBrief('Add a checkbox "Ready" and a button "Save review"', makeSpec(), 'atoms');
  assert.equal(withAtoms.spec.nodes.at(-1).type, 'atom-section');
  assert.throws(() => createPrototype('Build a custom screen with a button and custom CSS', 'atoms'), /Components catalog/);
  assert.throws(() => createPrototype('Build a custom screen with a button "Process"', 'atoms'), /Writing Style/);
  draft.nodes[1].props.atoms.push({ kind: 'iframe', label: 'External widget' });
  assert.throws(() => validatePlaygroundSpec(draft), /Youlify atoms/);
});
