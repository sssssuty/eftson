import { button, el, input } from '../../lib/dom.js';
import { icon } from './icon.js';
import { response } from './input-feedback.js';

export function messageBox({
  label = 'Message Box', state, value = '', textareaAttributes, onSend, allowAttachments = true,
} = {}) {
  const disabled = state === 'disabled';
  const editor = el('textarea', {
    class: 'youlify-message-box-editor', 'aria-label': label, placeholder: 'Please enter', value, disabled,
    ...textareaAttributes,
  });
  const attachment = allowAttachments ? input({ type: 'file', hidden: true, disabled }) : null;
  const filename = attachment && el('small', { class: 'youlify-attachment-name', role: 'status' });
  const attach = attachment && button(icon('Paperclip', { size: 12 }), {
    tone: 'text', size: 'sm', class: 'is-icon-only', 'aria-label': 'Attach file', disabled,
    onClick: () => attachment.click(),
  });
  const message = el('div', { role: 'status' });
  const send = button(icon('Send', { size: 12 }), {
    class: 'is-icon-only youlify-message-box-send', 'aria-label': onSend ? 'Send Message' : 'Send preview message', disabled,
    onClick: () => {
      if (!editor.value.trim() && !attachment?.files.length) {
        editor.focus();
        return;
      }
      if (onSend) {
        if (onSend(editor.value) === false) return;
      } else {
        message.replaceChildren(response('Message added to the preview.', 'success'));
      }
      editor.value = '';
      if (attachment) {
        attachment.value = '';
        filename.textContent = '';
      }
      editor.focus();
    },
  });
  editor.addEventListener('keydown', (event) => {
    if (onSend && event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.isComposing) {
      event.preventDefault();
      send.click();
    }
  });
  editor.addEventListener('input', () => message.replaceChildren());
  attachment?.addEventListener('change', () => { filename.textContent = attachment.files[0]?.name || ''; });
  return el('div', { class: 'youlify-message-box' },
    el('div', { class: 'youlify-message-box-surface', 'data-input-element': '', 'data-input-state': state },
      editor, el('div', { class: 'youlify-message-box-actions' }, attach, filename, send), attachment),
    message);
}
