import { alertBox, status } from '../components/ui/feedback.js';
import { select } from '../components/ui/dropdown.js';
import { formList, formListRow, formListSection } from '../components/ui/form-list.js';
import { button, el, field } from '../lib/dom.js';
import { assignees, claimFixtures, money } from './fixtures.js';

function sampleClaim(id) {
  return claimFixtures.find((claim) => claim.id === id);
}

function recordFields(claim) {
  const entries = [
    ['Claim ID', claim.id], ['Payer', claim.payer], ['CPT', claim.cpt],
    ['Expected payment', money.format(claim.expected)], ['Payment received', money.format(claim.paid)],
    ['Shortfall', money.format(claim.expected - claim.paid)], ['Review reason', claim.reason],
  ];
  return el('dl', { class: 'claim-detail' }, entries.map(([label, value]) =>
    el('div', null, el('dt', null, label), el('dd', null, value))));
}

export function recordBlock({ title, claim: id }) {
  const claim = sampleClaim(id);
  return el('section', { class: 'prototype-block' },
    el('div', { class: 'prototype-block-heading' }, el('h2', null, title), status(claim.status, 'info')),
    recordFields(claim));
}

export function formBlock({ id, props: { title, claim, mode } }, runtime) {
  const previous = runtime.forms[id];
  const state = previous?.claim === claim && previous?.mode === mode
    ? previous : { claim, mode, reason: '', assignee: '', feedback: '' };
  runtime.forms[id] = state;
  const appeal = mode === 'appeal';
  const result = el('p', { class: 'queue-feedback', role: 'status' }, state.feedback);
  const reason = el('textarea', { class: 'native-control', rows: 3, required: true, value: state.reason, maxLength: 300 });
  const assignee = select([{ label: 'Choose a team', value: '' }, ...assignees], { required: true, value: state.assignee });
  reason.addEventListener('input', () => {
    state.reason = reason.value;
    reason.setCustomValidity('');
  });
  assignee.addEventListener('change', () => { state.assignee = assignee.value; });
  return el('section', { class: 'prototype-block' }, el('h2', null, title), formList([
    formListSection(claim,
      !appeal && formListRow(field('Assignee', assignee)),
      formListRow(field(appeal ? 'Appeal reason' : 'Review note', reason))),
    el('div', { class: 'youlify-form-list-actions' }, button(appeal ? 'Save appeal draft' : 'Save review', { type: 'submit', tone: 'solid' }), result),
  ], { onSubmit: (event) => {
      event.preventDefault();
      if (!reason.value.trim()) {
        reason.setCustomValidity(appeal ? 'Enter an appeal reason.' : 'Enter a review note.');
        reason.reportValidity();
        return;
      }
      state.feedback = appeal ? 'Appeal draft saved for ' + claim + '.' : 'Review saved for ' + claim + ' and assigned to ' + assignee.value + '.';
      result.textContent = state.feedback;
    } }));
}

export function wizardBlock({ id, props: { title, claim: claimId } }, runtime) {
  const claim = sampleClaim(claimId);
  const previous = runtime.wizards[id];
  const state = previous?.claimId === claimId ? previous : { claimId, step: 0, reason: '' };
  runtime.wizards[id] = state;
  const labels = ['Claim details', 'Appeal reason', 'Review draft'];
  const stage = el('div', { class: 'wizard-stage' });
  const section = el('section', { class: 'prototype-block appeal-wizard' }, el('h2', null, title), stage);

  function draw(focus = false) {
    if (state.step === labels.length) {
      stage.replaceChildren(alertBox('Appeal draft created', 'The sample appeal for ' + claimId + ' is ready for review.', 'success'),
        button('Start over', { onClick: () => { state.step = 0; state.reason = ''; draw(true); } }));
      if (focus) stage.querySelector('button').focus();
      return;
    }
    const navigation = el('ol', { class: 'sample-steps', 'aria-label': 'Appeal steps' }, labels.map((label, index) =>
      el('li', { 'aria-current': index === state.step ? 'step' : null }, label)));
    const heading = el('h3', { tabIndex: -1 }, labels[state.step]);
    const textarea = el('textarea', { class: 'native-control', rows: 4, value: state.reason, required: state.step === 1, maxLength: 300,
      onInput: () => { state.reason = textarea.value; textarea.setCustomValidity(''); } });
    const content = [
      () => recordFields(claim),
      () => field('Why is this claim eligible for an appeal?', textarea),
      () => el('div', { class: 'review-note' }, el('p', null, claimId + ' · ' + claim.payer), el('p', null, state.reason)),
    ][state.step]();
    const form = el('form', { class: 'review-form', onSubmit: (event) => {
      event.preventDefault();
      if (state.step === 1 && !state.reason.trim()) {
        textarea.setCustomValidity('Enter an appeal reason.');
        textarea.reportValidity();
        return;
      }
      state.step += 1;
      draw(true);
    } }, heading, content, el('div', { class: 'native-row' },
    state.step > 0 && button('Back', { onClick: () => { state.step -= 1; draw(true); } }),
    button(state.step === 2 ? 'Create appeal draft' : 'Continue', { tone: 'solid', type: 'submit' })));
    stage.replaceChildren(navigation, form);
    if (focus) heading.focus();
  }
  draw();
  return section;
}
