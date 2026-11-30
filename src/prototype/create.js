import { referenceTemplates } from '../data/templates.js';
import { parseLocalEdit, UnsupportedPrototypeEdit } from './edits.js';
import { makePatternSpec } from './patterns.js';
import { makeSpec, validatePlaygroundSpec } from './spec.js';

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
const offCatalog = /\b(?:shadcn|bootstrap|material ui|tailwind|antd|ant design|custom widget|google maps|custom css)\b|自定义组件|第三方组件/i;

function screenCopy(brief, fallback) {
  const title = brief.match(/(?:^|\n)\s*(?:title|标题)\s*[:：]\s*([^\n]+)/i)?.[1]
    || brief.match(/\b(?:called|titled|named)\s+["“]([^"”]+)["”]/i)?.[1];
  const audience = brief.match(/\bfor ([^.!?\n]+?) to ([^.!?\n]+)/i);
  const goal = (brief.match(/(?:^|\n)\s*(?:purpose|用途)\s*[:：]\s*([^\n]+)/i)?.[1]
    || brief.match(/\bso (?:that )?([^.!?\n]+)/i)?.[1]
    || (audience && 'Help ' + audience[1] + ' ' + audience[2]))?.trim();
  if (goal) {
    return { title: title?.trim() || fallback.title, description: goal[0].toUpperCase() + goal.slice(1).replace(/[.。]$/, '') + '.' };
  }
  return { title: title?.trim() || fallback.title, description: fallback.description || brief };
}

export function createPrototype(brief) {
  const text = brief.trim();
  if (!text) throw new Error('Describe the screen and what people should be able to do with it.');
  if (text.length > 600) throw new Error('Keep the brief to 600 characters or fewer.');
  if (offCatalog.test(text)) throw new Error('Choose components from the Youlify Components catalog for this prototype.');
  const normalized = text.toLowerCase();
  const reference = referenceTemplates.find(({ name }) => normalized.includes(name.toLowerCase()));
  if (reference) {
    const spec = makeSpec(reference.id);
    spec.nodes[0].props = screenCopy(text, spec.nodes[0].props);
    return validatePlaygroundSpec(spec);
  }
  const workflow = workflows.find(([matches]) => matches.test(text))?.[1];
  const template = underpayments.test(text) ? 'underpayments' : rejected.test(text) ? 'clearinghouse' : denials.test(text) ? 'denial-insights' : null;
  if (!workflow && !template) {
    throw new Error('This brief doesn’t match a supported screen yet. Describe a claims queue, analytics dashboard, eligibility checklist, or appeal workflow.');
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
  return validatePlaygroundSpec(spec);
}

export function applyPlaygroundBrief(brief, current) {
  const text = brief.trim();
  if (!current || !readEdit.test(text)) return { spec: createPrototype(text), newScreen: true };
  if (offCatalog.test(text)) throw new Error('Choose components from the Youlify Components catalog for this prototype.');
  try {
    return { spec: validatePlaygroundSpec(parseLocalEdit(text, current)), newScreen: false };
  } catch (error) {
    if (!(error instanceof UnsupportedPrototypeEdit)) throw error;
    throw new Error('That edit is unavailable. ' + error.message);
  }
}
