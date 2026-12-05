import { referenceNodeType, referenceTemplates, templates } from '../data/templates.js';
import { denialClaim, denialClaims } from './denial-data.js';
import { inventory } from '../data/inventory.js';
import { claimColumns, claimFixtures, claimSets } from './fixtures.js';
import { atomKinds } from './atom-composition.js';
import { reviewPrototypeCopy } from './copy-review.js';
import { productGlyphs } from '../data/product-icons.js';
import { catalogComponent } from './catalog.js';

export const componentUsageOptions = [
  { value: 'catalog', label: 'Only use existing Youlify Design System Components' },
  { value: 'atoms', label: 'Have flexibility go beyond existing components, but strictly uses Youlify Design System Atoms' },
  { value: 'foundations', label: 'Only use Youlify Foundations' },
];

export const prototypePlatformOptions = [
  { value: 'rcm', label: 'RCM' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'patient', label: 'Patient Platform' },
];

export function withComponentUsage(spec, usage) {
  const next = { ...spec };
  if (usage === 'catalog') delete next.componentUsage;
  else next.componentUsage = usage;
  return next;
}

const text = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 180;
const longText = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 600;
const oneOf = (...values) => (value) => values.includes(value);
const columns = (value) => Array.isArray(value) && value.length >= 2 && value.length <= 10 &&
  new Set(value).size === value.length && value.every((column) => typeof column === 'string' && Object.hasOwn(claimColumns, column));

const claim = (value) => claimFixtures.some(({ id }) => value === id);
const selection = (value) => Array.isArray(value) && value.length <= 6 && new Set(value).size === value.length && value.every(claim);
const catalogAtoms = new Set(inventory.filter(({ group }) => group === 'Atoms').map(({ name }) => name));
const validAtoms = (value) => Array.isArray(value) && value.length > 0 && value.length <= 8
  && value.every((atom) => object(atom) && Object.keys(atom).length === 2 && text(atom.label)
    && typeof atom.kind === 'string' && Object.hasOwn(atomKinds, atom.kind) && catalogAtoms.has(atomKinds[atom.kind].component))
  && new Set(value.map(({ kind, label }) => kind + ':' + label)).size === value.length;

const reportViews = referenceTemplates.filter((template) => referenceNodeType(template) === 'analytics-report').map(({ view }) => view);
const denialViews = referenceTemplates.filter((template) => referenceNodeType(template) === 'denial-resolution').map(({ view }) => view);

