import assert from 'node:assert/strict';
import test from 'node:test';
import { inventory } from '../src/data/inventory.js';
import { componentDetails } from '../src/data/component-details.js';
import { patterns } from '../src/data/patterns.js';
import { templates } from '../src/data/templates.js';
import { componentHref, parseRoute } from '../src/lib/routing.js';
import { applyPlaygroundBrief, createPrototype } from '../src/prototype/create.js';
import { parseLocalEdit } from '../src/prototype/edits.js';
import { makePatternSpec } from '../src/prototype/patterns.js';
import { makeSpec, validatePlaygroundSpec, validateSpec } from '../src/prototype/spec.js';

test('every catalog entry has a measurement target, usage, and states', () => {
  assert.deepEqual(Object.keys(componentDetails).sort(), inventory.map(({ name }) => name).sort());
  for (const [name, [selector, usage, states]] of Object.entries(componentDetails)) {
    assert.ok(selector && usage && Object.keys(states).length, name);
  }
});

test('templates, patterns, and component routes resolve after the migration', () => {
  for (const { id } of templates) assert.equal(validatePlaygroundSpec(makeSpec(id)).template, id);
  for (const { id } of patterns) {
    assert.equal(parseRoute('#/patterns/' + id).pattern.id, id);
    assert.deepEqual(validateSpec(makePatternSpec(id)), makePatternSpec(id));
  }
  for (const record of inventory) assert.equal(parseRoute(componentHref(record.name)).title, record.name);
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
