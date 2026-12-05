export const askAIConversation = {
  id: 'ask-ai-conversation',
  name: 'Ask AI Conversation',
  group: 'Conversational AI',
  template: 'denial-insights',
  use: 'Show the user’s prompt and compose an agent reply with the text, data, and actions needed to answer it.',
  examplePrompt: 'Show me the denial trend and summarize the latest reporting period.',
};

const previousPatterns = [
  { id: 'analytics-dashboard', name: 'Analytics dashboard', group: 'Analytics', template: 'denial-insights', use: 'Start with summary metrics and a trend when a manager needs to see changes before opening records.' },
  { id: 'payer-drilldown', name: 'Chart-to-table drilldown', group: 'Analytics', template: 'underpayments', use: 'Let a chart selection narrow a related record list. Keep the applied filter visible and reversible.' },
  { id: 'period-comparison', name: 'Period comparison', group: 'Analytics', template: 'denial-insights', use: 'Show a continuous trend and label each period so the user can compare one point at a time.' },
  { id: 'work-queue', name: 'Work queue', group: 'Record management', template: 'clearinghouse', use: 'Help reviewers scan repeated records, see status, and route work to the right team.' },
  { id: 'filter-panel', name: 'Filter side panel', group: 'Record management', template: 'underpayments', use: 'Move several filters into a panel when the table needs horizontal space. Surface an active filter count.' },
  { id: 'empty-results', name: 'Filtered empty state', group: 'Record management', template: 'clearinghouse', use: 'Explain why a filtered list is empty and give the user a way to restore the full list.' },
  { id: 'claim-details', name: 'Claim detail panel', group: 'Record detail', template: 'underpayments', use: 'Show one claim alongside its queue when a reviewer needs context before acting.' },
  { id: 'remittance-detail', name: 'Remittance detail', group: 'Record detail', template: 'underpayments', use: 'Display expected payment, payment received, and shortfall together for a single record.' },
  { id: 'bulk-assignment', name: 'Bulk assignment', group: 'Workflow', template: 'clearinghouse', use: 'Confirm the affected claims and target team before assigning a selection across filters.' },
  { id: 'appeal-confirmation', name: 'Bulk appeal confirmation', group: 'Workflow', template: 'underpayments', use: 'Confirm scope and require an appeal reason. Reflect the draft state in the original queue.' },
  { id: 'eligibility-checklist', name: 'Eligibility checklist', group: 'Workflow', template: 'underpayments', use: 'Track prerequisite review tasks before preparing an appeal.' },
  { id: 'exception-review', name: 'Exception review', group: 'Workflow', template: 'clearinghouse', use: 'Explain an exception near the queue and give reviewers a way to resolve missing information.' },
  { id: 'review-form', name: 'Claim review form', group: 'Data entry', template: 'clearinghouse', use: 'Collect an assignee and review note when a case is small enough for a single form.' },
  { id: 'appeal-wizard', name: 'Multi-step appeal draft', group: 'Data entry', template: 'underpayments', use: 'Separate claim context, the appeal reason, and final review when a workflow needs several decisions.' },
  { id: 'denial-follow-up', name: 'Contextual follow-up', group: 'Conversational AI', template: 'denial-insights', use: 'Carry the selected period into a sample follow-up when reviewers want to inspect a point in the trend.' },
  askAIConversation,
];

export const patterns = [
  { id: 'payment-summary', name: 'Payment Summary', group: 'Record detail', template: 'underpayments',
    use: 'Review payments by procedure, compare write-off categories, and see the patient’s responsibility.' },
  { id: 'charges', name: 'Charges', group: 'Data entry', template: 'underpayments',
    use: 'Review line charges or correct the procedure codes, modifiers, units, and diagnosis codes.' },
  { id: 'quick-info', name: 'Quick Info', group: 'Record detail', template: 'underpayments',
    use: 'Review service details and claim activity, manage clinical documents, and add notes from one panel.' },
];

export const indexedPatterns = [...patterns, ...previousPatterns];

export function findPattern(id) {
  return indexedPatterns.find((pattern) => pattern.id === id);
}
