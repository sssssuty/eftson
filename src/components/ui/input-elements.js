import { button, el, input } from '../../lib/dom.js';
import { multiSelect, select } from './dropdown.js';
import { inputTag, status, categoryTag } from './feedback.js';
import { icon } from './icon.js';
import { characterCount, countCharacters, inlineFeedback, response } from './input-feedback.js';

export function selectionInput(options, { label, value = '', state } = {}) {
  const control = select([{ value: '', label: 'Please select', disabled: true }, ...options], {
    value, disabled: state === 'disabled', variant: 'input-element', trailingIcon: 'chevronRight',
    'aria-label': label, 'aria-invalid': state === 'error' ? true : null,
    'data-input-element': '', 'data-input-state': state,
  });
  control.classList.add('youlify-selection-input');
  return control;
}

export function shortTextInput({ label, value = '', state } = {}) {
  return input({
    class: 'youlify-short-text-input', type: 'text', placeholder: 'Please enter', value,
    disabled: state === 'disabled', 'aria-label': label,
    'aria-invalid': state === 'error' ? true : null, 'data-input-element': '', 'data-input-state': state,
  });
}

export function multiSelectionInput(options, { state, values = [], label = 'Select tags' } = {}) {
  const disabled = state === 'disabled';
  const selected = new Set(values);
  const tags = el('div', { class: 'youlify-input-tags' });
  const field = el('div', { class: 'youlify-multi-input', 'data-input-element': '', 'data-input-state': state,
    'aria-disabled': disabled ? true : null }, tags);
  const picker = disabled ? null : multiSelect(options, {
    anchor: field, label,
    onToggle: (value) => {
      if (!selected.delete(value)) selected.add(value);
      sync();
    },
  });
  function sync() {
    tags.replaceChildren(...[...selected].map((value) => inputTag(value, {
      disabled,
      onRemove: disabled ? undefined : () => {
        selected.delete(value);
        sync();
        picker.trigger.focus();
      },
    })));
    picker?.sync(selected);
  }
  sync();
  if (picker) field.append(picker.element);
  return field;
}

let feedbackSequence = 0;

export function textAreaInput({
  label, state, value = '', composer = false, feedback = false, textareaAttributes, onSend, allowAttachments = true,
} = {}) {
  const disabled = state === 'disabled';
  const textarea = el('textarea', {
    class: 'youlify-input-textarea', 'aria-label': label, placeholder: 'Please enter', value, disabled,
    ...textareaAttributes,
  });
  const surface = el('div', { class: 'youlify-textarea-input', 'data-input-element': '', 'data-input-state': state }, textarea);
  if (!composer) return surface;

  const attachment = input({ type: 'file', hidden: true, disabled });
  const filename = el('small', { class: 'youlify-attachment-name', role: 'status' });
  const attach = allowAttachments && button(icon('Paperclip', { size: 12 }), {
    tone: 'text', size: 'sm', class: 'is-icon-only', 'aria-label': 'Attach file', disabled,
    onClick: () => attachment.click(),
  });
  const message = el('div', { role: 'status', id: 'youlify-input-response-' + ++feedbackSequence });
  const limit = 40;
  const count = feedback ? characterCount(countCharacters(value), limit, { id: 'youlify-input-counter-' + feedbackSequence }) : null;
  if (count) textarea.setAttribute('aria-describedby', count.counter.id);
  function validate() {
    const length = countCharacters(textarea.value);
    const tooLong = feedback && length > limit;
    textarea.setAttribute('aria-invalid', String(tooLong));
    surface.toggleAttribute('data-invalid', tooLong);
    if (tooLong) {
      textarea.setAttribute('aria-errormessage', message.id);
      if (!message.firstElementChild?.classList.contains('is-error')) {
        message.replaceChildren(response('Use ' + limit + ' characters or fewer.', 'error'));
      }
    } else textarea.removeAttribute('aria-errormessage');
    count?.setCount(length);
    return !tooLong;
  }
  const send = button(icon('Send', { size: 12 }), {
    class: 'youlify-compose-send', 'aria-label': onSend ? 'Send Message' : 'Send preview message', disabled, onClick: () => {
    if (!validate()) {
      textarea.focus();
      return;
    }
    if (!textarea.value.trim() && !attachment.files.length) {
      textarea.focus();
      return;
    }
    if (onSend) {
      if (onSend(textarea.value) === false) return;
    } else {
      message.replaceChildren(response('Message added to the preview.', 'success'));
    }
    textarea.value = '';
    attachment.value = '';
    filename.textContent = '';
    validate();
    textarea.focus();
  } });
  textarea.addEventListener('keydown', (event) => {
    if (onSend && event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.isComposing) {
      event.preventDefault();
      send.click();
    }
  });
  textarea.addEventListener('input', () => { if (validate()) message.replaceChildren(); });
  attachment.addEventListener('change', () => { filename.textContent = attachment.files[0]?.name || ''; });
  surface.append(el('div', { class: 'youlify-compose-actions' }, attach, filename, send), attachment);
  if (feedback) validate();
  return el('div', { class: 'youlify-compose' }, surface, count ? inlineFeedback(message, count.counter) : message);
}

export function selectionTagOption(label, tone) {
  return { label, value: label, render: (disabled) => categoryTag(label, disabled ? 'gray' : tone, { size: 'small' }) };
}

export function selectionStatusOption(label, tone) {
  return { label, value: label, render: (disabled) => status(label, disabled ? 'archived' : tone) };
}
