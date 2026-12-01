export const docs = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Turn a product brief into an interactive Youlify prototype for review.',
    groups: [
      { title: 'Define the Workflow', copy: 'Name the role, the decision they need to make, and the next action. Include the data fields and states the reviewer needs to exercise.', example: 'Billing managers need to identify underpaid claims by payer, inspect shortfalls, and move eligible claims into an appeal draft.' },
      { title: 'Start with a Template', copy: 'Use Clearinghouse Rejection for an operations queue or Denial Insights Copilot for an analytics flow. Use the component inventory to inspect coverage before adding a new interaction.', links: [['Browse templates', '#/templates'], ['Browse patterns', '#/patterns'], ['Review component coverage', '#/components/all']] },
      { title: 'Review the Prototype', copy: 'Walk through default, empty, error, and completion states. Use synthetic records and confirm labels, actions, and state changes with the team. After building a prototype in Playground, download a review HTML file for a teammate to open directly.', links: [['Open Playground', '#/playground']] },
    ],
  },
  {
    id: 'design-guidelines',
    title: 'Design Guidelines',
    description: 'Choose layouts and feedback around the decisions people make in revenue cycle workflows.',
    groups: [
      { title: 'Keep Context Visible', copy: 'Use a table for repeated records with comparable fields. Open a detail panel for one record while keeping the queue in view. Give a multi-step workflow its own screen when it needs drafts, dependencies, or review.' },
      { title: 'Make Actions Predictable', copy: 'Keep the primary action near the information it affects. When selection spans filters, name the affected count before confirmation. Show status updates where the user initiated the action.' },
      { title: 'Design Every Outcome', copy: 'Specify loading, empty, validation, failure, and success. Keep typed values when a form fails. Describe how to recover from a failed action.' },
      { title: 'Use Consistent Data Formats', copy: 'Label monetary values with currency where ambiguity is possible. Use consistent date formatting within a view. Align numeric columns and use a dash for unavailable values.', links: [['Browse foundations', '#/components/typography']] },
    ],
  },
  {
    id: 'writing-style',
    title: 'Writing Style',
    description: 'Guidance and examples for writing in the Youlify voice.',
  },
  {
    id: 'prototype-spec',
    title: 'Prototype Specification',
    description: 'Use the prototype JSON to review, share, and reproduce changes.',
    groups: [
      { title: 'Build from a Brief', copy: 'In Playground, describe the screen, who uses it, and what they need to do. Choose existing Youlify components for a supported workflow or use the flexible option to compose a new section from named Youlify atoms. Both options apply the Youlify writing rules.' },
      { title: 'Edit a Prototype', copy: 'Use the same input to change the title or description, switch to a line chart, add a CPT column, or move filters. Select Review Copy in the preview to check editable wording against the writing guide.' },
      { title: 'Share a Review Snapshot', copy: 'After a Playground brief generates a result, open Download Prototype in the preview. Choose Download Review HTML for a self-contained interactive copy or Download JSON for the prototype configuration. Use Reset Sample Data to replay the flow.', links: [['Open Playground', '#/playground']] },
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
