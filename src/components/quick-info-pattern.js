import { quickInfoAppealFile } from '../data/quick-info.js';
import { button, downloadBlob, el, field } from '../lib/dom.js';
import { dialog, showDialog } from './ui/dialog.js';
import { iconOnlyButton } from './ui/icon-only-button.js';
import { selectionInput } from './ui/input-elements.js';
import { messageBox } from './ui/message-box.js';
import { card, displayFormText } from './ui/surfaces.js';
import { tabs } from './ui/tabs.js';
import { uploadFile } from './ui/file-upload.js';
import { fileDropzone } from './ui/workspace.js';

const physicianNote = 'The patient returned for a postoperative review. The incision is healing well and pain has improved. Continue the home exercise plan and schedule a follow-up in two weeks.';
const appealName = 'PatientLastName_Appeal_Packet_Sample.pdf';
const activity = [
  { title: 'Appeal Letter Submission Failed', date: '11/04/2026', tone: 'error' },
  { title: 'Appeal Letter Sent', date: '11/03/2026', detail: 'Sent via payer portal', actor: 'System', file: true, tone: 'success' },
  { title: 'Appeal Letter Generated', date: '11/03/2026', actor: 'System', file: true },
  { title: 'Claim Assigned to Jordan Lee', date: '11/02/2026', actor: 'System' },
  { title: 'Claim Routed to Denial Management Queue', date: '11/02/2026', detail: 'Resolution: Appeal Letter\nDenial reason: Missing documentation', actor: 'System', tone: 'error' },
  { title: 'Service Type Updated to Surgery', date: '10/29/2026', actor: 'System' },
  { title: 'Claim Retrieved', date: '10/28/2026', detail: 'Primary claim · Original', actor: 'System' },
  { title: 'ERA Received', date: '10/27/2026', actor: 'System' },
];

function textAction(label, onClick, attributes = {}) {
  return button(label, { tone: 'link', size: 'sm', class: 'quick-info-text-action', onClick, ...attributes });
}

function infoDialog(title, ...content) {
  return showDialog(dialog(title, el('div', { class: 'dialog-body quick-info-dialog' }, content)));
}

function divider() {
  return el('hr', { class: 'youlify-divider youlify-divider-tertiary' });
}

function readMore(preview, remainder) {
  const action = textAction('Read More', () => {
    const open = action.getAttribute('aria-expanded') === 'true';
    action.setAttribute('aria-expanded', String(!open));
    action.textContent = open ? 'Read More' : 'Read Less';
    if (preview) preview.hidden = !open;
    remainder.hidden = open;
  }, { 'aria-expanded': false });
  remainder.hidden = true;
  return [preview, remainder, action];
}

function clinicalDocuments() {
  const groups = ['Operative Report', 'Hospital Consult Note', 'Hospital Consult Note'];
  const files = groups.map((group) => [
    { title: '10/23/2024 Jane Doe Op Notes', text: `Sample ${group.toLowerCase()} from the initial surgical review.` },
    { title: '10/25/2024 Op Notes', text: `Sample ${group.toLowerCase()} from the follow-up review.` },
  ]);
  const records = el('dl', { class: 'quick-info-fields' });
  const feedback = el('div', { role: 'status', class: 'quick-info-feedback' });

  function refresh() {
    records.replaceChildren(...groups.map((group, index) => displayFormText(group,
      el('div', { class: 'quick-info-document-links' }, files[index].map(({ title, text, file }) =>
        textAction(title, () => infoDialog(title, text && el('p', null, text),
          file && uploadFile(file, { variant: 'compact-download' }))))), { size: 'medium' })));
  }

  function manage(replace) {
    const group = selectionInput(groups.map((name, index) => ({ label: `${name}${index > 0 ? ` (${index})` : ''}`, value: String(index) })),
      { label: 'Document group', value: '0' });
    const picker = replace && selectionInput(groups.flatMap((name, index) => files[index].map(({ title }, position) => ({
      label: `${name} ${index + 1} · ${title}`, value: `${index}:${position}`,
    }))), { label: 'Document to replace', value: '0:0' });
    let selectedFile;
    const dropzone = fileDropzone('Clinical document', { required: true, sampleFile: 'Sample clinical document.txt',
      onChange: (file) => { selectedFile = file; } });
    const title = replace ? 'Replace Document' : 'Upload Document';
    const modal = infoDialog(title, replace ? field('Document to replace', picker) : field('Document group', group),
      dropzone.element, button(title, { tone: 'solid', onClick: () => {
        if (!dropzone.validate()) return;
        const [groupIndex, position] = replace ? picker.value.split(':').map(Number) : [Number(group.value)];
        const entry = { title: selectedFile.name, file: selectedFile };
        if (replace) files[groupIndex][position] = entry;
        else files[groupIndex].push(entry);
        refresh();
        feedback.textContent = `${selectedFile.name} ${replace ? 'replaced.' : 'added.'}`;
        modal.close();
      } }));
  }

  refresh();
  return el('section', { class: 'quick-info-section' },
    el('div', { class: 'quick-info-section-header' }, el('h4', null, 'Clinical Documentation'),
      el('div', { class: 'native-row' }, iconOnlyButton('Replace', { label: 'Replace clinical document', onClick: () => manage(true) }),
        iconOnlyButton('Upload', { label: 'Upload clinical document', onClick: () => manage(false) }))),
    records, feedback);
}

