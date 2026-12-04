export const graphDefinitions = {
  'Line Graph': {
    example: 'Denial Trend',
    variant: 'line',
    description: 'Show how a measure changes over time.',
    usage: 'Connect consecutive observations to make the direction and pace of change visible. Use markers to identify measured values.',
  },
  'Dot Graph': {
    example: 'Monthly Claims by Outcome',
    variant: 'dot',
    description: 'Compare individual values as dots on a shared scale.',
    usage: 'Use one dot per observation to compare values within a category. Separate series with color and a labeled legend.',
  },
  'Vertical Bar Chart': {
    example: 'Procedure Price by Payer',
    variant: 'vertical',
    description: 'Compare category values using columns and an optional benchmark.',
    usage: 'Start the value axis at zero. Add a labeled reference line when a target or baseline matters.',
  },
  'Horizontal Bar Chart': {
    example: 'Paid Amount by Provider',
    variant: 'horizontal',
    description: 'Compare ranked values alongside category names.',
    usage: 'Use horizontal bars when categories have long names or when rank is more important than category order.',
  },
  'Grouped Bar Chart': {
    example: 'First Claim State by Month',
    variant: 'grouped',
    description: 'Compare several series side by side in each category.',
    usage: 'Keep the series order and colors consistent across groups so readers can compare the same series across categories.',
  },
  'Stacked Bar Chart': {
    example: 'Claim Submission Breakdown',
    variant: 'stacked',
    description: 'Show category totals and the series that contribute to them.',
    usage: 'Stack series when the total and its composition both matter. Use grouped bars when readers primarily compare individual series.',
  },
  'Bar and Line Chart': {
    example: 'First Claim State and Total Denials',
    variant: 'combined',
    description: 'Show grouped bars and a trend line together.',
    usage: 'Overlay a clearly labeled line when it gives context to the bars. Use the same scale when both measures have the same units.',
  },
  'Pie Chart': {
    example: 'Payer Mix by Claims',
    variant: 'pie',
    description: 'Show how payer categories contribute to a total.',
    usage: 'Use a pie when the parts add up to a whole. Include the exact shares in the legend.',
  },
  'Semicircle Chart': {
    example: 'State of In-Queue Claims',
    variant: 'semicircle',
    description: 'Show a breakdown around a headline total.',
    usage: 'Place the total inside the arc and list the category values below.',
  },
};

export const graphNames = Object.keys(graphDefinitions).flatMap((name) => [name, ...(name === 'Dot Graph' ? ['Dot Graph 2'] : [])])
  .concat('Heatmap', 'Heatmap 2', 'Ranked Breakdown', 'Analytics Chart');
