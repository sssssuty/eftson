import assert from 'node:assert/strict';
import test from 'node:test';
import { inventory } from '../src/data/inventory.js';
import { chipFamilyDetails, componentDetails, iconOnlyButtonDetails, inputElementDetails } from '../src/data/component-details.js';
import { compositionTags, directDependencies } from '../src/data/component-composition.js';
import { componentNameSuggestions, searchComponentSidebar } from '../src/data/component-search.js';
import { componentNavSections } from '../src/data/componentNav.js';
import { agentWritingGuide, marketingWritingExamples, uxWritingExamples, workflowCopy } from '../src/data/writing-style.js';
import { reviewPrototypeCopy } from '../src/prototype/copy-review.js';
import { patterns } from '../src/data/patterns.js';
import { templates } from '../src/data/templates.js';
import { componentHref, parseRoute } from '../src/lib/routing.js';
import { applyPlaygroundBrief, createPrototype } from '../src/prototype/create.js';
import { parseLocalEdit } from '../src/prototype/edits.js';
import { makePatternSpec } from '../src/prototype/patterns.js';
import { resolveSharedReview } from '../src/prototype/share.js';
import { makeSpec, validatePlaygroundSpec, validateSpec } from '../src/prototype/spec.js';

test('prototype platform survives validation and linked review templates', () => {
  for (const platform of ['rcm', 'onboarding', 'patient']) {
    const spec = makeSpec('payment-analysis', { platform });
    assert.equal(validatePlaygroundSpec(JSON.parse(JSON.stringify(spec))).platform, platform);
    assert.equal(resolveSharedReview(spec, '#/playground?template=payer-mix').platform, platform);
  }
  assert.throws(() => validateSpec({ ...makeSpec(), platform: 'other' }), /Choose RCM/);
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
    if (['Tooltips', 'Dropdown Menu'].includes(name)) assert.deepEqual(states, {});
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
  assert.ok(!compositionTags('Input Elements', 'tag-selection').atoms.some(({ name }) => name === 'Status'));
});

test('sidebar suggests catalog names and filters selected names or dependencies', () => {
  const items = (query, operator) => searchComponentSidebar(query, operator).flatMap(({ items }) => items);
  assert.equal(componentNameSuggestions(' PoP ')[0], 'Popup Window');
  assert.ok(componentNameSuggestions('toast').includes('Toast'));
  assert.ok(componentNameSuggestions('symbol').includes('Icon Symbol'));
  assert.ok(componentNameSuggestions('pop').includes('Warning Popup'));
  assert.ok(componentNameSuggestions('text').includes('Text Button'));
  assert.deepEqual(componentNameSuggestions('Typography'), []);
  const contains = items('Text Button', 'includes').map(({ name }) => name);
  assert.ok(contains.includes('Page Header'));
  assert.ok(items('Text Button', 'includes').find(({ name }) => name === 'Table').children.includes('Primary Table'));
  assert.ok(!contains.includes('Upload File'));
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
  for (const record of inventory) assert.equal(parseRoute(componentHref(record.name)).title, record.name);
  assert.equal(parseRoute('#/components/conversational-ai').title, 'Conversation Text Blurb');
  assert.equal(parseRoute('#/components/data-table').title, 'Primary Table');
  assert.equal(parseRoute('#/components/resolution-section').mode.variant, 'resolution-section');
  for (const slug of ['quick-info', 'data-visualization-axis', 'claim-comparison', 'document-preview', 'product-sidebar', 'upload-file-window', 'upload-download']) {
    assert.equal(parseRoute('#/components/' + slug).section, 'missing');
  }
  assert.equal(parseRoute('#/components/alert-icon').title, 'Icon Symbol');
  assert.equal(parseRoute('#/components/corner').title, 'Corner Radius');
  assert.equal(parseRoute('#/components/system-notification-popup').title, 'Toast');
  assert.equal(parseRoute('#/components/button').mode.name, 'Text Button');
  assert.equal(parseRoute('#/components/button?mode=text-button').mode.name, 'Text Button');
  assert.equal(parseRoute('#/components/button?mode=icon-only-button').mode.name, 'Icon Only Button');
  assert.equal(parseRoute('#/components/input-elements').mode.name, 'Selection');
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