function servicePanel() {
  const section = (title, ...body) => el('section', { class: 'quick-info-section' }, el('h4', null, title), body);
  return el('div', { class: 'quick-info-service' },
    section('Service Type', el('p', { class: 'youlify-type-label-small-medium' }, 'Surgery')), divider(),
    section('Surgeries', textAction('DOS 10/01/2024', () => infoDialog('Surgery Details',
      el('dl', { class: 'quick-info-fields' }, displayFormText('Date of Service', '10/01/2024', { size: 'medium' }),
        displayFormText('Service Type', 'Surgery', { size: 'medium' }))))), divider(),
    section('Physician Notes', readMore(el('p', { class: 'quick-info-note-preview' }, physicianNote), el('p', null, physicianNote))), divider(),
    clinicalDocuments(), divider(),
    section('Facility', el('dl', { class: 'quick-info-fields' },
      displayFormText('Facility Name', 'Ortho Pod Practice', { size: 'medium' }),
      displayFormText('Code', '21', { size: 'medium' }),
      displayFormText('Hospital Admission Date', el('div', null, 'Admission: 10/23/24', el('br'), 'Discharge: 10/24/24'), { size: 'medium' })),
    readMore(null, el('dl', { class: 'quick-info-fields' },
      displayFormText('Place of Service', 'Inpatient hospital', { size: 'medium' })))));
}

function activityList() {
  return el('ol', { class: 'quick-info-events' }, activity.map(({ title, date, detail, actor, file, tone }) =>
    el('li', null, el('p', { class: 'quick-info-event-title', 'data-tone': tone }, title),
      el('p', { class: 'quick-info-event-meta' }, [detail, [date, actor].filter(Boolean).join(' · ')].filter(Boolean).join('\n')),
      file && textAction(appealName, () => { const document = quickInfoAppealFile(); downloadBlob(document, document.name); }, { 'data-kind': 'download' }))));
}

function claimPanel() {
  return el('div', { class: 'quick-info-claim' }, activityList(),
    button('View Activity Details', { onClick: () => infoDialog('Activity Details', activityList()) }));
}

function notesPanel(empty) {
  const history = el('ol', { class: 'quick-info-notes-list', 'aria-label': 'Notes' });
  const feedback = el('span', { class: 'quick-info-feedback', role: 'status' });
  const dated = new Intl.DateTimeFormat('en-US', { dateStyle: 'short', timeStyle: 'short' });
  function note(author, stamp, text, files = []) {
    return el('li', null, el('div', { class: 'quick-info-note-meta' }, el('span', null, author), el('span', null, stamp)),
      text && el('p', null, text), files.map((file) => uploadFile(file, { variant: 'compact-download' })));
  }
  if (!empty) history.append(
    note('Alex Lee', '11/04/2026 11:47 AM', 'Reviewed the payer response and confirmed that the appeal packet includes the operative report.'),
    note('Alex Lee', '11/02/2026 10:21 AM', 'Added the appeal packet and remittance notes for the next reviewer.', [
      quickInfoAppealFile(), new File(['Synthetic remittance notes for the Quick Info example.'], 'ClearingHouse_ExamplePractice_Remittance.txt', { type: 'text/plain' }),
    ]));
  const composer = messageBox({ label: 'Add note', sendLabel: 'Add Note', textareaAttributes: { placeholder: 'Add note here…' },
    onSend: (value, attachment) => {
      history.prepend(note('You', dated.format(new Date()), value.trim(), attachment ? [attachment] : []));
      feedback.textContent = `Note added. ${history.children.length} ${history.children.length === 1 ? 'note' : 'notes'}.`;
    } });
  composer.firstElementChild.classList.add('youlify-shadow-small');
  return el('div', { class: 'quick-info-notes' }, history, composer, feedback);
}

export function quickInfoPattern({ emptyNotes = false, initialTab = emptyNotes ? 'Notes' : 'Service' } = {}) {
  const content = tabs([
    { title: 'Service', glyph: null, content: servicePanel() },
    { title: 'Claim', glyph: null, content: claimPanel() },
    { title: 'Notes', glyph: null, content: notesPanel(emptyNotes) },
  ], { label: 'Quick Info', selectedIndex: ['Service', 'Claim', 'Notes'].indexOf(initialTab) });
  const panel = card('Quick Info', content);
  panel.classList.add('quick-info-panel');
  return panel;
}
