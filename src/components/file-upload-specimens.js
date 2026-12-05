import { el } from '../lib/dom.js';
import { uploadFile } from './ui/file-upload.js';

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

export function fileUploadVariant(variant) {
  if (variant === 'Standard') return fileUploadExample();
  return uploadFile(sampleFiles()[0], { variant: 'compact-download' });
}
