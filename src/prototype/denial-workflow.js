import { cell, dataTable } from '../components/ui/data-table.js';
import { popupWindow, showDialog } from '../components/ui/dialog.js';
import { select } from '../components/ui/dropdown.js';
import { alertBox, chip, status, tag } from '../components/ui/feedback.js';
import { icon } from '../components/ui/icon.js';
import { checkboxLabel, toggle } from '../components/ui/selection.js';
import { displayFormText, pageHeader } from '../components/ui/surfaces.js';
import { tabs } from '../components/ui/tabs.js';
import { claimComparison, documentPreview, fileDropzone, resolutionSection } from '../components/ui/workspace.js';
import { button, downloadFile, el, field } from '../lib/dom.js';
import { money } from './fixtures.js';

const documentTypes = ['Medical records', 'Operative report', 'Explanation of benefits', 'Supporting note'];
const denialReasons = ['Medical records', 'Missing information', 'Bundling', 'Timely filing', 'Eligibility'];
const resolutions = ['Appeal letter', 'Corrected claim', 'Pending'];
const optionList = (label, options) => [{ label, value: '' }, ...options];
const actions = (...items) => el('div', { class: 'template-action-row' }, items);
const textarea = (value, onInput) => el('textarea', { class: 'native-control', rows: 3, value: value || '', maxLength: 600,
  onInput: ({ currentTarget }) => onInput(currentTarget.value) });
const facts = (entries) => el('dl', { class: 'youlify-page-header-facts' },
  entries.map(([label, value]) => displayFormText(label, value)));

export function denialHeader(title, claim, state) {
  const metadata = facts([
    ['Patient name', claim.patient], ['Billing account number', claim.account], ['EHR ID', claim.ehr],
    ['Primary payer', claim.payer], ['Rendering provider', claim.provider], ['Date of service', claim.date], ['Assignee', claim.team],
  ]);
  const copy = button(icon('Duplicate'), { tone: 'link', 'aria-label': 'Copy encounter ID', onClick: async () => {
    const show = (name) => {
      const modal = popupWindow(name, claim.id, null, [button('Done', { onClick: () => modal.close() })], { tone: 'info' });
      showDialog(modal);
    };
    try {
      await navigator.clipboard.writeText(claim.id);
      show('Encounter ID copied');
    } catch {
      show('Encounter ID');
    }
  } });
  const stage = status(state.submitted || claim.state, state.submitted ? 'done' : claim.tone);
  stage.setAttribute('role', 'status');
  state.showSubmission = (message) => {
    const next = status(message, 'done');
    stage.className = next.className;
    stage.replaceChildren(...next.childNodes);
  };
  const toolbar = actions([
    ['Recheck', 'Recheck'], ['Defer', 'Defer'], ['Print', 'Print'], ['Messages', 'Message'], ['Assign', 'People'],
    ['Sync', 'Sync'], ['Remove from queue', 'Remove from Queue'],
  ].map(([label, glyph]) => button(icon(glyph), {
    'aria-label': label, title: label, size: 'md', onClick: () => {
      const modal = popupWindow(label, 'This action is available in the sample encounter preview.', null,
        [button('Done', { onClick: () => modal.close() })], { tone: 'info' });
      showDialog(modal);
    },
  })));
  toolbar.classList.add('template-encounter-tools');
  return pageHeader(title, null, {
    variant: 'claim-complex', trail: [
      { label: 'Denial Management', href: '#/playground?template=denial-management-queue' },
      { label: 'Denial Management Detail' },
    ],
    titleActions: [copy, stage],
    actions: claim.resolution !== 'Pending' && tag('Eligible for sample submission', 'green', { size: 'small' }),
    body: [toolbar, metadata],
  });
}

function letterText(claim) {
  return [
    'Sample appeal for encounter ' + claim.id,
    'To the ' + claim.payer + ' Review Team',
    'Please reconsider the denial of services for ' + claim.patient + ' on ' + claim.date + '.',
    'We have included the sample clinical documentation requested in the denial notice. Please review the enclosed records and advise on the revised determination.',
    'Billing Review Team',
  ];
}

export const claimDocumentExample = () => documentPreview('Medical records appeal letter', letterText({
  id: 'ENC-10482', payer: 'Medicare', patient: 'Sample Patient A', date: '2025-02-01',
}));

function packetDocument(name, type, locked = false) {
  return { name, type, include: true, locked, file: null };
}

function packet(state, claim) {
  state.documents ??= claim.resolution === 'Appeal letter' ? [
    packetDocument('Sample medical records.txt', 'Medical records', true),
    packetDocument('Sample operative report.txt', 'Operative report'),
    packetDocument('Sample explanation of benefits.txt', 'Explanation of benefits'),
  ] : [];
  return state.documents;
}

