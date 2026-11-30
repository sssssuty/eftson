export const docs = [
  {
    id: 'getting-started',
    title: 'Getting started',
    description: 'Turn a product brief into an interactive Youlify prototype for review.',
    groups: [
      { title: 'Define the workflow', copy: 'Name the role, the decision they need to make, and the next action. Include the data fields and states the reviewer needs to exercise.', example: 'Billing managers need to identify underpaid claims by payer, inspect shortfalls, and move eligible claims into an appeal draft.' },
      { title: 'Start with a template', copy: 'Use Clearinghouse Rejection for an operations queue or Denial Insights Copilot for an analytics flow. Use the component inventory to inspect coverage before adding a new interaction.', links: [['Browse templates', '#/templates'], ['Browse patterns', '#/patterns'], ['Review component coverage', '#/components/all']] },
      { title: 'Review the prototype', copy: 'Walk through default, empty, error, and completion states. Use synthetic records and confirm labels, actions, and state changes with the team. Export a review HTML file for a teammate to open directly, or share JSON for further edits.', links: [['Open Playground', '#/playground']] },
    ],
  },
  {
    id: 'design-guidelines',
    title: 'Design guidelines',
    description: 'Choose layouts and feedback around the decisions people make in revenue cycle workflows.',
    groups: [
      { title: 'Keep context visible', copy: 'Use a table for repeated records with comparable fields. Open a detail panel for one record while keeping the queue in view. Give a multi-step workflow its own screen when it needs drafts, dependencies, or review.' },
      { title: 'Make actions predictable', copy: 'Keep the primary action near the information it affects. When selection spans filters, name the affected count before confirmation. Show status updates where the user initiated the action.' },
      { title: 'Design every outcome', copy: 'Specify loading, empty, validation, failure, and success. Keep typed values when a form fails. Describe how to recover from a failed action.' },
      { title: 'Use consistent data formats', copy: 'Label monetary values with currency where ambiguity is possible. Use consistent date formatting within a view. Align numeric columns and use a dash for unavailable values.', links: [['Browse foundations', '#/components/typography']] },
    ],
  },
  {
    id: 'writing-style',
    title: 'Writing style',
    description: 'Use clear, specific interface language that helps revenue cycle teams decide what to do next.',
    groups: [
      { title: 'Write for the task', copy: 'Use sentence case and familiar terms from the workflow. Match labels across the queue, detail view, and confirmation. Use claim, payer, denial, and appeal where each term describes the record or action.', example: 'Claims with missing information' },
      { title: 'Name the action and object', copy: 'Start action labels with a verb. Make the affected object and scope clear when the action is consequential.', example: 'Create appeal draft · Assign 3 claims · Export filtered claims' },
      { title: 'Explain errors and recovery', copy: 'Say what happened and give a next step. When possible, put the message next to the field or action it refers to.', example: 'Enter an appeal reason before creating the draft.' },
      { title: 'Write useful empty and success states', copy: 'Explain what the result means. Distinguish a queue with no records from a search with zero matches. For a bulk update, include the count and outcome.', example: 'No claims match these filters. Clear filters to see all claims. · Appeal drafts created for 3 claims.' },
      { title: 'Use believable prototype data', copy: 'Use synthetic claim IDs, roles, dates, and amounts. Keep status labels consistent across views and distinguish a draft from a submitted appeal.', example: 'Appeal drafted · Submitted to payer · Closed' },
    ],
  },
  {
    id: 'prototype-spec',
    title: 'Prototype specification',
    description: 'Use the prototype JSON to review, share, and reproduce changes.',
    groups: [
      { title: 'Build from a brief', copy: 'In Playground, describe the screen, who uses it, and what they need to do. The local builder creates a preview for supported workflows using components from the Youlify catalog.' },
      { title: 'Edit a prototype', copy: 'Use the same input for a title change, a line chart, a CPT column, or moving filters. Open Prototype files to edit JSON. Apply JSON validates the components and Youlify appearance before updating the preview.' },
      { title: 'Share a review snapshot', copy: 'Export review HTML to share a self-contained interactive copy. Export valid JSON to share an editable copy for the Playground. Use Reset sample data to replay the flow.', links: [['Open Playground', '#/playground']] },
    ],
  },
];

export const legacyDocRoutes = {
  '/docs': 'getting-started',
  '/docs/spec/introduce': 'getting-started',
  '/docs/spec/copywriting': 'writing-style',
  '/docs/spec/data-format': 'design-guidelines',
  '/docs/spec/values': 'design-guidelines',
  '/docs/spec/feedback': 'design-guidelines',
  '/docs/spec/navigation': 'design-guidelines',
  '/docs/spec/data-entry': 'design-guidelines',
  '/docs/spec/data-display': 'design-guidelines',
};
