import { referenceTemplates } from '../data/templates.js';
import { editPopupCopy, parseLocalEdit, UnsupportedPrototypeEdit } from './edits.js';
import { formatDescription } from './copy-review.js';
import { makePatternSpec } from './patterns.js';
import { makeSpec, prototypeRegistry, validatePlaygroundSpec, withComponentUsage } from './spec.js';
import { atomKinds, atomsFromBrief } from './atom-composition.js';
import { catalogComponent, matchCatalog, requestedPageSize } from './catalog.js';
import { namedRecipe } from './design-index.js';
import { popupFromBrief } from './popup-brief.js';
import { editsNavigation, isNavigationRequest, navigationFromBrief } from './navigation-brief.js';
import { screenParts, screenTitle } from './screen-brief.js';

const workflows = [
  [/\bquick info\b/i, 'quick-info'],
  [/\bpayment summary\b/i, 'payment-summary'],
  [/\b(?:build|create|show|prototype)\s+(?:a\s+|the\s+)?charges\b|\bcharge (?:entry|correction)\b/i, 'charges'],
  [/eligibility checklist|prerequisite checklist|checklist|资格清单|检查清单/i, 'eligibility-checklist'],
  [/multi[ -]?step|wizard|分步|多步骤/i, 'appeal-wizard'],
  [/bulk (?:appeal|draft)|批量申诉/i, 'appeal-confirmation'],
  [/bulk assign|批量分配/i, 'bulk-assignment'],
  [/exception review|missing information|异常审核|缺少信息/i, 'exception-review'],
  [/review form|assignment form|appeal form|审核表单|申诉表单/i, 'review-form'],
  [/chart.to.table|drill.?down|pick a payer|select a payer|下钻|联动/i, 'payer-drilldown'],
  [/filter side panel|filter drawer|筛选侧栏|筛选.{0,5}侧边栏/i, 'filter-panel'],
  [/empty results|empty state|无结果|空状态/i, 'empty-results'],
  [/remittance detail|payment detail|付款详情|汇款详情/i, 'remittance-detail'],
  [/claim detail|理赔详情/i, 'claim-details'],
  [/period comparison|compare periods|期间比较/i, 'period-comparison'],
  [/follow.up|copilot|question about|追问|对话/i, 'denial-follow-up'],
  [/dashboard|analytics|trend|chart|kpi|仪表板|看板|趋势|图表/i, 'analytics-dashboard'],
  [/work queue|claim queue|claims table|claims list|claim table|table of claims|工作队列|理赔表格|理赔列表/i, 'work-queue'],
];

const underpayments = /underpaid|underpayments?|shortfalls?|reimburse|少付|支付差额/i;
const rejected = /clearinghouse|reject(?:ion|ed|s)?|清算所|退单/i;
const denials = /denials?|拒付/i;
const readEdit = /^(?:(?:rename|change|set|switch|replace|move|enable|disable|add|include|remove)\b|use (?:a )?(?:bar|line|compact)\b|把|(?:表格|table)\s*(?:增加|添加|加))/i;
const externalComponents = /\b(?:shadcn|bootstrap|material ui|tailwind|antd|ant design|google maps|custom css|custom html)\b|第三方组件/i;
const customComposition = /\bcustom (?:[a-z-]+ ){0,3}(?:widgets?|components?|layouts?|sections?|screens?)\b|自定义组件/i;

function checkBrief(text, usage) {
  if (!text) throw new Error('Describe the screen and what people should be able to do with it.');
  if (text.length > 600) throw new Error('Keep the brief to 600 characters or fewer.');
  if (externalComponents.test(text)) throw new Error('Choose building blocks from the Youlify Components catalog.');
  if (usage === 'catalog' && customComposition.test(text)) {
    throw new Error('Choose components from the Youlify Components catalog or switch Component Usage to the flexible option to compose a section from atoms.');
  }
}

function appendAtomSection(spec, atoms) {
  const idBase = 'atom-section';
  let id = idBase;
  let index = 1;
  while (spec.nodes.some((node) => node.id === id)) id = idBase + '-' + ++index;
  return {
    ...spec,
    nodes: [...spec.nodes, { id, type: 'atom-section', props: { title: 'Review controls', atoms } }],
    ...(spec.layout && { layout: [...spec.layout, [id]] }),
  };
}

function makeAtomComposition(text, atoms) {
  const requested = text.match(/^(?:build|create|make|design)\s+(?:an?\s+)?(.+?)(?=\s+(?:with|using|so|for)\s|[.!\n]|$)/i)?.[1]?.trim();
  const title = requested && requested.length <= 180 ? requested[0].toUpperCase() + requested.slice(1) : 'Prototype';
  const heading = screenCopy(text, { title, description: 'Use the controls below to try this workflow.' });
  return appendAtomSection({
    ...makeSpec(), template: 'atom-composition',
    nodes: [{ id: 'page-heading', type: 'heading', props: heading }],
  }, atoms);
}

