import { button, downloadBlob, el } from '../../lib/dom.js';
import { icon } from './icon.js';
import { informationIconSymbol } from './feedback.js';
import { documentTypeGlyphs } from '../../data/document-type-icons.js';

const outcomes = {
  uploading: ['Uploading', 'Spinner'],
  complete: ['Complete', 'Circle-check'],
  failed: ['Failed', 'archive-x'],
};

const documentTypesByMime = new Map([
  ['application/msword', 'DOC'],
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'DOC'],
  ['application/edi-x12', 'EDI'], ['application/edifact', 'EDI'],
  ['image/jpeg', 'JPG'], ['application/pdf', 'PDF'], ['image/png', 'PNG'], ['text/plain', 'TXT'],
]);

function fileTypeGlyph(file) {
  const extension = file.name.match(/\.([^.]+)$/)?.[1].toUpperCase();
  if (extension === 'DOCX') return 'DOC';
  if (extension === 'JPEG') return 'JPG';
  if (Object.hasOwn(documentTypeGlyphs, extension)) return extension;
  return documentTypesByMime.get(file.type) ?? (file.type.startsWith('image/') ? 'image' : 'file-text');
}

function formatSize(bytes) {
  return bytes < 1024 ? bytes + ' B' : Math.round(bytes / 1024) + ' KB';
}

export function uploadFile(file, { state = 'attached', loaded = 0, onRemove, withIcon = true, variant = 'standard' } = {}) {
  const outcome = outcomes[state];
  const bytes = state === 'complete' ? file.size : Math.min(file.size, Math.max(0, loaded));
  const disabled = state === 'disabled';
  const canManage = ['attached', 'failed', 'disabled'].includes(state);
  const compact = variant === 'compact-download';
  return el('article', { class: 'youlify-upload-file' + (compact ? ' is-compact-download' : ''), 'data-upload-state': state, 'aria-label': file.name },
    withIcon && informationIconSymbol(fileTypeGlyph(file), { tone: compact ? 'blue' : 'neutral', size: compact ? 'small' : 'standard' }),
    el('div', { class: 'youlify-upload-file-copy' },
      el('span', { class: 'youlify-upload-file-name', title: compact ? file.name : null }, file.name),
      (!compact || outcome) && el('small', null, outcome ? formatSize(bytes) + ' of ' + formatSize(file.size) : formatSize(file.size))),
    el('div', { class: 'youlify-upload-file-actions' },
      outcome && el('span', { class: 'youlify-upload-file-status' }, icon(outcome[1], { size: 16 }), outcome[0]),
      (canManage || (compact && state === 'complete')) && button(icon('Download', { size: compact ? 12 : 16 }), {
        tone: 'text', size: compact ? 'sm' : 'md', class: 'is-icon-only', disabled, 'aria-label': 'Download ' + file.name,
        onClick: () => downloadBlob(file, file.name),
      }),
      canManage && !compact && button(icon('Trash', { size: 16 }), {
        tone: 'text', size: 'md', class: 'is-icon-only', disabled: disabled || !onRemove,
        'aria-label': 'Remove ' + file.name, onClick: onRemove,
      })),
    outcome && el('progress', { class: 'youlify-upload-file-progress', value: bytes, max: file.size || 1,
      'aria-label': 'Upload progress for ' + file.name }));
}
