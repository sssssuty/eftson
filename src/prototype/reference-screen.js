import { navigation } from '../components/ui/navigation.js';
import { pageHeader } from '../components/ui/surfaces.js';
import { referenceTemplates } from '../data/templates.js';
import { el } from '../lib/dom.js';
import { denialClaim } from './denial-data.js';
import { denialQueue } from './denial-queue.js';
import { denialHeader, denialWorkflow } from './denial-workflow.js';
import { reportingScreen } from './reporting.js';

const workspaceGroups = [
  ['Command center', [
    ['denial-management-dashboard', 'Denial Management', 'Denial Management'],
    ['claim-review-dashboard', 'Claim Review', 'Claim review'],
    ['denial-analysis', 'Denial Analysis', 'Denial Reason'],
  ]],
  ['Payment analysis', [
    ['payment-analysis', 'Payment Analysis', 'Claims'],
    ['procedure-price', 'Procedure Price', 'Chart - Up'],
    ['payer-mix', 'Payer Mix', 'Chart - Pie Chart'],
    ['provider-payment', 'Provider Payment', 'People'],
  ]],
  ['Denial workflows', [
    ['denial-management-queue', 'Denial Queue', 'All Claims'],
    ['bundling-corrected-claim', 'Corrected Claim', 'File'],
    ['medical-records-appeal-letter', 'Medical Records Appeal', 'Notes'],
    ['resolution-pending', 'Resolution Pending', 'Denial'],
  ]],
];

export function workspaceNavigation(current, { collapsed = false } = {}) {
  return navigation(workspaceGroups.map(([title, items]) => ({ title,
    items: items.map(([id, label, glyph]) => ({
      href: '#/playground?template=' + id, label, glyph, current: id === current,
    })),
  })), { collapsed, label: 'Product navigation' });
}

function nodeState(node, runtime) {
  const key = node.id + ':' + (node.props.view || '') + ':' + (node.props.claim || '');
  return runtime.referenceScreens[key] ??= {};
}

function claimFor(node) {
  const template = referenceTemplates.find(({ view }) => view === node.props.view);
  return denialClaim(node.props.claim, template.id);
}

export function renderWorkspaceHeading(spec, runtime) {
  const { title, description } = spec.nodes[0].props;
  const review = spec.nodes.find(({ type }) => type === 'denial-resolution');
  if (review) {
    const claim = claimFor(review);
    return denialHeader(title, claim, nodeState(review, runtime));
  }
  const report = spec.nodes.find(({ type }) => type === 'analytics-report');
  const trail = ['payer-mix', 'procedure-price', 'provider-payment'].includes(report?.props.view) ? [
    { label: 'Payment Analysis', href: '#/playground?template=payment-analysis' }, { label: title },
  ] : null;
  return pageHeader(title, description, { trail, variant: trail ? 'detail' : 'landing' });
}

export function renderReferenceNode(node, runtime) {
  const state = nodeState(node, runtime);
  if (node.type === 'analytics-report') return reportingScreen(node.props.view, state);
  if (node.type === 'denial-queue') return denialQueue(state);
  return denialWorkflow(node.props.view, claimFor(node), state);
}

export function referenceWorkspace(spec, layout) {
  const review = spec.nodes.some(({ type }) => type === 'denial-resolution');
  return el('div', { class: 'template-workspace' },
    workspaceNavigation(spec.template, { collapsed: review }),
    el('div', { class: 'template-workspace-main' }, layout));
}
