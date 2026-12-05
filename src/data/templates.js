const starterTemplates = [
  {
    id: 'clearinghouse',
    name: 'Clearinghouse Rejection',
    category: 'Record management',
    description: 'Find rejected claims, inspect rejection reasons, and assign work from the queue.',
  },
  {
    id: 'underpayments',
    name: 'Underpaid Claims',
    category: 'Workflow',
    description: 'Compare payment shortfalls by payer and create appeal drafts for selected claims.',
  },
  {
    id: 'denial-insights',
    name: 'Denial Insights Copilot',
    category: 'Analytics',
    description: 'Review a six-month denial trend, then use a sample follow-up to explore the selected month.',
  },
];

// Files with the same workflow and different interaction states share a template.
export const referenceTemplates = [
  { id: 'payment-analysis', name: 'Payment Analysis', category: 'Analytics', area: 'payment', view: 'payment-overview',
    description: 'Review procedure prices, payer mix, provider payments, and place of service in one overview.' },
  { id: 'payer-mix', name: 'Payer Mix', category: 'Analytics', area: 'payment', view: 'payer-mix',
    description: 'Compare the distribution of claims and payments by payer.' },
  { id: 'procedure-price', name: 'Procedure Price', category: 'Analytics', area: 'payment', view: 'procedure-price',
    description: 'Find a procedure by CPT code and compare payments across payers.' },
  { id: 'provider-payment', name: 'Provider Payment', category: 'Analytics', area: 'payment', view: 'provider-payment',
    description: 'Compare paid, charged, and allowed amounts by provider.' },
  { id: 'denial-management-dashboard', name: 'Denial Management Dashboard', category: 'Analytics', area: 'command', view: 'denial-dashboard',
    description: 'Monitor first-claim status, open claims, and the breakdown of missing information.' },
  { id: 'claim-review-dashboard', name: 'Claim Review Dashboard', category: 'Analytics', area: 'command', view: 'claim-dashboard',
    description: 'Compare claim submission volumes and review charge distributions over time.' },
  { id: 'denial-analysis', name: 'Denial Analysis', category: 'Analytics', area: 'command', view: 'denial-analysis',
    description: 'Use the denial heatmap and ranked breakdowns to find the reasons and payers with the largest impact.' },
  { id: 'denial-management-queue', name: 'Denial Management Queue', category: 'Record management', area: 'denial', view: 'denial-queue',
    description: 'Filter and sort denied claims, assign them, and open the relevant resolution workflow.' },
  { id: 'bundling-corrected-claim', name: 'Bundling Corrected Claim', category: 'Workflow', area: 'denial', view: 'corrected-claim',
    description: 'Review recommended claim corrections, compare the original and proposed values, and practice submission.' },
  { id: 'medical-records-appeal-letter', name: 'Medical Records Appeal Letter', category: 'Workflow', area: 'denial', view: 'medical-appeal',
    description: 'Review a sample letter and its packet, then add evidence, request reanalysis, or practice submission.' },
  { id: 'resolution-pending', name: 'Resolution Pending', category: 'Workflow', area: 'denial', view: 'pending-resolution',
    description: 'Resolve missing information by attaching supporting files or marking them as unavailable.' },
];

export const templates = [...starterTemplates, ...referenceTemplates];

// The existing fixtures still support shared review links and saved prototypes.
export const publishedTemplates = [];

export function referenceNodeType({ area, view }) {
  if (area !== 'denial') return 'analytics-report';
  return view === 'denial-queue' ? 'denial-queue' : 'denial-resolution';
}
