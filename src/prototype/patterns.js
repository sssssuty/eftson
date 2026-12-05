import { workflowCopy } from '../data/writing-style.js';
import { askAIConversation, findPattern } from '../data/patterns.js';
import { makeSpec, validateSpec } from './spec.js';

function block(id, type, props) {
  return { id, type, props };
}

export function makePatternSpec(id, { emptyNotes = false } = {}) {
  const pattern = findPattern(id);
  if (!pattern) return null;
  const spec = makeSpec(pattern.template);
  const [heading] = spec.nodes;
  heading.props.title = pattern.name;
  heading.props.description = pattern.use;
  if (['payment-summary', 'charges', 'quick-info'].includes(id)) {
    spec.nodes = [heading, block(id, id, id === 'quick-info' && emptyNotes ? { emptyNotes } : {})];
    return validateSpec(spec);
  }
  const find = (type) => spec.nodes.find((node) => node.type === type);
  const queue = find('queue');
  const chart = find('chart');
  const metrics = find('metrics');
  const chat = find('chat');
  const claimId = spec.template === 'clearinghouse' ? 'CLM-10465' : 'CLM-10482';
  const checklist = block('eligibility-review', 'checklist', {
    title: 'Review appeal eligibility',
    items: ['Verify expected reimbursement', 'Review timely filing', 'Collect remittance evidence'],
  });
  const record = block('claim-record', 'record', { title: 'Payment details', claim: claimId });
  const form = block('claim-review', 'form', { title: 'Review missing information', claim: claimId, mode: 'review' });

  const layouts = {
    'analytics-dashboard': [metrics, chart],
    'payer-drilldown': [chart, queue],
    'period-comparison': [chart],
    'work-queue': [queue],
    'filter-panel': [queue],
    'empty-results': [queue],
    'claim-details': [queue],
    'remittance-detail': [record],
    'bulk-assignment': [queue],
    'appeal-confirmation': [queue],
    'eligibility-checklist': [record, checklist],
    'exception-review': [
      block('verification-needed', 'note', { title: workflowCopy.reviewMissingTitle, body: workflowCopy.reviewMissingNext, tone: 'warning' }),
      queue, form,
    ],
    'review-form': [record, form],
    'appeal-wizard': [block('appeal-review', 'wizard', { title: 'Prepare an appeal draft', claim: claimId })],
    'denial-follow-up': [chart, chat],
    [askAIConversation.id]: [chart, metrics],
  };

  if (id === 'period-comparison') chart.props.style = 'line';
  if (id === 'filter-panel') queue.props.filters = 'panel';
  if (id === 'empty-results') queue.props.initialQuery = 'CLM-00000';
  if (id === 'appeal-confirmation') queue.props.initialSelection = ['CLM-10482', 'CLM-10473'];
  if (id === 'bulk-assignment') queue.props.initialSelection = ['CLM-10465', 'CLM-10421'];
  spec.nodes = [heading, ...layouts[id]];
  if (id === 'analytics-dashboard') spec.layout = [[heading.id], [metrics.id, chart.id]];
  if (['eligibility-checklist', 'review-form'].includes(id)) {
    spec.layout = [[heading.id], layouts[id].map((node) => node.id)];
  }
  return validateSpec(spec);
}
