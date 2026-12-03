import { graphDefinitions } from './graphs.js';

export const referenceComponents = {
  ...Object.fromEntries(Object.entries(graphDefinitions).map(([name, { description, usage }]) => [name, {
    description,
    detail: ['.youlify-analytics-chart', usage, {
      Default: 'Each category and its values are available from the chart controls.',
      Selected: 'The active category is highlighted and the exact values appear below the chart.',
    }],
  }])),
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
  'File Dropzone': {
    description: 'Keyboard-accessible file selection and drag-and-drop with inline feedback.',
    detail: ['.youlify-file-dropzone-target', 'Use for documents required by a resolution or selected for a review packet. Only sample files are needed in the prototype.',
      { Default: 'Gray-0 surface, dashed Gray-200 border, and upload instructions.', Attached: 'A solid border and file name confirm the local selection.',
        Invalid: 'Red-Dark border with an inline error.', Disabled: 'Gray-50 surface and unavailable chooser.' }],
  },
};
