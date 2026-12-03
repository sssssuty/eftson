import { button, el } from '../lib/dom.js';
import { metricCard } from './ui/analytics.js';
import { status } from './ui/feedback.js';
import { resolutionSection } from './ui/workspace.js';
import { informationCard } from './ui/surfaces.js';

const onboardingStatuses = [
  ['New', 'draft', 'Circle-dashed', 'blue-100', 'blue-50'],
  ['In Progress', 'half', 'Progress 1/2', 'purple-light-2', 'purple-light'],
  ['Approved', 'done', 'ThumbsUp', 'green-light-2', 'green-light'],
  ['In Review', 'archived', 'Search Patient', 'gray-100', 'gray-50'],
  ['Locked', 'archived', 'Lock', 'gray-100', 'gray-50'],
  ['Needs More Info', 'threeQuarters', 'Progress 3/4', 'yellow-light-2', 'yellow-light'],
];

function onboardingCard([label, tone, glyph, surface, iconSurface]) {
  return el('article', {
    class: 'youlify-onboarding-card',
    style: {
      '--youlify-onboarding-card-surface': 'var(--youlify-color-' + surface + ')',
      '--youlify-onboarding-card-status-surface': 'var(--youlify-color-' + iconSurface + ')',
    },
  }, status(label, tone, { glyph }),
  el('h3', null, 'Reporting Requirements'),
  el('p', null, 'Est. 5–10 min'));
}

function paymentCard(label, insuranceBased) {
  return el('article', { class: 'youlify-payment-card' + (insuranceBased ? ' is-insurance' : '') },
    el('h3', null, label),
    el('p', null, '$50.00'),
    button('Pay', { tone: insuranceBased ? 'outline' : 'solid', 'data-button-platform': 'patient', inert: true }));
}

export function resolutionCardExample(variant, { open = variant !== 'Pending' } = {}) {
  const title = variant === 'Pending' ? 'Pending' : 'Appeal Letter';
  return resolutionSection('Resolution: ' + title,
    el('p', null, 'Review the sample documentation before continuing.'),
    { open, tone: variant.toLowerCase() });
}

export function metricCardSpecimen(withIcon = true) {
  return metricCard('Denied claims submitted', '180', {
    glyph: withIcon ? 'Denial' : null, detail: '$42,860.00 in denied charges',
  });
}

export function cardExample(mode) {
  if (mode === 'metric-card') return metricCardSpecimen();
  if (mode === 'onboarding-progress-card') {
    return el('div', { class: 'card-specimens is-onboarding' }, onboardingStatuses.map(onboardingCard));
  }
  if (mode === 'payment-card') {
    return el('div', { class: 'card-specimens is-payment' },
      paymentCard('Balance – Insurance Based', true),
      paymentCard('Balance – Self Pay', false));
  }
  return informationCard('Claim information', [['Claim ID', 'CLM-10482'], ['Payer', 'Blue Shield'], ['Shortfall', '$95.00']]);
}
