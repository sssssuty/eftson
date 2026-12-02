import { graphDefinitions } from './graphs.js';

export const referenceComponents = {
  ...Object.fromEntries(Object.entries(graphDefinitions).map(([name, { description, usage }]) => [name, {
    description,
    detail: ['.youlify-analytics-chart', usage, {
      Default: 'Each category and its values are available from the chart controls.',
      Selected: 'The active category is highlighted and the exact values appear below the chart.',
    }],
  }])),
  'Product Sidebar': {
    description: 'Grouped product navigation with expanded and condensed layouts.',
    detail: ['.youlify-product-sidebar', 'Use grouped navigation to move between related product screens. Icons are optional in the expanded layout and required for the condensed rail.',
      { Expanded: '224 px panel with labels and 16 px icons.', Condensed: '60 px rail with accessible names and visible icons.' },
      { Expanded: [['Desktop reference width', '224 px']], Condensed: [['Rail width', '60 px'], ['Icon alignment', 'Centered']] }],
  },
  'Metric Card': {
    description: 'A prominent total, rate, or amount with an optional supporting value.',
    detail: ['.youlify-metric-card', 'Use for a single KPI. Put the measure first and keep the supporting context short.',
      { Default: 'Gray-0 surface, Gray-100 outline, and an H6 value.' }],
  },
  'Analytics Chart': {
    description: 'Vertical and horizontal bars, stacked or combined series, pie, and semicircle.',
    detail: ['.youlify-analytics-chart', 'Compare categories with bars, show composition with a stacked or pie chart, and pair bars with a line for the total.',
      { Default: 'Category labels and values are available to assistive technology.', Selected: 'The selected bar or legend item is highlighted and its value is displayed.' },
      { Vertical: [['Plot height', '220 px'], ['Axis format', 'Currency or numeric'], ['Benchmark', 'Optional']], Horizontal: [['Plot height', '220 px'], ['Category labels', 'Left of the plot']],
        Stacked: [['Series layout', 'Stacked in the same column'], ['Series colors', 'A distinct Youlify color for each series']], Combined: [['Series layout', 'Grouped bars on a shared axis'], ['Total', 'Line series']],
        Pie: [['Maximum chart width', '220 px'], ['Legend placement', 'Adjacent']], Semicircle: [['Maximum chart width', '220 px'], ['Total placement', 'Inset'], ['Legend placement', 'Below the chart']] }],
  },
  Heatmap: {
    description: 'A numeric matrix with intensity fills and selectable cells.',
    detail: ['.youlify-heatmap', 'Use to compare the distribution of denial reasons across multiple claim categories.',
      { Default: 'Cell text gives the exact value, with higher values receiving stronger fills.', Selected: 'A Primary outline marks the selected cell.' }],
  },
  'Ranked Breakdown': {
    description: 'A ranked list of categories and corresponding totals.',
    detail: ['.youlify-ranked-breakdown', 'Place a ranked list beside a chart or heatmap to show which categories contribute most.',
      { Default: 'The highest-ranked entry uses Blue-200. Remaining entries use Gray-50 and a Gray-100 separator.' }],
  },
  'Resolution Section': {
    description: 'An expandable panel for the denial reason, resolution, or supporting content.',
    detail: ['.youlify-resolution-section', 'Use collapsed panels for supporting context and an expanded panel for the task the reviewer is completing.',
      { Collapsed: 'Summary and trailing chevron.', Expanded: 'The chevron rotates and the body opens beneath the summary.' },
      { Default: [['Context background', 'Gray-0']], Review: [['Review background', 'Blue-50']], Pending: [['Pending background', 'Red-Light']] }],
  },
  'File Dropzone': {
    description: 'Keyboard-accessible file selection and drag-and-drop with inline feedback.',
    detail: ['.youlify-file-dropzone-target', 'Use for documents required by a resolution or selected for a review packet. Only sample files are needed in the prototype.',
      { Default: 'Gray-0 surface, dashed Gray-200 border, and upload instructions.', Attached: 'A solid border and file name confirm the local selection.',
        Invalid: 'Red-Dark border with an inline error.', Disabled: 'Gray-50 surface and unavailable chooser.' }],
  },
  'Document Preview': {
    description: 'A readable page surface for an appeal letter or drafted document.',
    detail: ['.youlify-document-preview', 'Use for a read-only document. Place download, editing, and submission actions in the surrounding workflow.',
      { Default: 'Gray-0 page surface with a Gray-100 outline and wrapping text.' }],
  },
  'Claim Comparison': {
    description: 'Recommendations followed by proposed and original claim values.',
    detail: ['.youlify-claim-comparison', 'Use to explain proposed changes, then show the same patient, encounter, and charge fields in both versions.',
      { Default: 'Recommendations and values appear in corresponding order with dividers between sections.' }],
  },
};
