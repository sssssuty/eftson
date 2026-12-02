import { referenceTemplates } from '../data/templates.js';
import { parseLocalEdit, UnsupportedPrototypeEdit } from './edits.js';
import { formatDescription } from './copy-review.js';
import { makePatternSpec } from './patterns.js';
import { makeSpec, validatePlaygroundSpec, withComponentUsage } from './spec.js';
import { atomsFromBrief } from './atom-composition.js';
import { popupFromBrief } from './popup-brief.js';

const workflows = [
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
const readEdit = /^(?:(?:rename|change|set|switch|replace|move|enable|disable|add)\b|use (?:a )?(?:bar|line|compact)\b|把|(?:表格|table)\s*(?:增加|添加|加))/i;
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
  return { title: title?.trim() || fallback.title, description: fallback.description || brief };
}

export function createPrototype(brief, usage = 'catalog') {
  const text = brief.trim();
  checkBrief(text, usage);
  const finish = (spec) => validatePlaygroundSpec(withComponentUsage(spec, usage));
  const popup = popupFromBrief(text);
  if (popup) return finish({
    ...makeSpec(), template: 'popup-window',
    nodes: [
      { id: 'page-heading', type: 'heading', props: { title: 'Popup Preview' } },
      { id: 'popup', type: 'popup', props: popup },
    ],
  });
  const atoms = atomsFromBrief(text);
  if (usage === 'atoms' && atoms.length) return finish(makeAtomComposition(text, atoms));
  if (usage === 'atoms' && customComposition.test(text)) {
    throw new Error('Name the Youlify atoms for this section, such as a checkbox, text area, or button.');
  }
  const normalized = text.toLowerCase();
  const reference = referenceTemplates.find(({ name }) => normalized.includes(name.toLowerCase()));
  if (reference) {
    const spec = makeSpec(reference.id);
    spec.nodes[0].props = screenCopy(text, spec.nodes[0].props);
    return finish(spec);
  }
  const workflow = workflows.find(([matches]) => matches.test(text))?.[1];
  const template = underpayments.test(text) ? 'underpayments' : rejected.test(text) ? 'clearinghouse' : denials.test(text) ? 'denial-insights' : null;
  if (!workflow && !template) {
    const examples = usage === 'atoms'
      ? 'Name the atoms you need, such as a checkbox, text area, or button.'
      : 'Describe a popup, claims queue, analytics dashboard, eligibility checklist, or appeal workflow.';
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
  if (!current || !readEdit.test(text)) return { spec: createPrototype(text, usage), newScreen: true };
  checkBrief(text, usage);
  const finish = (spec) => ({ spec: validatePlaygroundSpec(withComponentUsage(spec, usage)), newScreen: false });
  try {
    return finish(parseLocalEdit(text, current));
  } catch (error) {
    if (!(error instanceof UnsupportedPrototypeEdit)) throw error;
    if (usage === 'atoms' && /^(?:add\b|添加|增加)/i.test(text)) {
      const atoms = atomsFromBrief(text);
      if (atoms.length) return finish(appendAtomSection(current, atoms));
    }
    throw new Error('That edit is unavailable. ' + error.message);
  }
}
