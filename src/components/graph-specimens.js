import { graphDefinitions } from '../data/graphs.js';
import { analyticsChart } from './ui/analytics.js';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const categories = ['Medicare', 'Aetna', 'Blue Shield', 'Commercial', 'Other'];
const series = (name, values, tone) => ({ name, values, tone });
const line = series('Total Denials', [228, 260, 300, 277, 322, 340], 'gray-900');
const claimStates = [
  series('Missing Information', [136, 154, 174, 153, 161, 177], 'pink-dark'),
  series('Pending Completion', [44, 46, 56, 53, 62, 69], 'yellow-medium-2'),
  series('Ready for Review', [48, 60, 70, 71, 99, 94], 'primary-default'),
];

const samples = {
  line: { labels: months, series: [series('Denied Claims', line.values, 'primary-default')] },
  dot: { labels: months, series: [claimStates[0], claimStates[2]] },
  vertical: {
    labels: categories, series: [series('Payment Rate', [170, 152, 131, 119, 96], 'blue-300')],
    format: (value) => value + '%', benchmark: { value: 100, label: '100% of CMS Rate' },
  },
  horizontal: {
    labels: ['Provider A', 'Provider B', 'Provider C', 'Provider D'],
    series: [series('Paid Amount', [57100, 50700, 44600, 39200], 'blue-200')],
    format: (value) => money.format(value),
  },
  grouped: { labels: months, series: claimStates },
  stacked: {
    labels: months,
    series: [
      series('Touchless Submission', [18, 23, 27, 22, 24, 30], 'blue-200'),
      series('Optimized Submission', [165, 166, 162, 172, 268, 257], 'primary-default'),
      series('Manual Review', [83, 78, 86, 80, 52, 58], 'pink-dark'),
    ],
  },
  combined: { labels: months, series: claimStates, line },
  pie: { labels: categories, series: [series('Share of Claims', [32, 25, 20, 14, 9])], format: (value) => value + '%' },
  semicircle: {
    labels: claimStates.map(({ name }) => name).concat('Approved for Appeal'),
    series: [series('Open Claims', [60, 53, 38, 20])],
    colors: ['pink-dark', 'yellow-medium-2', 'primary-default', 'purple-dark'],
  },
};

export function graphSpecimen(name, state) {
  const { example, variant } = graphDefinitions[name];
  const { labels, series: data, ...options } = samples[variant];
  const chart = analyticsChart(example, labels, data, { variant: variant === 'combined' ? 'grouped' : variant, ...options });
  if (state === 'Selected') chart.querySelector('button').click();
  return chart;
}
