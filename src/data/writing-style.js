export const writingStyleHref = '#/docs/writing-style';

export const brandVoice = 'Our brand voice is confident, transparent, and empathetic so healthcare providers and patients feel informed, respected, and assured.';

export const voicePrinciples = [
  {
    name: 'Confident',
    meaning: 'Name the work Youlify helps people do. Explain how multimodal AI and human expertise support accurate coding, claim monitoring, and the review of exceptions.',
    guidance: 'Use direct verbs and specific outcomes. Substantiate performance claims before using them.',
  },
  {
    name: 'Transparent',
    meaning: 'Give teams visibility into claim status, accounts receivable (A/R) trends, billing metrics, and the data behind suggested next steps.',
    guidance: 'Say what happened, what is still pending, and what the user can do next. Label estimates, recommendations, and sample data.',
  },
  {
    name: 'Empathetic',
    meaning: 'Youlify was founded by physicians who experienced billing challenges firsthand. Acknowledge the work and uncertainty providers and patients face.',
    guidance: 'Describe the situation without assigning blame. Offer a next step or support option the reader can actually use.',
  },
];

export const writingChannels = [
  {
    name: 'In Product',
    guidance: 'Write for the person doing the task. Use familiar workflow terms and action labels that name the object. Reuse the same term across the queue, detail, and confirmation.',
  },
  {
    name: 'Provider Marketing',
    guidance: 'Lead with the operational problem and the capability that addresses it. Explain the roles of AI and human expertise where relevant. Use approved evidence for numerical claims, comparisons, and customer outcomes.',
  },
  {
    name: 'Patient Communications',
    guidance: 'Explain the billing event in plain language. Say whether the patient needs to act, who can help, and when they can expect another update if a timeline is known. Keep sensitive details in approved channels.',
  },
];

export const writingRules = [
  'Match the message to the audience, channel, task, and actual workflow state.',
  'Use title case for labels and section titles, including buttons, fields, and tabs. Use sentence case for body copy, descriptions, and feedback messages.',
  'Preserve proper names, approved product names, and acronyms such as CPT. Expand unfamiliar abbreviations on first use.',
  'Start action labels with a verb and name the object. Include the affected count and destination when they matter.',
  'For errors, say what happened and give a next step. For empty states, distinguish no records from no matches. Confirm only the action that completed.',
  'Keep a saved draft, a submitted appeal, payer review, and a payer decision distinct. Separate an AI recommendation from a team decision.',
  'Use verifiable claims. Ask for evidence before including a metric, guarantee, comparison, or testimonial. Preserve qualifiers and the measurement period.',
  'Use synthetic names, identifiers, dates, and amounts in examples and prototypes.',
];

export const workflowCopy = {
  noClaimsMatch: 'No claims match these filters.',
  clearFilters: 'Clear Filters',
  appealReasonRequired: 'Enter an appeal reason.',
  appealDraftCreated: 'Appeal draft created',
  draftReadyForReview: (id) => 'The appeal draft for ' + id + ' is ready for review.',
  appealDraftsCreated: (count) => (count === 1 ? 'Appeal draft created for 1 claim.' : 'Appeal drafts created for ' + count + ' claims.'),
  claimsAssigned: (count, team) => count + (count === 1 ? ' claim assigned to ' : ' claims assigned to ') + team + '.',
  reviewMissingTitle: 'Subscriber information is missing',
  reviewMissingNext: 'Verify the subscriber ID before returning the claim to the billing queue.',
};