function makeComposedScreen(text, { atoms = [], columns, metrics } = {}, popup) {
  const title = popup?.title || screenTitle(text);
  const heading = popup
    ? { title, ...(popup.description && { description: popup.description }) }
    : screenCopy(text, { title, description: '' });
  const controls = popup ? [
    ...(popup.fields || []).map(({ label, kind }) => ({ label, kind })),
    ...(popup.variant === 'loading' ? [] : [
      popup.cancelLabel ?? (popup.suppliedActionsOnly ? null : 'Cancel'),
      popup.confirmLabel ?? (popup.suppliedActionsOnly ? null : popup.variant === 'input' ? 'Submit' : 'Confirm'),
    ].filter(Boolean).map((label) => ({ kind: 'button', label }))),
  ] : atoms;
  return {
    ...makeSpec(), template: 'screen-composition',
    nodes: [
      { id: 'page-heading', type: 'heading', props: heading },
      ...((controls.length || columns || metrics) ? [{ id: 'screen-content', type: 'screen-section', props: {
        title: metrics ? 'Summary' : columns && !controls.length ? 'Records' : 'Details', atoms: controls,
        ...(columns && { columns }),
        ...(metrics && { metrics }),
      } }] : []),
    ],
  };
}

function screenCopy(brief, fallback) {
  const title = brief.match(/(?:^|\n)\s*(?:title|标题)\s*[:：]\s*([^\n]+)/i)?.[1]
    || brief.match(/\b(?:called|titled|named)\s+["“]([^"”]+)["”]/i)?.[1];
  const audience = brief.match(/\bfor ([^.!?\n]+?) to ([^.!?\n]+)/i);
  const goal = (brief.match(/(?:^|\n)\s*(?:purpose|用途)\s*[:：]\s*([^\n]+)/i)?.[1]
    || brief.match(/\bso (?:that )?([^.!?\n]+)/i)?.[1]
    || (audience && 'Help ' + audience[1] + ' ' + audience[2]))?.trim();
  if (goal) {
    return { title: title?.trim() || fallback.title, description: formatDescription(goal) };
  }
  const description = fallback.description ?? brief;
  return { title: title?.trim() || fallback.title, ...(description && { description }) };
}

export function createPrototype(brief, usage = 'catalog') {
  return createFromCatalog(brief, usage, matchCatalog(brief));
}

export function makePopupSpec(popup, usage) {
  if (usage === 'foundations') return makeComposedScreen('', {}, popup);
  return {
    ...makeSpec(), template: 'popup-window',
    nodes: [
      { id: 'page-heading', type: 'heading', props: { title: 'Popup Preview' } },
      { id: 'popup', type: 'popup', props: popup },
    ],
  };
}

function addCatalogComponents(spec, matches, brief) {
  const covered = new Set();
  const queue = spec.nodes.find(({ type }) => type === 'queue');
  const hasPagination = matches.some(({ entry }) => entry.page === 'Pagination');
  for (const { type, props } of spec.nodes) {
    for (const name of prototypeRegistry[type].components || []) covered.add(name);
    if (type === 'catalog-component') {
      const entry = catalogComponent(props.page, props.mode);
      if (entry) covered.add(entry.page + ':' + (props.mode || ''));
    }
    if (type === 'atom-section' || type === 'screen-section') {
      for (const { kind } of props.atoms) covered.add(atomKinds[kind].component);
      if (props.columns) covered.add('Primary Table');
      if (props.metrics) covered.add('Metric Card');
    }
  }
  if (queue) {
    covered.add('Primary Table');
    covered.add('Filter Bar & Dropdown Menu');
    if (hasPagination) covered.add('Pagination');
  }
  const extras = matches.filter(({ entry }) => !covered.has(entry.page + ':' + (entry.mode?.id || ''))
    && !covered.has(entry.name) && !covered.has(entry.page));
  const ids = new Set(spec.nodes.map(({ id }) => id));
  if (extras.length + ids.size > 16) throw new Error('Keep the prototype to 16 components or fewer.');
  const additions = extras.map(({ entry }) => {
    const { page, mode } = entry;
    const base = 'catalog-' + (mode?.id || page.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    let id = base;
    let suffix = 1;
    while (ids.has(id)) id = base + '-' + ++suffix;
    ids.add(id);
    const pageSize = page === 'Pagination' && requestedPageSize(brief);
    const message = page === 'Warning Banner' && brief.match(/["“]([^"”]+)["”]/)?.[1];
    return { id, type: 'catalog-component', props: {
      page, ...(mode && { mode: mode.id }), ...(pageSize && { pageSize }), ...(message && { message }),
    } };
  });
  const nodes = spec.nodes.map((node) => node === queue && hasPagination
    ? { ...node, props: { ...node.props, pageSize: requestedPageSize(brief) ?? node.props.pageSize ?? 10 } } : node);
  if (!additions.length) return { ...spec, nodes };
  return {
    ...spec,
    template: ['atom-composition', 'screen-composition', 'popup-window', 'navigation-preview'].includes(spec.template)
      ? 'catalog-composition' : spec.template,
    nodes: [...nodes, ...additions],
    ...(spec.layout && { layout: [...spec.layout, ...additions.map(({ id }) => [id])] }),
  };
}

function createFromCatalog(brief, usage, matches) {
  const text = brief.trim();
  checkBrief(text, usage);
  const popup = popupFromBrief(text);
  if (popup) {
    const instruction = text.split(/\n|\bwith (?:the )?(?:text|copy|CTA)\b/i)[0];
    const namedInInstruction = new Set(matchCatalog(instruction)
      .filter(({ source }) => source === 'name').map(({ entry }) => entry));
    matches = matches.filter(({ entry }) => namedInInstruction.has(entry));
  }
  const finish = (spec) => validatePlaygroundSpec(withComponentUsage(
    usage === 'foundations' ? spec : addCatalogComponents(spec, matches, text), usage));
  const recipe = usage !== 'foundations' && namedRecipe(text);
  if (recipe) {
    const spec = recipe.type === 'template' ? makeSpec(recipe.id) : makePatternSpec(recipe.id);
    spec.nodes[0].props = screenCopy(text, spec.nodes[0].props);
    return validatePlaygroundSpec(withComponentUsage(spec, usage));
  }
  if (usage !== 'foundations' && isNavigationRequest(text)
    && (editsNavigation(text) || matches.every(({ entry }) => entry.page === 'Primary Navigation'))) return finish({
    ...makeSpec(), template: 'navigation-preview',
    nodes: [
      { id: 'page-heading', type: 'heading', props: { title: 'Primary Navigation' } },
      { id: 'navigation', type: 'navigation', props: { groups: navigationFromBrief(text) } },
    ],
  });
  if (popup) return finish(makePopupSpec(popup, usage));
  const parts = screenParts(text);
  if (usage === 'foundations' && (parts.atoms.length || parts.columns || parts.metrics)) {
    return finish(makeComposedScreen(text, parts));
  }
  if (usage === 'foundations') {
    throw new Error('Describe the fields, actions, checklist items, or table columns for the Foundations-only screen.');
  }
  const atoms = atomsFromBrief(text);
  if (usage === 'atoms' && atoms.length) return finish(makeAtomComposition(text, atoms));
  const normalized = text.toLowerCase();
  const reference = referenceTemplates.find(({ name }) => normalized.includes(name.toLowerCase()));
  if (reference) {
    const spec = makeSpec(reference.id);
    spec.nodes[0].props = screenCopy(text, spec.nodes[0].props);
    return finish(spec);
  }
  const catalogScreen = () => finish({
    ...makeSpec(), template: 'catalog-composition',
    nodes: [{ id: 'page-heading', type: 'heading', props: screenCopy(text, { title: screenTitle(text), description: '' }) }],
  });
  const workflow = workflows.find(([pattern]) => pattern.test(text))?.[1]
    || (matches.some(({ entry }) => entry.page === 'Primary Table' && /\bclaims?\b/i.test(text)) ? 'work-queue' : undefined);
  const template = underpayments.test(text) ? 'underpayments' : rejected.test(text) ? 'clearinghouse' : denials.test(text) ? 'denial-insights' : null;
  if (!template && workflow === 'analytics-dashboard' && !/\bdashboard\b/i.test(text)
    && matches.some(({ entry }) => entry.record.group === 'Graphs')) return catalogScreen();
  if (parts.columns || parts.metrics || parts.atoms.length && (!workflow && !template || /\b(?:form|checklist)\b/i.test(text))) {
    return finish(makeComposedScreen(text, parts));
  }
  if (!workflow && !template) {
    if (matches.length) return catalogScreen();
    const examples = usage === 'atoms'
      ? 'Name the atoms you need, such as a checkbox, text area, or button.'
      : 'Describe a workflow or include the fields, actions, or table columns the screen needs.';
    throw new Error('This brief doesn’t match a supported screen yet. ' + examples);
  }

  const usesClaimsSeed = template && (!workflow || workflow === 'work-queue' || (template === 'underpayments' && workflow === 'analytics-dashboard'));
  const spec = usesClaimsSeed ? makeSpec(template) : makePatternSpec(workflow);
  const heading = spec.nodes[0];
  heading.props = screenCopy(text, heading.props);

  const queue = spec.nodes.find(({ type }) => type === 'queue');
  if (queue) {
    if (/\bcpt\b/i.test(text) && !queue.props.columns.includes('cpt')) queue.props.columns.splice(1, 0, 'cpt');
    if (/side panel|filter drawer|筛选.{0,5}侧边栏/i.test(text)) queue.props.filters = 'panel';
  }
  const chart = spec.nodes.find(({ type }) => type === 'chart');
  if (chart && /line chart|折线图/i.test(text)) chart.props.style = 'line';
  return finish(spec);
}

export function applyPlaygroundBrief(brief, current, usage = current?.componentUsage ?? 'catalog') {
  const text = brief.trim();
  const popupEdit = editPopupCopy(text, current);
  if (popupEdit) {
    checkBrief(text, usage);
    return { spec: validatePlaygroundSpec(withComponentUsage(popupEdit, usage)), newScreen: false };
  }
  const matches = matchCatalog(text);
  const navigation = current?.nodes.find(({ type }) => type === 'navigation');
  if (navigation && !isNavigationRequest(text) && editsNavigation(text)) {
    checkBrief(text, usage);
    const groups = navigationFromBrief(text, navigation.props.groups);
    const spec = { ...current, nodes: current.nodes.map((node) => node === navigation
      ? { ...node, props: { ...node.props, groups } } : node) };
    return { spec: validatePlaygroundSpec(withComponentUsage(spec, usage)), newScreen: false };
  }
  if (!current || !readEdit.test(text)) return { spec: createFromCatalog(text, usage, matches), newScreen: true };
  checkBrief(text, usage);
  const finish = (spec) => ({ spec: validatePlaygroundSpec(withComponentUsage(spec, usage)), newScreen: false });
  try {
    return finish(parseLocalEdit(text, current));
  } catch (error) {
    if (!(error instanceof UnsupportedPrototypeEdit)) throw error;
    const section = current.nodes.find(({ type }) => type === 'screen-section' || type === 'atom-section');
    const add = /^(?:add|include)\b/i.test(text);
    const remove = /^(?:remove|delete)\s+(?:the\s+)?(.+?)(?:\s+(?:field|button|column|checkbox))?[.!]?$/i.exec(text)?.[1]
      ?.replace(/^["“]|["”]$/g, '');
    if (section && (add || remove)) {
      const { atoms, columns, metrics } = add ? screenParts(text) : {};
      const equals = (label) => label.toLowerCase() === remove?.toLowerCase();
      const oldColumns = section.props.columns || [];
      const oldMetrics = section.props.metrics || [];
      const keptColumns = oldColumns.filter((label) => !equals(label));
      const keptMetrics = oldMetrics.filter((label) => !equals(label));
      if (remove && !section.props.atoms.some(({ label }) => equals(label))
          && keptColumns.length === oldColumns.length && keptMetrics.length === oldMetrics.length) {
        throw new Error('Name the field, action, or column to remove from the latest prototype.');
      }
      const screenSection = section.type === 'screen-section';
      if (atoms?.length || (screenSection && (columns || metrics)) || remove) {
        const controls = section.props.atoms.filter(({ label }) => !equals(label));
        const unique = new Map([...controls, ...(atoms || [])].map((atom) => [atom.kind + ':' + atom.label, atom]));
        const updated = [...unique.values()];
        if (updated.length > 8) throw new Error('Use up to eight controls per section.');
        const next = structuredClone(current);
        const props = next.nodes.find(({ id }) => id === section.id).props;
        props.atoms = updated;
        if (screenSection) {
          const updatedColumns = [...new Set([...keptColumns, ...(columns || [])])];
          const updatedMetrics = [...new Set([...keptMetrics, ...(metrics || [])])];
          if (updatedColumns.length) props.columns = updatedColumns;
          else delete props.columns;
          if (updatedMetrics.length) props.metrics = updatedMetrics;
          else delete props.metrics;
          if (!updated.length && !props.columns && !props.metrics) {
            next.nodes = next.nodes.filter(({ id }) => id !== section.id);
            if (next.layout) next.layout = next.layout.map((row) => row.filter((id) => id !== section.id)).filter((row) => row.length);
          }
        } else if (!updated.length) throw new Error('Keep at least one control in the section.');
        return finish(next);
      }
    }
    if (usage === 'atoms' && /^(?:add\b|添加|增加)/i.test(text)) {
      const atoms = atomsFromBrief(text);
      if (atoms.length) return finish(appendAtomSection(current, atoms));
    }
    if (usage !== 'foundations' && /^(?:add|include|insert)\b/i.test(text) && matches.length) {
      const next = addCatalogComponents(current, matches, text);
      if (next.nodes.some((node, index) => node !== current.nodes[index])) return finish(next);
    }
    throw new Error('That edit is unavailable. ' + error.message);
  }
}