export const prototypeRegistry = {
  'payment-summary': {
    label: 'Payment Summary',
    components: ['Primary Table', 'Underline Tab', 'Checkbox', 'Form Display Text'],
    use: 'Review payments, write-offs, and patient responsibility for a claim.',
    props: {},
  },
  charges: {
    label: 'Charges',
    components: ['Primary Table', 'Form Input Element', 'Button', 'Form Display Text'],
    use: 'Review or correct charge lines before saving a claim.',
    props: {},
  },
  'quick-info': {
    label: 'Quick Info',
    components: ['Underline Tab', 'Card', 'Divider', 'Form Display Text', 'Button', 'Message Box', 'File Upload', 'File Dropzone', 'Popup Window'],
    use: 'Review service details and claim activity, manage documents, and add notes.',
    props: {
      emptyNotes: [(value) => typeof value === 'boolean', 'Start with an empty Notes tab', true],
      initialTab: [oneOf('Service', 'Claim', 'Notes'), 'Open the selected Quick Info tab', true],
    },
  },
  'catalog-component': {
    label: 'Catalog component',
    use: 'Render a component or variant from the Youlify catalog.',
    props: {
      page: [text, 'Catalog page name'],
      mode: [text, 'Catalog variant ID', true],
      pageSize: [(value) => Number.isInteger(value) && value >= 1 && value <= 999, 'Records per page', true],
      message: [longText, 'Message copy', true],
    },
  },
  navigation: {
    label: 'Primary Navigation',
    components: ['Primary Navigation'],
    use: 'Group destinations in the primary navigation rail.',
    props: {
      groups: [(value) => Array.isArray(value) && value.length > 0 && value.every((group) =>
        object(group) && Object.keys(group).length === 2 && text(group.title) && Array.isArray(group.items)
        && group.items.length > 0 && group.items.every((item) => object(item) && text(item.label)
          && (Object.hasOwn(item, 'glyph')
            ? Object.keys(item).length === 2 && typeof item.glyph === 'string' && Object.hasOwn(productGlyphs, item.glyph)
            : Object.keys(item).length === 1))), 'Navigation sections with item labels and optional Icon foundation glyphs'],
    },
  },
  'screen-section': {
    label: 'Prototype section',
    use: 'Arrange fields, actions, and tabular data around the task in the brief.',
    props: {
      title: [text, 'Section title'],
      atoms: [(value) => Array.isArray(value) && (value.length === 0 || validAtoms(value)), 'Up to eight supported controls'],
      columns: [(value) => Array.isArray(value) && value.length > 0 && value.length <= 10
        && value.every(text) && new Set(value).size === value.length, 'Up to ten unique table columns', true],
      metrics: [(value) => Array.isArray(value) && value.length > 0 && value.length <= 8
        && value.every(text) && new Set(value).size === value.length, 'Up to eight unique metric labels', true],
    },
  },
  'atom-section': {
    label: 'Youlify atom composition',
    use: 'Compose a new section from Youlify Design System atoms.',
    props: { title: [text, 'Section title'], atoms: [validAtoms, 'Choose up to eight unique Youlify atoms with labels'] },
  },
  heading: {
    label: 'Page header',
    components: ['Page Header'],
    use: 'Name the page and its primary task. Use once, at the top.',
    props: { title: [text, 'Page title'], description: [longText, 'Optional supporting text', true] },
  },
  popup: {
    label: 'Popup window',
    components: ['Popup Window'],
    use: 'Show loading progress, confirm a decision, or collect input in a focused dialog.',
    props: {
      variant: [oneOf('loading', 'warning', 'input'), 'Loading, warning, or input'],
      title: [text, 'Popup title'],
      description: [longText, 'Supporting text', true],
      fields: [(value) => Array.isArray(value) && value.length > 0 && value.length <= 8 && value.every((entry) =>
        object(entry) && Object.keys(entry).length === 2 && text(entry.label) && ['text', 'number', 'date'].includes(entry.kind)),
      'One to eight labeled text, number, or date fields', true],
      confirmLabel: [text, 'Confirm button label', true],
      cancelLabel: [text, 'Cancel button label', true],
      suppliedActionsOnly: [(value) => typeof value === 'boolean', 'Show only supplied action buttons', true],
    },
  },
  metrics: {
    label: 'Summary metrics',
    components: ['Card'],
    use: 'Show important changes before users scan the underlying records.',
    props: { mode: [oneOf('shortfall', 'denials'), 'shortfall or denials'] },
  },
  chart: {
    label: 'Analytics chart',
    components: ['Line Graph'],
    use: 'Compare payers or show a trend. A selected value identifies the next detail or follow-up.',
    props: {
      title: [text, 'Chart title'],
      mode: [oneOf('payer', 'denials'), 'payer or denials'],
      style: [oneOf('bar', 'line'), 'bar or line'],
    },
  },
  queue: {
    label: 'Claims queue',
    components: ['Primary Table', 'Table Header Cell', 'Table Content Cell', 'Secondary Table', 'Form Input', 'Dropdown Menu', 'Checkbox', 'Status', 'Button', 'Popup Window'],
    use: 'Compare and act on repeated claim records. Use the detail panel for record context and confirm bulk changes.',
    props: {
      title: [text, 'Table title'],
      source: [oneOf('clearinghouse', 'underpayments'), 'clearinghouse or underpayments'],
      columns: [columns, '2 to 10 distinct column IDs from the provided list'],
      action: [oneOf('assign', 'appeal'), 'assign or appeal'],
      filters: [oneOf('toolbar', 'panel'), 'toolbar or panel'],
      pageSize: [(value) => Number.isInteger(value) && value >= 1 && value <= 999, 'Claims per page', true],
      initialQuery: [text, 'Initial sample search', true],
      initialSelection: [selection, 'Up to six distinct sample claim IDs', true],
    },
  },
  note: {
    label: 'Inline notice',
    components: ['Toast'],
    use: 'Explain an exception or an important constraint near the work it affects.',
    props: {
      title: [text, 'Notice title'],
      body: [longText, 'Specific guidance'],
      tone: [oneOf('info', 'warning', 'success', 'error'), 'Use success for Success or error for Failed. Inline notices support info and warning.'],
    },
  },
  chat: {
    label: 'Conversational example',
    components: ['Conversation Text Blurb', 'Card', 'Form Input', 'Button'],
    use: 'Explore a selected denial period with a simulated follow-up.',
    props: { title: [text, 'Panel title'], placeholder: [text, 'Input hint'] },
  },
  record: {
    label: 'Record detail',
    components: ['Card', 'Form Display Text', 'Status'],
    use: 'Present the facts of one claim in a focused reading view.',
    props: { title: [text, 'Section title'], claim: [claim, 'A sample claim ID'] },
  },
  form: {
    label: 'Claim review form',
    components: ['Card', 'Form List', 'Form Input', 'Dropdown Menu', 'Button'],
    use: 'Collect a review assignment or a short appeal reason with validation.',
    props: { title: [text, 'Form title'], claim: [claim, 'A sample claim ID'], mode: [oneOf('review', 'appeal'), 'review or appeal'] },
  },
  wizard: {
    label: 'Appeal draft steps',
    components: ['Card', 'Steps', 'Form List', 'Form Display Text', 'Form Input', 'Toast', 'Button'],
    use: 'Separate claim context, reason entry, and confirmation for a longer appeal flow.',
    props: { title: [text, 'Flow title'], claim: [claim, 'A sample claim ID'] },
  },
  'analytics-report': {
    label: 'Revenue cycle report',
    components: ['Primary Navigation', 'Page Header', 'Card', 'Analytics Chart', 'Heatmap', 'Ranked Breakdown',
      'Button', 'Dropdown Menu', 'Form Input', 'Date Picker', 'Popup Window'],
    use: 'Review sample payment or denial metrics with filters and charts.',
    props: { view: [oneOf(...reportViews), 'Choose a supported payment or denial report view'] },
  },
  'denial-queue': {
    label: 'Denial management queue',
    components: ['Primary Navigation', 'Page Header', 'Primary Table', 'Table Header Cell', 'Table Content Cell', 'Form Input', 'Dropdown Menu',
      'Checkbox', 'Status', 'Button', 'Pagination', 'Popup Window'],
    use: 'Filter and assign denied claims and open the corresponding resolution workflow.',
    props: {},
  },
  'denial-resolution': {
    label: 'Denial resolution workspace',
    components: ['Primary Navigation', 'Page Header', 'Breadcrumbs', 'Card', 'File Dropzone',
      'Response', 'Primary Table', 'Form Display Text', 'Button Tab', 'Underline Tab', 'Button', 'Form Input', 'Dropdown Menu', 'Checkbox', 'Toggle', 'Status', 'Category Tag',
      'Chip', 'Toast', 'Popup Window'],
    use: 'Review or update one denied encounter using a corrected claim, a medical-records appeal, or a pending documentation workflow.',
    props: {
      view: [oneOf(...denialViews), 'Choose a supported denial resolution view'],
      claim: [(value) => denialClaims.some(({ id }) => id === value), 'Choose a sample denial encounter', true],
    },
  },
  checklist: {
    label: 'Review checklist',
    components: ['Card', 'Checkbox'],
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

export function makeSpec(templateId = 'underpayments', { claim, platform } = {}) {
  const template = templates.find(({ id }) => id === templateId) || templates[1];
  const spec = { version: 1, template: template.id, appearance: { ...defaultAppearance }, ...(platform && { platform }) };
  if (!template.view) return { ...spec, nodes: structuredClone(initialNodes[template.id]) };
  const type = referenceNodeType(template);
  const encounter = type === 'denial-resolution' ? denialClaim(claim, template.id) : null;
  return { ...spec, nodes: [
    { id: 'page-heading', type: 'heading', props: {
      title: encounter ? 'Encounter #' + encounter.id : template.name, description: template.description,
    } },
    { id: 'workspace-content', type, props: type === 'denial-queue' ? {} : {
      view: template.view, ...(encounter ? { claim: encounter.id } : {}),
    } },
  ] };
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
  checkKeys(spec, ['template', 'title', 'primaryColor', 'radius', 'compact', 'componentUsage'], 'Template');
  if (!templates.some(({ id }) => id === spec.template)) throw new Error('Choose a supported template.');
  const migrated = makeSpec(spec.template);
  if (spec.title !== undefined) migrated.nodes[0].props.title = spec.title;
  if (Object.hasOwn(spec, 'componentUsage')) migrated.componentUsage = spec.componentUsage;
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
  checkKeys(spec, ['version', 'template', 'appearance', 'nodes', 'layout', 'componentUsage', 'platform'], 'Prototype');
  if (spec.version !== 1) throw new Error('Use prototype version 1.');
  if (!['atom-composition', 'screen-composition', 'popup-window', 'navigation-preview', 'catalog-composition'].includes(spec.template)
    && !templates.some(({ id }) => id === spec.template)) {
    throw new Error('Choose a supported template.');
  }
  const usage = Object.hasOwn(spec, 'componentUsage') ? spec.componentUsage : 'catalog';
  if (!componentUsageOptions.some(({ value }) => value === usage)) throw new Error('Choose a supported component usage setting.');
  if (Object.hasOwn(spec, 'platform') && !prototypePlatformOptions.some(({ value }) => value === spec.platform)) {
    throw new Error('Choose RCM, Onboarding, or Patient Platform.');
  }
  if (spec.template === 'atom-composition' && usage !== 'atoms') {
    throw new Error('Choose the flexible Component Usage option to use this atom composition.');
  }
  if (usage === 'foundations' && spec.template !== 'screen-composition') {
    throw new Error('A Foundations-only prototype uses a composed screen.');
  }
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
    if (node.type === 'atom-section' && usage !== 'atoms') {
      throw new Error('Choose the flexible Component Usage option to use sections built from atoms.');
    }
    if (spec.template === 'atom-composition' && !['heading', 'atom-section'].includes(node.type)) {
      throw new Error('An atom composition uses a heading and sections built from Youlify atoms.');
    }
    if (spec.template === 'screen-composition' && !['heading', 'screen-section'].includes(node.type)) {
      throw new Error('Compose this screen from a heading and prototype sections.');
    }
    const { props } = prototypeRegistry[node.type];
    checkKeys(node.props, Object.keys(props), node.id);
    for (const [name, [valid, description, optional]] of Object.entries(props)) {
      if (optional && !Object.hasOwn(node.props, name)) continue;
      if (!valid(node.props[name])) throw new Error(node.id + ' → ' + name + ': ' + description + '.');
    }
    if (node.type === 'catalog-component') {
      const { page, mode, pageSize, message } = node.props;
      if (!catalogComponent(page, mode)) throw new Error('Choose a component and variant from the Youlify catalog.');
      if (pageSize !== undefined && page !== 'Pagination') throw new Error('Page size belongs to Pagination.');
      if (message !== undefined && page !== 'Warning Banner') throw new Error('Message copy belongs to Warning Banner.');
    }
    if (node.type === 'popup') {
      const { variant, fields, confirmLabel, cancelLabel } = node.props;
      if ((variant === 'input') !== Boolean(fields)) throw new Error('Use fields only on an input popup, and include at least one.');
      if (variant === 'loading' && (confirmLabel || cancelLabel)) throw new Error('Loading popups cannot have action buttons.');
    }
    if (node.type === 'denial-resolution' && node.props.claim) {
      const template = referenceTemplates.find(({ view }) => view === node.props.view);
      if (denialClaim(node.props.claim, template.id)?.id !== node.props.claim) {
        throw new Error('Choose a sample encounter that belongs to this resolution.');
      }
    }
    if (node.type === 'queue' && node.props.initialSelection?.some((claimId) => !claimSets[node.props.source].includes(claimId))) {
      throw new Error('Initial selections must belong to the queue’s sample source.');
    }
  }
  if (spec.nodes[0].type !== 'heading' || spec.nodes.filter(({ type }) => type === 'heading').length !== 1) {
    throw new Error('Use one page header as the first component.');
  }
  if (spec.nodes.filter(({ type }) => type === 'queue').length > 1) throw new Error('Use up to one claims queue.');
  if (spec.template === 'popup-window' && (spec.nodes.length !== 2 || spec.nodes[1].type !== 'popup')) {
    throw new Error('Use one popup after the page header.');
  }
  if (spec.template === 'navigation-preview' && (spec.nodes.length !== 2 || spec.nodes[1].type !== 'navigation')) {
    throw new Error('Use one navigation rail after the page header.');
  }
  if (spec.nodes.filter(({ type }) => type === 'denial-resolution').length > 1) {
    throw new Error('Use one denial resolution workspace per prototype.');
  }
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

const catalogComponents = new Set(inventory.filter(({ group }) => group !== 'Foundations').map(({ name }) => name));

export function validatePlaygroundSpec(raw) {
  const spec = validateSpec(raw);
  for (const { type } of spec.nodes) {
    if (['atom-section', 'screen-section', 'catalog-component'].includes(type) || spec.componentUsage === 'foundations') continue;
    const { components, label } = prototypeRegistry[type];
    if (!components?.length || components.some((component) => !catalogComponents.has(component))) {
      throw new Error(label + ' is unavailable in the Youlify Components catalog.');
    }
  }
  if (spec.appearance.primary.toUpperCase() !== defaultAppearance.primary || spec.appearance.radius !== defaultAppearance.radius || spec.appearance.compact) {
    throw new Error('Playground prototypes use the standard Youlify colors, corners, and spacing.');
  }
  const [finding] = reviewPrototypeCopy(spec);
  if (finding) throw new Error(finding.field + ' needs revision under Youlify Writing Style. ' + finding.guidance);
  return spec;
}