export const uxWritingExamples = [
  {
    id: 'empty-results', name: 'Filtered Empty State', pattern: 'empty-results',
    before: 'No data.',
    after: workflowCopy.noClaimsMatch + ' Button label “' + workflowCopy.clearFilters + '”.',
    why: 'The message explains the result and gives the reviewer a way back to the full queue.',
    try: 'Clear the filters to restore the claims list.',
  },
  {
    id: 'bulk-assignment', name: 'Bulk Action Confirmation', pattern: 'bulk-assignment',
    before: 'Changes saved.',
    after: workflowCopy.claimsAssigned(2, 'Appeals team'),
    why: 'The count and destination tell the reviewer exactly what changed.',
    try: 'Assign the two selected claims to Appeals team and read the confirmation.',
  },
  {
    id: 'appeal-action', name: 'Action Label', pattern: 'appeal-wizard',
    before: 'Process.',
    after: 'Create Appeal Draft',
    why: 'The verb and object explain what the action creates.',
    try: 'Continue through the sample flow to see the final action label.',
  },
  {
    id: 'appeal-validation', name: 'Required Field', pattern: 'appeal-wizard',
    before: 'Invalid input.',
    after: workflowCopy.appealReasonRequired,
    why: 'The message names the field and tells the reviewer how to proceed.',
    try: 'Continue to Appeal reason, enter a space and try to continue.',
  },
  {
    id: 'appeal-success', name: 'Draft Completion', pattern: 'appeal-wizard',
    before: 'Appeal submitted successfully.',
    after: workflowCopy.appealDraftCreated + '. ' + workflowCopy.draftReadyForReview('CLM-10482'),
    why: 'The message confirms a draft exists and names the next step.',
    try: 'Complete the sample draft and read the success message.',
  },
  {
    id: 'missing-information', name: 'Missing Information', pattern: 'exception-review',
    before: 'You entered the wrong information.',
    after: workflowCopy.reviewMissingTitle + '. ' + workflowCopy.reviewMissingNext,
    why: 'The alert identifies the missing information and gives the reviewer a specific next step.',
    try: 'Read the alert above the claim queue.',
  },
  {
    id: 'bulk-appeal-success', name: 'Bulk Draft Completion', pattern: 'appeal-confirmation',
    before: 'All done!',
    after: workflowCopy.appealDraftsCreated(2),
    why: 'The message names the result and its scope.',
    try: 'Create drafts for the two selected claims and check the resulting status.',
  },
];

export const marketingWritingExamples = [
  {
    name: 'Homepage Headline',
    before: 'Revolutionize your revenue cycle.',
    after: 'See where claims stand and what needs attention.',
    why: 'Lead with the job billing teams recognize.',
  },
  {
    name: 'Medical Coding Page',
    before: 'Our AI guarantees error-free coding.',
    after: 'Youlify combines multimodal AI and human expertise to support accurate medical coding and review exceptions.',
    why: 'State how the service works and keep the accuracy claim qualified.',
  },
  {
    name: 'Analytics Feature',
    before: 'Unlock actionable intelligence.',
    after: 'Track accounts receivable (A/R) trends and see which payers account for the largest outstanding balances.',
    why: 'Name the metric and the decision it supports.',
  },
  {
    name: 'Denial Management Email',
    before: 'Stop losing money on every denied claim.',
    after: 'See why claims were denied and identify which ones may need a correction or an appeal.',
    why: 'Show the next decision and allow for an uncertain outcome.',
  },
  {
    name: 'About Youlify',
    before: 'We’re disrupting healthcare billing.',
    after: 'Physicians who experienced billing challenges firsthand founded Youlify to help care teams manage the work that comes after a visit.',
    why: 'Ground empathy in the company’s origin.',
  },
  {
    name: 'Demo Call to Action',
    before: 'Transform my business now',
    after: 'See How Claim Review Works',
    why: 'Set a clear expectation for the next click.',
  },
];

export function agentWritingGuide() {
  const bullets = (items) => items.map((item) => '- ' + item).join('\n');
  return [
    '# Youlify Writing Guide', brandVoice,
    '## Voice', bullets(voicePrinciples.map(({ name, meaning, guidance }) => name + ' — ' + meaning + ' ' + guidance)),
    '## Choose the Channel', bullets(writingChannels.map(({ name, guidance }) => name + ' — ' + guidance)),
    '## Writing Rules', bullets(writingRules),
    '## Agent Workflow',
    bullets([
      'Identify the audience, channel, task, known facts, and current state. Ask for missing facts that would change the meaning.',
      'For product UI, draft copy by state. Include the action label, scope, and recovery where applicable.',
      'For marketing, provide the proposed copy and flag any claim that needs evidence or approval.',
      'Before handing off, check terminology, claim state, sensitive information, and whether each action matches what the UI does.',
    ]),
    '## UI Examples', bullets(uxWritingExamples.map(({ name, after, why }) => name + ' — ' + after + ' ' + why)),
    '## Marketing Examples', bullets(marketingWritingExamples.map(({ name, after, why }) => name + ' — ' + after + ' ' + why)),
  ].join('\n\n') + '\n';
}