function downloadDocument(doc, claim) {
  downloadFile(doc.file || 'Synthetic sample document · ' + claim.id + '\n' + doc.type,
    doc.file?.type || 'text/plain', doc.name);
}

function packetList(state, claim) {
  const docs = packet(state, claim);
  return docs.length ? dataTable(['File name', 'Document type', 'Include for analysis', 'Action'], docs.map((doc) => [
    doc.name, doc.type || 'Uncategorized', doc.include ? 'Yes' : 'No',
    cell(button([icon('Download'), 'Download'], { size: 'sm', 'aria-label': 'Download ' + doc.name,
      onClick: () => downloadDocument(doc, claim),
    }), { kind: 'action' }),
  ]), { caption: 'Sample document packet', wrap: true }) : el('p', null, 'No documents in the sample packet.');
}

function packetEditor(state, claim) {
  const docs = packet(state, claim);
  const table = el('div', { class: 'template-document-table' });
  const updateTarget = el('div', null);
  const notice = el('p', { role: 'status' });
  function draw() {
    const body = docs.map((doc) => {
      const type = select(optionList('Choose document type', documentTypes), {
        value: doc.type, disabled: doc.locked, 'aria-label': 'Document type for ' + doc.name,
        onChange: ({ currentTarget }) => { doc.type = currentTarget.value; },
      });
      const include = toggle('Include ' + doc.name + ' in analysis', { disabled: doc.locked, checked: doc.include,
        onChange: ({ target }) => { doc.include = target.checked; } });
      const remove = button('Delete', { tone: 'link', size: 'sm', 'aria-label': 'Delete ' + doc.name, onClick: () => {
        docs.splice(docs.indexOf(doc), 1);
        notice.textContent = doc.name + ' removed.';
        draw();
        uploadSlot.querySelector('button')?.focus();
      } });
      const replace = button('Replace', { tone: 'link', size: 'sm', 'aria-label': 'Replace ' + doc.name, onClick: () => {
        const replacement = fileDropzone('Replacement for ' + doc.name, { sampleFile: 'Replacement sample.txt', onChange: (file) => {
          if (!file) return;
          Object.assign(doc, { file, name: file.name });
          updateTarget.replaceChildren();
          draw();
          uploadSlot.querySelector('button')?.focus();
        } });
        updateTarget.replaceChildren(replacement.element, button('Cancel replacement', { onClick: () => {
          updateTarget.replaceChildren();
          replace.focus();
        } }));
        replacement.element.querySelector('button')?.focus();
      } });
      return [doc.name, cell(type, { kind: 'input' }), cell(include, { kind: 'toggle' }),
        cell(actions(button([icon('Download'), 'Download'], { size: 'sm', 'aria-label': 'Download ' + doc.name, onClick: () => downloadDocument(doc, claim) }),
          doc.locked ? replace : remove), { kind: 'action' })];
    });
    table.replaceChildren(docs.length ? dataTable(['File name', 'Document type', 'Include for analysis', 'Actions'], body, {
      caption: 'Sample document packet',
    }) : el('p', null, 'No documents in the sample packet.'));
  }
  function makeUpload() {
    const fresh = fileDropzone('Supporting document', { sampleFile: 'Sample supporting document.txt', onChange: (file) => {
      if (!file) return;
      docs.push({ ...packetDocument(file.name, ''), file });
      notice.textContent = file.name + ' added to the sample packet.';
      draw();
      uploadSlot.replaceChildren(makeUpload());
      uploadSlot.querySelector('button')?.focus();
    } });
    return fresh.element;
  }
  const uploadSlot = el('div', null, makeUpload());
  draw();
  return el('div', { class: 'template-document-editor' }, uploadSlot, updateTarget, table, notice);
}

function correctedComparison(claim) {
  const recommendations = [
    ['Verify the patient surname', 'Compare the corrected demographic value with the sample record.'],
    ['Review the proposed modifier', 'Verify the proposed values against the supporting documentation before submission.'],
  ];
  const versions = [true, false].map((isNew) => ({
    title: isNew ? 'New' : 'Original',
    sections: [
      el('h4', null, 'Patient information'), facts([['Last name', isNew ? 'Sample-Rivera' : 'Sample']]),
      el('h4', null, 'Encounter'), facts([
        ['Box 22 · Resubmission code', isNew ? '07 · Corrected claim' : '01 · Original claim'],
        ['Original payer claim ID', isNew ? 'PAYER-' + claim.id : '—'],
      ]),
    ],
    charges: [
      ['99024', isNew ? el('span', { class: 'template-changed-value' }, '59, RT') : '—', '1', 'S42.402B', money.format(claim.charge)],
      ['20499', 'LT', '1', 'S52.032S', money.format(240)],
    ],
  }));
  return claimComparison(recommendations, versions);
}

