import { button, el } from '../lib/dom.js';
import { componentHref } from '../lib/routing.js';
import { graphSpecimen } from './graph-specimens.js';
import { metricCard } from './ui/analytics.js';
import { conversationReply, conversationTextBlurb, conversationThread } from './ui/conversation.js';
import { dataTable } from './ui/data-table.js';
import { categoryTag } from './ui/feedback.js';
import { uploadFile } from './ui/file-upload.js';
import { icon } from './ui/icon.js';
import { progressMeter } from './ui/progress.js';
import { card, displayFormText } from './ui/surfaces.js';
import { tabs } from './ui/tabs.js';

function sampleConversation(prompt, ...content) {
  return el('div', { class: 'specimen-frame ask-ai-example' },
    conversationThread(conversationTextBlurb(prompt), conversationReply(...content)));
}

function textAndTable() {
  const rows = [
    ['Missing Information', '177'],
    ['Pending Completion', '69'],
    ['Ready for Review', '94'],
  ];
  const file = new File([['Claim State,Claims', ...rows.map((row) => row.join(','))].join('\n')],
    'june-claim-states.csv', { type: 'text/csv' });
  const attachment = uploadFile(file, { onRemove: () => attachment.remove() });
  return sampleConversation('Summarize June denials and give me a table I can download.',
    el('p', null, 'June had 340 denied claims in this sample. Missing information was the largest category.'),
    el('hr'),
    el('div', null, el('h3', null, 'June Denials by Claim State'),
      el('ul', null, el('li', null, 'Missing information accounted for 52% of June denials.'),
        el('li', null, 'Start with those claims when reviewing the queue.'))),
    dataTable(['Claim State', 'Claims'], rows, { wrap: true }),
    attachment);
}

function graphReply() {
  const summary = 'The sample trend rose from 228 denials in January to 340 in June. Select a bar to inspect the count for that month and claim state.';
  const notice = el('span', { role: 'status' });
  return sampleConversation('How did denial volume change over the last six months?',
    el('p', null, summary),
    graphSpecimen('Bar and Line Chart'),
    el('details', null, el('summary', null, 'Show All Graphs'),
      el('div', { class: 'specimen-stack' }, graphSpecimen('Pie Chart'), graphSpecimen('Horizontal Bar Chart'))),
    el('div', { class: 'native-row' },
      button(icon('Copy'), { tone: 'text', class: 'is-icon-only', 'aria-label': 'Copy Reply Text', onClick: async () => {
        try {
          await navigator.clipboard.writeText(summary);
          notice.textContent = 'Reply text copied.';
        } catch {
          notice.textContent = 'Could not copy the reply text.';
        }
      } }), notice,
      button('View Related Claims', { href: '#/patterns/claim-details' })));
}

function claimReply() {
  return sampleConversation('Show a sample denied claim and the current review status.',
    el('p', null, 'Open encounter ', categoryTag('CLM-10482', 'blue', {
      size: 'small', glyph: null, href: '#/patterns/claim-details',
    }), ' to review the claim details.'),
    card('Encounter CLM-10482', el('dl', null,
      displayFormText('Payer', 'Aetna'), displayFormText('Expected Payment', '$240.00'),
      displayFormText('Payment Received', '$145.00'), displayFormText('Shortfall', '$95.00'))),
    el('div', { class: 'ask-ai-progress' }, el('h3', null, 'Queue Review Progress'),
      progressMeter(82, { label: 'Queue Review Progress' })),
    el('div', { class: 'metric-grid' },
      metricCard('Denied Claims', '340'), metricCard('Ready for Review', '94'), metricCard('Missing Information', '177')));
}

export function askAIConversationExamples() {
  return tabs([
    { title: 'Text and Table', glyph: null, content: textAndTable() },
    { title: 'Graphs', glyph: null, content: graphReply() },
    { title: 'Claims and Metrics', glyph: null, content: claimReply() },
  ], { label: 'Conversation Examples' });
}

function componentLink(name) {
  const href = {
    'Icon Only Button': componentHref('Button', 'icon-only-button'),
    'Metric Card': componentHref('Card', 'metric-card'),
    'Text Button': componentHref('Button', 'text-button'),
    'Short Text Input': componentHref('Input Elements', 'short-text-input'),
    'Text Area': componentHref('Input Elements', 'text-area'),
  }[name] ?? componentHref(name);
  return el('a', { href }, name);
}

export function askAIConversationComponents() {
  const rows = [
    ['Conversation Header', ['Page Header', 'Text Button', 'Icon Only Button'],
      'Show the title and offer back and rename actions.'],
    ['Conversation Navigation', ['Navigation', 'Short Text Input', 'Text Button'],
      'When a product supports saved conversations or scheduled tasks, show them in a separate collapsible panel with search and New Conversation.'],
    ['User Prompt', ['Conversation Text Blurb'],
      'Place the exact prompt on the right. Limit the blurb to 600 px.'],
    ['Reply Copy', ['Typography', 'Divider', 'Category Tag'],
      'Use headings, paragraphs, and lists to structure the answer. Use linked tags for inline encounter references.'],
    ['Tables and Files', ['Primary Table', 'Table Header Cell', 'Table Content Cell', 'Upload File'],
      'Use tables for costs or related claim rows. Put row actions in an action column and downloadable files below the data.'],
    ['Graphs', ['Bar and Line Chart', 'Horizontal Bar Chart', 'Pie Chart', 'Tooltips'],
      'Show a legend, labels, values, and any related-claims action. A separate graph tray can collect charts from the thread.'],
    ['Claim Details and Metrics', ['Card', 'Display Form Text', 'Metric Card', 'Progress'],
      'Use encounter cards for record fields, metric cards for totals, and labeled progress for a completion measure.'],
    ['Reply and Composer Actions', ['Icon Only Button', 'Text Button', 'Text Area', 'Message Box', 'Toast'],
      'Place Copy below the answer and the composer below the thread. Give icon-only actions accessible names and confirm actions such as copying with a Toast.'],
  ];
  return dataTable(['Area', 'Components', 'Usage'], rows.map(([area, names, use]) =>
    [area, names.flatMap((name, index) => [index > 0 && ', ', componentLink(name)]), use]),
  { class: 'ask-ai-components', wrap: true });
}
