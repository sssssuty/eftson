import { templates } from '../data/templates.js';
import { patterns } from '../data/patterns.js';
import { claimColumns, claimFixtures, claimSets } from './fixtures.js';

const text = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 180;
const longText = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 600;
const oneOf = (...values) => (value) => values.includes(value);
const columns = (value) => Array.isArray(value) && value.length >= 2 && value.length <= 10 &&
  new Set(value).size === value.length && value.every((column) => typeof column === 'string' && Object.hasOwn(claimColumns, column));

const claim = (value) => claimFixtures.some(({ id }) => value === id);
const selection = (value) => Array.isArray(value) && value.length <= 6 && new Set(value).size === value.length && value.every(claim);

export const prototypeRegistry = {
  heading: {
    label: 'Page header',
    use: 'Name the page and its primary task. Use once, at the top.',
    props: { title: [text, 'Page title'], description: [longText, 'Optional supporting text', true] },
  },
  metrics: {
    label: 'Summary metrics',
    use: 'Show important changes before users scan the underlying records.',
    props: { mode: [oneOf('shortfall', 'denials'), 'shortfall or denials'] },
  },
  chart: {
    label: 'Analytics chart',
    use: 'Compare payers or show a trend. A selected value identifies the next detail or follow-up.',
    props: {
      title: [text, 'Chart title'],
      mode: [oneOf('payer', 'denials'), 'payer or denials'],
      style: [oneOf('bar', 'line'), 'bar or line'],
    },
  },
  queue: {
    label: 'Claims queue',
    use: 'Compare and act on repeated claim records. Use the detail panel for record context and confirm bulk changes.',
    props: {
      title: [text, 'Table title'],
      source: [oneOf('clearinghouse', 'underpayments'), 'clearinghouse or underpayments'],
      columns: [columns, '2 to 10 distinct column IDs from the provided list'],
      action: [oneOf('assign', 'appeal'), 'assign or appeal'],
      filters: [oneOf('toolbar', 'panel'), 'toolbar or panel'],
      initialQuery: [text, 'Initial sample search', true],
      initialSelection: [selection, 'Up to six distinct sample claim IDs', true],
    },
  },
  note: {
    label: 'Inline notice',
    use: 'Explain an exception or an important constraint near the work it affects.',
    props: { title: [text, 'Notice title'], body: [longText, 'Specific guidance'], tone: [oneOf('info', 'warning', 'success', 'error'), 'info, warning, success, or error'] },
  },
  chat: {
    label: 'Conversational example',
    use: 'Explore a selected denial period with a simulated follow-up.',
    props: { title: [text, 'Panel title'], placeholder: [text, 'Input hint'] },
  },
  record: {
    label: 'Record detail',
    use: 'Present the facts of one claim in a focused reading view.',
    props: { title: [text, 'Section title'], claim: [claim, 'A sample claim ID'] },
  },
  form: {
    label: 'Claim review form',
    use: 'Collect a review assignment or a short appeal reason with validation.',
    props: { title: [text, 'Form title'], claim: [claim, 'A sample claim ID'], mode: [oneOf('review', 'appeal'), 'review or appeal'] },
  },
  wizard: {
    label: 'Appeal draft steps',
    use: 'Separate claim context, reason entry, and confirmation for a longer appeal flow.',
    props: { title: [text, 'Flow title'], claim: [claim, 'A sample claim ID'] },
  },
  checklist: {
    label: 'Review checklist',
    use: 'Track a short list of review steps around a record decision.',
    props: {
      title: [text, 'Checklist title'],
      items: [(value) => Array.isArray(value) && value.length >= 1 && value.length <= 8 && value.every(text), '1 to 8 labels'],
    },
  },
};

const initialNodes = {
  clearinghouse: [
    { id: 'page-heading', type: 'heading', props: { title: 'Clearinghouse Rejection', description: 'Review rejected claims and assign the next action.' } },
    { id: 'rejections', type: 'queue', props: { title: 'Rejected claims', source: 'clearinghouse', columns: ['id', 'payer', 'reason', 'assignee', 'status'], action: 'assign', filters: 'toolbar' } },
  ],
  underpayments: [
    { id: 'page-heading', type: 'heading', props: { title: 'Underpaid Claims', description: 'Find payment shortfalls by payer and prepare appeal drafts.' } },
    { id: 'shortfall-metrics', type: 'metrics', props: { mode: 'shortfall' } },
    { id: 'payer-chart', type: 'chart', props: { title: 'Shortfall by payer', mode: 'payer', style: 'bar' } },
    { id: 'underpaid-claims', type: 'queue', props: { title: 'Claims to review', source: 'underpayments', columns: ['id', 'payer', 'expected', 'paid', 'shortfall', 'status'], action: 'appeal', filters: 'toolbar' } },
  ],
  'denial-insights': [
    { id: 'page-heading', type: 'heading', props: { title: 'Denial Insights Copilot', description: 'Review denial volume and explore the claims behind each month.' } },
    { id: 'denial-metrics', type: 'metrics', props: { mode: 'denials' } },
    { id: 'denial-chart', type: 'chart', props: { title: 'Denials over six months', mode: 'denials', style: 'bar' } },
    { id: 'denial-follow-up', type: 'chat', props: { title: 'Explore denial trends', placeholder: 'Ask about the selected month' } },
  ],
};

export const defaultAppearance = { primary: '#2D40CB', radius: 4, compact: false };

