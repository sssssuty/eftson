import { button, downloadBlob, el } from '../../lib/dom.js';
import { icon } from './icon.js';

const outcomes = {
  uploading: ['Uploading', 'Spinner'],
  complete: ['Complete', 'Circle-check'],
  failed: ['Failed', 'archive-x'],
};

function formatSize(bytes) {
  return bytes < 1024 ? bytes + ' B' : Math.round(bytes / 1024) + ' KB';
}

export function uploadFile(file, { state = 'attached', loaded = 0, onRemove, withIcon = true } = {}) {
  const outcome = outcomes[state];
  const bytes = state === 'complete' ? file.size : Math.min(file.size, Math.max(0, loaded));
  const isImage = file.type.startsWith('image/');
  const disabled = state === 'disabled';
  const canManage = ['attached', 'failed', 'disabled'].includes(state);
  return el('article', { class: 'youlify-upload-file', 'data-upload-state': state, 'aria-label': file.name },
    withIcon && el('span', { class: 'youlify-upload-file-icon' }, icon(isImage ? 'image' : 'file-text', { size: 16 })),
    el('div', { class: 'youlify-upload-file-copy' },
      el('span', { class: 'youlify-upload-file-name' }, file.name),
      el('small', null, outcome ? formatSize(bytes) + ' of ' + formatSize(file.size) : formatSize(file.size))),
    el('div', { class: 'youlify-upload-file-actions' },
      outcome && el('span', { class: 'youlify-upload-file-status' }, icon(outcome[1], { size: 16 }), outcome[0]),
      canManage && button(icon('Download', { size: 16 }), {
        tone: 'text', size: 'md', class: 'is-icon-only', disabled, 'aria-label': 'Download ' + file.name,
        onClick: () => downloadBlob(file, file.name),
      }),
      canManage && button(icon('Trash', { size: 16 }), {
        tone: 'text', size: 'md', class: 'is-icon-only', disabled: disabled || !onRemove,
        'aria-label': 'Remove ' + file.name, onClick: onRemove,
      })),
    outcome && el('progress', { class: 'youlify-upload-file-progress', value: bytes, max: file.size || 1,
      'aria-label': 'Upload progress for ' + file.name }));
}
