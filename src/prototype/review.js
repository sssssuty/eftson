import { workflowCopy } from '../data/writing-style.js';
import { alertBox, status } from '../components/ui/feedback.js';
import { select } from '../components/ui/dropdown.js';
import { formList, formListRow, formListSection } from '../components/ui/form-list.js';
import { card, displayFormText, steps } from '../components/ui/surfaces.js';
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
  return el('dl', { class: 'claim-detail' }, entries.map(([label, value]) => displayFormText(label, value, { size: 'small' })));
}

export function recordBlock({ title, claim: id }) {
  const claim = sampleClaim(id);
  return card(title, el('div', { class: 'prototype-record-fields' }, status(claim.status, 'info'), recordFields(claim)));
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
  return card(title, formList([
    formListSection(claim,
      !appeal && formListRow(field('Assignee', assignee)),
      formListRow(field(appeal ? 'Appeal reason' : 'Review note', reason))),
    el('div', { class: 'youlify-form-list-actions' }, button(appeal ? 'Save appeal draft' : 'Save review', { type: 'submit', tone: 'solid' }), result),
  ], { onSubmit: (event) => {
      event.preventDefault();
      if (!reason.value.trim()) {
        reason.setCustomValidity(appeal ? workflowCopy.appealReasonRequired : 'Enter a review note.');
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
  const section = card(title, stage);
  section.classList.add('appeal-wizard');

  function draw(focus = false) {
    if (state.step === labels.length) {
      stage.replaceChildren(alertBox(workflowCopy.appealDraftCreated, workflowCopy.draftReadyForReview(claimId), 'success'),
        button('Start over', { onClick: () => { state.step = 0; state.reason = ''; draw(true); } }));
      if (focus) stage.querySelector('button').focus();
      return;
    }
    const navigation = steps(labels, { current: state.step, label: 'Appeal steps' });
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
        textarea.setCustomValidity(workflowCopy.appealReasonRequired);
        textarea.reportValidity();
        return;
      }
      state.step += 1;
      draw(true);
    } }, heading, content, el('div', { class: 'native-row' },
    state.step > 0 && button('Back', { onClick: () => { state.step -= 1; draw(true); } }),
    button(state.step === 2 ? 'Create Appeal Draft' : 'Continue', { tone: 'solid', type: 'submit' })));
    stage.replaceChildren(navigation, form);
    if (focus) heading.focus();
  }
  draw();
  return section;
}
