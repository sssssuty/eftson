import { el, input } from '../lib/dom.js';
import { popupPreview, popupSnapshot } from './ui/popup-preview.js';

function procedurePrices() {
  const prices = ['10', '100'].map((value, index) => input({
    type: 'number', value, min: 0, step: 'any', required: true, 'aria-label': 'Price for procedure ' + (12345 + index),
    onInput: () => {
      const amount = prices.reduce((sum, price) => sum + (price.valueAsNumber || 0), 0);
      total.textContent = 'Total: $' + amount.toFixed(2);
    },
  }));
  const total = el('output', { class: 'youlify-popup-price-total' }, 'Total: $110.00');
  return el('div', { class: 'youlify-popup-fields is-input-popup' },
    el('div', { class: 'youlify-popup-price-grid' },
      el('span', null, 'Procedure Code'), el('span', null, 'Price'),
      prices.map((price, index) => [
        input({ value: String(12345 + index), disabled: true, 'aria-label': 'Procedure Code ' + (index + 1) }), price,
      ])), total);
}

const examples = {
  loading: { variant: 'loading', title: 'Rechecking…', description: 'This may take a few seconds. Please wait.' },
  warning: { variant: 'warning', title: 'Confirm Payment Review', description: 'Check the payment and payer before continuing.' },
  input: {
    variant: 'input', title: 'Create a New Charge', confirmLabel: 'Create New Charge',
    fields: [
      { kind: 'text', label: 'EHR Patient ID', value: '45678912456789', feedback: 'Sample patient information found.' },
      { kind: 'date', label: 'Date of Service', value: '2025-01-01' },
    ],
  },
};

export function popupExample(mode = 'warning', { primary = false, state } = {}) {
  const props = examples[mode];
  if (state === 'Open') return popupSnapshot(props);
  if (state) return popupPreview(props, { showExample: false });
  if (primary || mode !== 'input') return popupPreview(props);
  return el('div', { class: 'popup-specimens' },
    [
      ['Price by Procedure', { variant: 'input', title: 'Please Enter the Price', content: procedurePrices }],
      ['Total Price', { variant: 'input', title: 'Please Enter the Price', fields: [{ kind: 'number', label: 'Total Price', value: '110' }] }],
    ].map(([title, example]) => el('div', null, el('h3', { class: 'youlify-type-label-large-semibold' }, title), popupPreview(example))));
}
