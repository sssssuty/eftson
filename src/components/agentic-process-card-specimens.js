import { button, el } from '../lib/dom.js';
import { icon } from './ui/icon.js';
import { card, displayFormText } from './ui/surfaces.js';
import { tabs } from './ui/tabs.js';
import { fileDropzone, resolutionSection } from './ui/workspace.js';

const chargeLabels = ['Procedure Code', 'Modifier', 'Units', 'Diagnosis Code', 'Line Total Charge'];
const unchangedCharge = ['20499', 'LT', '1', 'S42.402B, S52.032S', '$4,000.00'];

function comparisonRow(label, content) {
  return el('section', { class: 'youlify-claim-comparison-row' }, el('h4', null, label), content);
}

function correctedClaim() {
  const recommendations = el('dl', { class: 'agentic-recommendations' },
    displayFormText('Update Last Name', 'Correct the spelling from Shuop to Shoup.'),
    displayFormText('Update First Charge', 'Use procedure code 99024 with modifiers 59 and RT.'));

  function claimVersion(corrected) {
    const change = (original, revised) => corrected
      ? el('span', { class: 'agentic-claim-change' }, revised) : original;
    const firstCharge = [change('97140', '99024'), change('GO', '59, RT'), '1', 'S42.402B, S52.032S', '$1,678.00'];
    return el('div', { class: 'youlify-claim-comparison-fields' },
      el('h4', null, 'Patient Information'), el('dl', null, displayFormText('Last Name', change('Shuop', 'Shoup'))),
      el('h4', null, 'Encounter'), el('dl', null,
        displayFormText('Box 22 – Resubmission Code', change('01 – Original Claim', '07 – Corrected Claim')),
        displayFormText('Original Payer Claim ID', change('—', 'SAMPLE-10482'))),
      el('h4', null, 'Charges'), [firstCharge, unchangedCharge].map((charge) =>
        el('dl', { class: 'agentic-charge-line' }, charge.map((value, index) => displayFormText(chargeLabels[index], value)))));
  }

  return el('div', { class: 'youlify-claim-comparison agentic-claim-comparison' }, comparisonRow('Recommendation', recommendations),
    comparisonRow('New', claimVersion(true)), comparisonRow('Original', claimVersion(false)));
}

const statementFields = [
  ['Statement Date', 'June 4, 2026'], ['Patient', 'Sample Patient'], ['Account Number', 'SAMPLE-10482'],
  ['Date of Service', 'May 20, 2026'], ['Total Charges', '$240.00'], ['Insurance Payment', '$145.00'], ['Balance Due', '$95.00'],
];

function patientStatement() {
  const sections = [
    { title: 'Statement', content: card('Patient Statement', el('dl', null,
      statementFields.map(([label, value]) => displayFormText(label, value)))) },
    { title: 'Supporting Documents', content: card('Supporting Documents', el('dl', null,
      displayFormText('Insurance Summary', 'The insurer paid $145.00 toward the $240.00 charge.'),
      displayFormText('Patient Balance', 'The remaining balance is $95.00.'))) },
  ];
  const lines = statementFields.map(([label, value]) => `${label}: ${value}`);
  const statement = ['Patient Statement', '', ...lines].join('\n');
  const download = button([icon('Download'), 'Download Statement'], {
    href: 'data:text/plain;charset=utf-8,' + encodeURIComponent(statement), download: 'sample-patient-statement.txt',
  });
  return el('div', { class: 'agentic-statement' }, tabs(sections, { label: 'Patient Statement Documents' }), download);
}

function processCard(title, content, tone) {
  return resolutionSection(title, content, { open: true, tone });
}

export function agenticProcessExample(state) {
  if (state === 'Missing Information') {
    return processCard('Missing Information', fileDropzone('Supporting Documentation').element, 'pending');
  }
  const tone = state === 'Highlight' ? 'review' : 'default';
  const supportingText = () => processCard('Resolution Summary', el('p', null, 'Review the sample documentation before continuing.'), tone);
  if (!state) return supportingText();
  return tabs([
    { title: 'Supporting Text', content: supportingText() },
    { title: 'Corrected Claim', content: processCard('Corrected Claim', correctedClaim(), tone) },
    { title: 'Patient Statement', content: processCard('Patient Statement', patientStatement(), tone) },
  ], { label: state + ' Content Variants' });
}
