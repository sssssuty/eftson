import { button, el } from '../lib/dom.js';
import { dialog, showDialog } from './ui/dialog.js';
import { status, categoryTag } from './ui/feedback.js';
import { icon } from './ui/icon.js';
import { displayFormText, pageHeader } from './ui/surfaces.js';
import { tabs } from './ui/tabs.js';

function trail(parent, label) {
  return [{ label: parent, current: false }, { label }];
}

function controls(...items) {
  return el('div', { class: 'youlify-page-header-controls' }, items);
}

function split(start, end, className = '') {
  return el('div', { class: 'youlify-page-header-split ' + className }, start, end);
}

function facts(entries, size = 'large') {
  return el('dl', { class: 'youlify-page-header-facts' }, entries.map(([label, ...lines]) =>
    displayFormText(label, lines.map((line) => el('span', null, line)), { size })));
}

function updateNote(text) {
  return el('small', { class: 'youlify-page-header-note' }, text);
}

function showSample(title, message) {
  showDialog(dialog(title, el('p', { class: 'youlify-type-label-medium-medium' }, message)));
}

function action(label, glyph, { tone = 'outline', trailing = false, onClick } = {}) {
  const glyphNode = icon(glyph);
  return button(trailing ? [label, glyphNode] : [glyphNode, label], {
    tone, onClick: onClick || (() => showSample(label, 'This action uses sample data.')),
  });
}

function claimHeader(complex) {
  const title = 'Encounter #ENC-10482';
  const badge = categoryTag('Added to Watchlist', 'dark-blue', { size: 'small', glyph: 'Enter' });
  const claimStatus = status('New', 'quarter');
  const copy = button(icon('Duplicate'), {
    tone: 'link', 'aria-label': 'Copy encounter ID', onClick: async () => {
      try {
        await navigator.clipboard.writeText('ENC-10482');
        showSample('Encounter ID copied', 'ENC-10482');
      } catch {
        showSample('Encounter ID', 'ENC-10482');
      }
    },
  });
  const watchlist = action('Remove from Watchlist', 'Saved View', { onClick: ({ currentTarget }) => {
    badge.hidden = !badge.hidden;
    currentTarget.replaceChildren(icon('Saved View'), badge.hidden ? 'Add to Watchlist' : 'Remove from Watchlist');
  } });
  const changeStatus = (label, tone) => {
    const next = status(label, tone);
    claimStatus.replaceChildren(...next.childNodes);
    claimStatus.className = next.className;
  };
  claimStatus.setAttribute('role', 'status');
  const decisions = controls(watchlist,
    action('Submit', 'Checkmark', { tone: 'neutral', onClick: () => changeStatus('Submitted', 'half') }),
    action('Approve', 'ThumbsUp', { tone: 'neutral', onClick: () => changeStatus('Approved', 'done') }));
  const patient = ['Patient Name', 'Sample Patient', 'DOB: 04/12/1984'];
  const payer = ['Primary Payer', 'Medicare', 'Ins ID: SAMPLE-01'];
  const provider = ['Rendering Provider', 'Sample Provider, MD'];
  const date = ['Date of Service', '10/23/2024'];
  const assignee = ['Assignee', 'Billing Review'];
  const fields = complex ? [
    patient,
    ['Billing Account Number', 'BA-001', action('Patient Notes', 'Notes', { tone: 'link' })],
    ['EHR ID', 'EHR-1001', action('Patient Docs', 'File', { tone: 'link' })],
    payer, ['Secondary Payer', 'AARP', 'Ins ID: SAMPLE-02'], provider,
    [el('span', { class: 'youlify-page-header-field-label' }, 'Provider (Box 24J)',
      button(icon('Info'), { tone: 'link', 'aria-label': 'About Box 24J',
        onClick: () => showSample('Provider (Box 24J)', 'This field identifies the rendering provider.') })),
      'Sample Provider, MD', 'Orthopedics'],
    date, assignee,
  ] : [patient, payer, provider, date, assignee];
  const tools = complex && controls([
    ['Recheck', 'Recheck'], ['Defer', 'Defer'], ['Print', 'Print'], ['Messages', 'Message'],
    ['Assign', 'People'], ['Sync', 'Sync'], ['Remove from queue', 'Remove from Queue'],
  ].map(([label, glyph]) => button(icon(glyph), {
    'aria-label': label, title: label, onClick: () => showSample(label, 'Sample encounter ENC-10482.'),
  })));
  return pageHeader(title, null, {
    heading: 'h3', variant: complex ? 'claim-complex' : 'claim-simple', preview: true,
    trail: trail('Claim Review', 'Claim Review Detail'), titleActions: [copy, claimStatus],
    actions: controls(badge, categoryTag('Worker’s Comp', 'teal', { size: 'small' })),
    body: complex ? [
      split(tools, decisions), split(facts(fields), updateNote('Last updated on 11/02/2025'), 'is-claim-facts'),
    ] : split(facts(fields), decisions),
  });
}

const sectionTrail = trail('Denial Management', 'State of Open Claims');
const sectionNote = 'Updated daily. Last updated 11/02/2025 at 8:00 PM PST.';

function tabbedHeader(title, options, views, note) {
  const example = tabs(views.map((view) => ({ title: view, content: view + ' for ' + title + '.' })), {
    label: title + ' views', size: 'background',
    wrapList: (list) => pageHeader(title, null, {
      heading: 'h3', preview: true, ...options,
      navigation: split(list, note, 'youlify-page-header-navigation'),
    }),
  });
  example.classList.add('youlify-page-header-specimen');
  return example;
}

export const pageHeaderExamples = {
  'Claim Detail · Complex': () => claimHeader(true),
  'Claim Detail · Simple': () => claimHeader(false),
  'Section Detail': () => pageHeader('State of Open Claims', 'This chart shows the distribution of currently open claims across different states.', {
    heading: 'h3', variant: 'detail', trail: sectionTrail, preview: true, descriptionAside: updateNote(sectionNote),
  }),
  Landing: () => pageHeader('User Role', 'Create a user role and configure its permissions and settings.', {
    heading: 'h3', actions: action('Add New Role', 'Add'),
  }),
  'Section Detail with Tabs': () => tabbedHeader('State of Open Claims', { variant: 'section-tabs', trail: sectionTrail },
    ['Overview', 'New', 'In Review', 'Appeals', 'Follow-up'], updateNote(sectionNote)),
  'Patient Detail': () => tabbedHeader('Sample Patient', {
    variant: 'patient-detail', trail: trail('Patients', 'Patient Detail'),
    summary: facts([
      ['Billing Account Number', 'BA-001'], ['EHR ID', 'EHR-1001'], ['Date of Birth', '04/12/1984'],
      ['Gender', 'Female'], ['Mobile', '(202) 555-0142'], ['Email', '—'],
    ], 'medium'),
    actions: el('div', { class: 'youlify-page-header-sync youlify-type-label-small-medium' },
      'Patient has updated info?', action('Sync the latest info', 'Refresh', { tone: 'link', trailing: true })),
  }, ['Overview', 'Claims', 'Notes', 'Documents', 'Activity']),
};
