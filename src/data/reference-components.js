import { graphDefinitions } from './graphs.js';

export const referenceComponents = {
  ...Object.fromEntries(Object.entries(graphDefinitions).map(([name, { description, usage }]) => [name, {
    description,
    detail: ['.youlify-analytics-chart', usage, {
      Default: 'Each category and its values are available from the chart controls.',
      Selected: 'Diagonal stripes mark the selected bar, point, or slice. Exact values appear below the chart.',
    }],
  }])),
  'Analytics Chart': {
    description: 'Vertical and horizontal bars, stacked or combined series, pie, and semicircle.',
    detail: ['.youlify-analytics-chart', 'Compare categories with bars, show composition with a stacked or pie chart, and pair bars with a line for the total.',
      { Default: 'Category labels and values are available to assistive technology.', Selected: 'Diagonal stripes mark the selected bar or slice and its value is displayed.' },
      { Vertical: [['Plot height', '220 px'], ['Axis format', 'Currency or numeric'], ['Benchmark', 'Optional']], Horizontal: [['Plot height', '220 px'], ['Category labels', 'Left of the plot']],
        Stacked: [['Series layout', 'Stacked in the same column'], ['Series colors', 'A distinct Youlify color for each series']], Combined: [['Series layout', 'Grouped bars on a shared axis'], ['Total', 'Line series']],
        Pie: [['Maximum chart width', '220 px'], ['Legend placement', 'Adjacent']], Semicircle: [['Maximum chart width', '220 px'], ['Total placement', 'Inset'], ['Legend placement', 'Below the chart']] }],
  },
  Heatmap: {
    description: 'A numeric matrix with read-only and selectable Heatmap Cells.',
    detail: ['.youlify-heatmap', 'Use to compare the distribution of denial reasons across multiple claim categories. Use Table Header Cells for the column headings and Heatmap Cells for the values.',
      { Default: 'Yellow cells show a read-only value. Blue cells offer a selectable value and use opacity to indicate intensity.', Selected: 'A striped fill marks the selected blue cell.' }],
  },
  'Heatmap 2': {
    description: 'A color-coded snapshot of queued claims by age and status.',
    detail: ['.youlify-snapshot', 'Use one color family per status and label the intensity scale. Show the exact claim count in each age bucket and calculate totals from the row values.',
      { Default: 'Cell intensity shows the relative count.', Selected: 'Diagonal stripes mark the selected cell.' }],
  },
  'Dot Graph 2': {
    description: 'Compare expected and paid amounts in a bubble chart.',
    detail: ['.youlify-bubble-chart', 'Use position for expected and paid amounts, bubble size for total amount, opacity for volume, and color for service type. A dashed reference line marks equal amounts.',
      { Default: 'Bubbles show their assigned service colors.', Selected: 'Diagonal stripes use the paired shades for the selected service type.' }],
  },
  'Ranked Breakdown': {
    description: 'A ranked list of categories and corresponding totals.',
    detail: ['.youlify-ranked-breakdown', 'Place a ranked list beside a chart or heatmap to show which categories contribute most.',
      { Default: 'The highest-ranked entry uses Blue-200. Remaining entries use Gray-50 and a Gray-100 separator.', Selected: 'Diagonal stripes mark the selected row.' }],
  },
  'File Dropzone': {
    description: 'Keyboard-accessible file selection and drag-and-drop with inline feedback.',
    detail: ['.youlify-file-dropzone-target', 'Use for documents required by a resolution or selected for a review packet. Only sample files are needed in the prototype.',
      { Default: 'Gray-0 surface, dashed Gray-200 border, and upload instructions.', Attached: 'A solid border and file name confirm the local selection.',
        Invalid: 'Red-Dark border with an inline error.', Disabled: 'Gray-50 surface and unavailable chooser.' }],
  },
};
