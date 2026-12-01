import { button, el } from '../lib/dom.js';
import { showDialog } from './ui/dialog.js';
import { uploadFile, uploadFileWindow } from './ui/file-upload.js';

function sampleFiles() {
  const pixels = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGPQdTgNAAHWATkhJHxtAAAAAElFTkSuQmCC'), (byte) => byte.charCodeAt(0));
  return [
    new File(['Synthetic claim review example.\nReview the sample remittance before submitting the appeal.\n'],
      'Sample review document.txt', { type: 'text/plain' }),
    new File([pixels], 'Sample image.png', { type: 'image/png' }),
  ];
}

function removableFile(file, state, onRemove, withIcon = true) {
  const card = uploadFile(file, { state, withIcon, loaded: Math.round(file.size / 2), onRemove: () => {
    card.remove();
    onRemove?.();
  } });
  return card;
}

export function fileUploadExample(state = 'Attached', withIcon = true) {
  const files = sampleFiles();
  const status = el('span', { role: 'status' });
  const shown = ['Disabled', 'Failed'].includes(state) ? files.slice(0, 1) : files;
  return el('div', { class: 'specimen-stack' }, shown.map((file) =>
    removableFile(file, state.toLowerCase(), () => { status.textContent = file.name + ' removed.'; }, withIcon)), status);
}

export function uploadWindowExample(state, withIcon = true) {
  const result = el('div', null);
  const status = el('span', { role: 'status' });
  const open = button('Upload file', { tone: 'solid', onClick: () => showDialog(uploadFileWindow({
    sampleFile: 'Sample supporting document.txt', withIcon,
    onAttach: (file) => {
      status.textContent = file.name + ' attached.';
      result.replaceChildren(removableFile(file, 'attached', () => {
        status.textContent = file.name + ' removed.';
        open.focus();
      }, withIcon));
    },
  })) });
  if (state === 'Open') {
    const modal = uploadFileWindow({ sampleFile: 'Sample supporting document.txt', withIcon });
    modal.open = true;
    return modal;
  }
  return el('div', { class: 'specimen-stack' }, el('div', { class: 'native-row' }, open), result, status);
}