export function makeSpec(templateId = 'underpayments') {
  const template = templates.find(({ id }) => id === templateId) || templates[1];
  return { version: 1, template: template.id, appearance: { ...defaultAppearance }, nodes: structuredClone(initialNodes[template.id]) };
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function checkKeys(value, keys, label) {
  if (!object(value)) throw new Error(label + ' must be an object.');
  for (const key of Object.keys(value)) {
    if (!keys.includes(key)) throw new Error(label + ' has an unknown field: ' + key + '.');
  }
}

function convertLegacy(spec) {
  checkKeys(spec, ['template', 'title', 'primaryColor', 'radius', 'compact'], 'Template');
  if (!templates.some(({ id }) => id === spec.template)) throw new Error('Choose a supported template.');
  const migrated = makeSpec(spec.template);
  if (spec.title !== undefined) migrated.nodes[0].props.title = spec.title;
  migrated.appearance = {
    primary: spec.primaryColor ?? defaultAppearance.primary,
    radius: spec.radius ?? defaultAppearance.radius,
    compact: spec.compact ?? defaultAppearance.compact,
  };
  return migrated;
}

export function validateSpec(raw) {
  if (!object(raw)) throw new Error('The prototype must be a JSON object.');
  const spec = raw.version === undefined && raw.template && raw.nodes === undefined ? convertLegacy(raw) : raw;
  checkKeys(spec, ['version', 'template', 'appearance', 'nodes', 'layout'], 'Prototype');
  if (spec.version !== 1) throw new Error('Use prototype version 1.');
  if (!templates.some(({ id }) => id === spec.template)) throw new Error('Choose a supported template.');
  checkKeys(spec.appearance, ['primary', 'radius', 'compact'], 'Appearance');
  if (typeof spec.appearance.primary !== 'string' || !/^#[\da-f]{6}$/i.test(spec.appearance.primary)) {
    throw new Error('Primary color must be a six-digit hex color.');
  }
  if (![2, 4, 6, 8].includes(spec.appearance.radius) || typeof spec.appearance.compact !== 'boolean') {
    throw new Error('Use radius 2, 4, 6, or 8 and a boolean compact setting.');
  }
  if (!Array.isArray(spec.nodes) || spec.nodes.length < 1 || spec.nodes.length > 16) {
    throw new Error('A prototype needs 1 to 16 components.');
  }
  const ids = new Set();
  for (const [index, node] of spec.nodes.entries()) {
    const label = 'Component ' + (index + 1);
    checkKeys(node, ['id', 'type', 'props'], label);
    if (typeof node.id !== 'string' || !/^[a-z][a-z0-9-]{0,39}$/.test(node.id) || ids.has(node.id)) {
      throw new Error(label + ' needs a unique lowercase ID.');
    }
    ids.add(node.id);
    if (typeof node.type !== 'string' || !Object.hasOwn(prototypeRegistry, node.type)) throw new Error(label + ' uses an unsupported component type.');
    const { props } = prototypeRegistry[node.type];
    checkKeys(node.props, Object.keys(props), node.id);
    for (const [name, [valid, description, optional]] of Object.entries(props)) {
      if (optional && !Object.hasOwn(node.props, name)) continue;
      if (!valid(node.props[name])) throw new Error(node.id + ' → ' + name + ': ' + description + '.');
    }
    if (node.type === 'queue' && node.props.initialSelection?.some((claimId) => !claimSets[node.props.source].includes(claimId))) {
      throw new Error('Initial selections must belong to the queue’s sample source.');
    }
  }
  if (spec.nodes[0].type !== 'heading' || spec.nodes.filter(({ type }) => type === 'heading').length !== 1) {
    throw new Error('Use one page header as the first component.');
  }
  if (spec.nodes.filter(({ type }) => type === 'queue').length > 1) throw new Error('Use up to one claims queue.');
  if (Object.hasOwn(spec, 'layout')) {
    const rows = spec.layout;
    if (!Array.isArray(rows) || !rows.length || rows.some((row) =>
      !Array.isArray(row) || !row.length || row.length > 2 || row.some((id) => typeof id !== 'string' || !ids.has(id)))) {
      throw new Error('Layout rows must name one or two existing component IDs.');
    }
    const placed = rows.flat();
    if (placed.length !== ids.size || new Set(placed).size !== ids.size || rows[0].length !== 1 || rows[0][0] !== spec.nodes[0].id) {
      throw new Error('Place each component once and give the page header its own first row.');
    }
  }
  return spec;
}

export function generationPrompt(spec) {
  const registry = Object.entries(prototypeRegistry).map(([type, entry]) =>
    type + ' (' + entry.label + '): ' + entry.use + ' Props: ' + Object.entries(entry.props)
      .map(([key, [, description, optional]]) => key + ': ' + description + (optional ? ' (optional)' : '')).join(', '));
  return [
    'Create or revise an interactive Youlify Build prototype for a revenue cycle workflow.',
    'Return one JSON object only, using version 1 and the structure in the current prototype below.',
    'Use at most 16 components. Keep the heading first and use at most one claims queue. Use unique lowercase hyphenated IDs.',
    'Optional layout: an array of rows, each with one or two component IDs. Place every component once and put the heading alone in the first row.',
    'For edits, preserve unrelated components and keep IDs stable. Use only synthetic claim fixtures. Use sentence case and label actions with a verb and object.',
    'Available templates: ' + templates.map(({ id }) => id).join(', ') + '.',
    'Available column IDs: ' + Object.keys(claimColumns).join(', ') + '.',
    'Sample claim IDs: ' + claimFixtures.map(({ id }) => id).join(', ') + '.',
    'Component types and properties:', ...registry,
    'Pattern guidance:', ...patterns.map(({ name, use }) => name + ': ' + use),
    'Current prototype:', JSON.stringify(spec, null, 2),
    'Product brief or requested change:',
  ].join('\n');
}
