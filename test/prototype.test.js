import assert from 'node:assert/strict';
import test from 'node:test';
import { inventory } from '../src/data/inventory.js';
import { patterns } from '../src/data/patterns.js';
import { templates } from '../src/data/templates.js';
import { componentHref, parseRoute } from '../src/lib/routing.js';
import { parseLocalEdit } from '../src/prototype/edits.js';
import { makePatternSpec } from '../src/prototype/patterns.js';
import { makeSpec, validateSpec } from '../src/prototype/spec.js';

test('templates, patterns, and component routes resolve after the migration', () => {
  for (const { id } of templates) assert.equal(validateSpec(makeSpec(id)).template, id);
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
