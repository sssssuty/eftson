import { button, el } from '../../lib/dom.js';
import { icon } from './icon.js';
import { alertIcon } from './feedback.js';

export function dialog(title, body, className = '') {
  const modal = el('dialog', { class: 'native-dialog ' + className, 'aria-label': title },
    el('header', null, el('h2', null, title), button(icon('close'), {
      tone: 'text', class: 'is-icon-only', 'aria-label': 'Close dialog', onClick: () => modal.close(),
    })), body);
  return handleDismissal(modal);
}

function handleDismissal(modal) {
  modal.addEventListener('close', () => modal.remove());
  modal.addEventListener('click', (event) => {
    if (event.target !== modal) return;
    const { left, right, top, bottom } = modal.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close();
  });
  return modal;
}

// Warning popup 2474:5702. Form content can expand the shell vertically.
export function popupWindow(title, description, content, actions, { tone = 'warning', side = false, inline = false } = {}) {
  const top = el('header', { role: tone === 'loading' ? 'status' : null },
    tone && alertIcon(tone), title && el('h2', null, title), description && el('p', null, description));
  const popup = el(inline ? 'section' : 'dialog', {
    class: 'youlify-popup-window' + (inline ? ' is-inline' : ' native-dialog') + (side ? ' is-side' : '')
      + (tone === 'loading' ? ' is-loading' : ''),
    'aria-label': title,
  }, top, content, actions && el('footer', { class: 'youlify-popup-actions' }, actions));
  return inline ? popup : handleDismissal(popup);
}

export function showDialog(modal) {
  document.body.append(modal);
  modal.showModal();
  return modal;
}