export const comparisonExample = () => correctedComparison({ id: 'ENC-10482', charge: 620 });

function submissionActions(state, claim, feedback) {
  const practice = button([icon('Checkmark'), 'Approve submission'], { tone: 'neutral', disabled: Boolean(state.submitted),
    onClick: () => confirm('Approve sample submission', 'Sample submission approved') });
  const manual = button([icon('Checkmark'), 'Mark as manually submitted'], { tone: 'link', disabled: Boolean(state.submitted),
    onClick: () => confirm('Mark as manually submitted', 'Manually submitted') });
  function confirm(title, outcome) {
    const modal = popupWindow(title, 'This updates the sample encounter ' + claim.id + ' in this preview.', null, [
      button('Cancel', { onClick: () => modal.close() }),
      button('Confirm', { tone: 'neutral', onClick: () => {
        state.submitted = outcome;
        state.showSubmission?.(outcome);
        feedback.replaceChildren(alertBox(outcome, claim.id, 'success'));
        practice.disabled = manual.disabled = true;
        modal.close();
        feedback.focus();
      } }),
    ], { tone: 'info' });
    showDialog(modal);
  }
  return actions(manual, practice);
}

function pendingFiles(state) {
  state.required ??= {
    'Medical records': { file: null, skip: false },
    'Explanation of benefits': { file: null, skip: false },
  };
  const result = el('div', { role: 'status' });
  const fields = Object.entries(state.required).map(([label, data]) => {
    const zone = fileDropzone(label, { required: true, file: data.file, sampleFile: 'Sample ' + label.toLowerCase() + '.txt', onChange: (file) => {
      Object.assign(data, { file, skip: file ? false : data.skip });
      skip.querySelector('input').checked = data.skip;
      skip.querySelector('input').disabled = Boolean(file);
      state.requiredSaved = false;
      result.replaceChildren();
    } });
    const skip = checkboxLabel('Mark ' + label.toLowerCase() + ' as not on file', {
      checked: data.skip, disabled: Boolean(data.file), onChange: ({ target }) => {
        data.skip = target.checked;
        state.requiredSaved = false;
        zone.validate(data.skip || !state.requiredAttempted);
        result.replaceChildren();
      },
    });
    if (state.requiredAttempted) zone.validate(data.skip);
    return { zone, skip, data, label };
  });
  const confirm = button('Confirm', { tone: 'neutral', onClick: () => {
    state.requiredAttempted = true;
    const checks = fields.map(({ zone, data }) => zone.validate(data.skip));
    if (checks.every(Boolean)) {
      state.requiredSaved = true;
      result.replaceChildren(alertBox('Documentation reviewed', 'The sample documentation status is saved.', 'success'));
    } else {
      result.replaceChildren();
      fields[checks.indexOf(false)].zone.element.querySelector('button')?.focus();
    }
  } });
  if (state.requiredSaved) result.append(alertBox('Documentation reviewed', 'The sample documentation status is saved.', 'success'));
  return [fields.map(({ label, zone, skip }) => el('div', { class: 'template-required-document' },
    el('strong', null, label), zone.element, skip)), actions(confirm), result];
}

function reviewChanges(state, claim, initialOpen = false) {
  state.reviewOpen ??= initialOpen;
  const panel = el('div', { class: 'template-review-changes' });
  const target = el('div', { class: 'template-document-editor' });
  const feedback = el('div', { role: 'status' });
  const choices = claim.resolution === 'Pending' ? [['reanalyze', 'Add additional information to reanalyze the denial']] : [
    ['reanalyze', 'Reanalyze denial with additional information'],
    ...(claim.resolution === 'Appeal letter' ? [['packet', 'Edit the medical records packet']] : []),
    ['change', 'Change the denial reason or resolution'],
  ];
  const menu = el('div', { class: 'native-row' });
  const draft = state.packetDraft ??= { documents: packet(state, claim).map((doc) => ({ ...doc })) };
  function applyPacket() {
    state.documents = draft.documents.map((doc) => ({ ...doc }));
    state.refreshPacket?.();
  }
  const reveal = button('I want to make changes', { tone: 'link', 'aria-expanded': state.reviewOpen, onClick: () => {
    state.reviewOpen = true;
    draw();
    menu.querySelector('button')?.focus();
  } });
  const discard = button('Discard changes', { onClick: () => {
    draft.documents = packet(state, claim).map((doc) => ({ ...doc }));
    Object.assign(state, { reviewOpen: false, reviewMode: null, notes: '', suggestedReason: '', suggestedResolution: '', analysisSaved: false });
    draw();
    reveal.focus();
  } });
  function reviewMode() {
    if (!state.reviewMode) return [];
    if (state.reviewMode === 'packet') return [packetEditor(draft, claim), button('Save packet', {
      tone: 'neutral', onClick: () => { applyPacket(); feedback.replaceChildren(alertBox('Sample packet saved', 'The selected documents are ready for review.', 'success')); },
    })];
    const reason = select(optionList('Choose a denial reason', denialReasons), { value: state.suggestedReason,
      onChange: ({ currentTarget }) => { state.suggestedReason = currentTarget.value; } });
    if (state.reviewMode === 'change') {
      const resolution = select(optionList('Choose a resolution', resolutions), { value: state.suggestedResolution,
        onChange: ({ currentTarget }) => { state.suggestedResolution = currentTarget.value; } });
      return [field('Denial reason', reason), field('Resolution', resolution), actions(button('Save changes', { tone: 'neutral', onClick: () => {
        feedback.replaceChildren(state.suggestedReason || state.suggestedResolution
          ? alertBox('Sample changes saved', [state.suggestedReason, state.suggestedResolution].filter(Boolean).join(' · '), 'success')
          : alertBox('Choose a change', 'Select a denial reason or resolution.', 'error'));
      } }))];
    }
    return [
      claim.resolution === 'Pending' && field('Suggested denial reason', reason),
      field('Additional information for review', textarea(state.notes, (value) => { state.notes = value; })),
      packetEditor(draft, claim), actions(button([icon('Checkmark'), 'Reanalyze denial'], { tone: 'neutral', onClick: () => {
        applyPacket();
        state.analysisSaved = true;
        feedback.replaceChildren(alertBox('Sample reanalysis requested', 'Your review notes and selected files are staged for this preview.', 'success'));
      } })),
    ];
  }
  function draw() {
    menu.replaceChildren(...choices.map(([value, label], index) => chip(label, {
      size: 'small', selected: state.reviewMode === value, onChange: (selected) => {
        state.reviewMode = selected ? value : null;
        draw();
        menu.children[index].focus();
      },
    })));
    target.replaceChildren(...reviewMode());
    feedback.replaceChildren(state.analysisSaved ? alertBox('Sample reanalysis requested', 'Evidence is staged in this preview.', 'success') : []);
    panel.hidden = !state.reviewOpen;
    reveal.hidden = state.reviewOpen;
    reveal.setAttribute('aria-expanded', String(state.reviewOpen));
  }
  panel.append(el('h3', null, 'I want to'), menu, target, feedback, actions(discard));
  draw();
  return el('div', { class: 'template-review-edit' }, reveal, panel);
}

export function denialWorkflow(view, claim, state) {
  const pending = view === 'pending-resolution';
  const letter = view === 'medical-appeal';
  const outcome = el('div', { class: 'template-submission-status', tabIndex: -1, role: 'status' });
  if (state.submitted) outcome.append(alertBox(state.submitted, claim.id, 'success'));
  const edits = reviewChanges(state, claim);
  const note = tabs([
    { title: 'Review', content: el('p', null, 'Review the denial reason, recommended resolution, and supporting evidence for ' + claim.id + '.') },
    { title: 'Claim', content: facts([['Charge', money.format(claim.charge)], ['Denied charge', money.format(claim.denied)]]) },
    { title: 'Notes', content: el('p', null, 'This workflow uses synthetic claim data.') },
  ], { label: 'Denial context', style: 'button' });
  const letterContent = () => documentPreview('Medical records appeal letter', letterText(claim));
  const packetView = el('div', null);
  state.refreshPacket = () => packetView.replaceChildren(packetList(state, claim));
  const content = letter ? [
    tabs([
      { title: 'Appeal letter', content: letterContent() },
      { title: 'Medical records', content: packetView, onShow: state.refreshPacket },
    ], { label: 'Appeal packet' }),
    actions(button([icon('Download'), 'Download appeal draft'], { onClick: () => downloadFile(letterText(claim).join('\n\n'), 'text/plain', 'sample-appeal-' + claim.id + '.txt') })),
  ] : correctedComparison(claim);
  return el('div', { class: 'template-review-shell' }, el('aside', { class: 'template-review-context' }, note),
    el('section', { class: 'template-review-content', 'aria-label': 'Claim resolution' },
      resolutionSection('Denial reason: ' + claim.reason, el('p', null,
        'Review the documentation and claim history to confirm the sample denial reason.')),
      pending
        ? resolutionSection('Resolution: Pending', pendingFiles(state), { open: true, tone: 'pending' })
        : [
          resolutionSection('Resolution: ' + claim.resolution, el('p', null, letter
            ? 'Prepare supporting records and confirm the appeal packet.'
            : 'Review the proposed corrections and compare them with the original claim.')),
          resolutionSection('Resolution content: ' + claim.resolution, content, { open: true, tone: 'review' }),
          submissionActions(state, claim, outcome), outcome,
        ],
      edits));
}
