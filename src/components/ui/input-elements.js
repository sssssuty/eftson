import { button, el, input } from '../../lib/dom.js';
import { select } from './dropdown.js';
import { inputTag, status, tag } from './feedback.js';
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
  const picker = select([{ value: '', label: 'Please select', disabled: true }, ...options], {
    value: '', variant: 'input-element', trailingIcon: null, 'aria-label': label,
    onChange: () => {
      selected.add(picker.value);
      picker.value = '';
      sync();
      if (picker.hidden) tags.lastElementChild?.focus();
    },
  });
  function sync() {
    tags.replaceChildren(...[...selected].map((value) => inputTag(value, {
      onRemove: disabled ? undefined : () => {
        selected.delete(value);
        sync();
        picker.focus();
      },
    })));
    options.forEach((value) => picker.setOptionDisabled(value, selected.has(value)));
    picker.hidden = disabled || selected.size === options.length;
  }
  sync();
  return el('div', { class: 'youlify-multi-input', 'data-input-element': '', 'data-input-state': state,
    'aria-disabled': disabled ? true : null }, tags, picker);
}

let feedbackSequence = 0;

export function textAreaInput({ label, state, value = '', composer = false, feedback = false } = {}) {
  const disabled = state === 'disabled';
  const textarea = el('textarea', { class: 'youlify-input-textarea', 'aria-label': label, placeholder: 'Please enter', value, disabled });
  const surface = el('div', { class: 'youlify-textarea-input', 'data-input-element': '', 'data-input-state': state }, textarea);
  if (!composer) return surface;

  const attachment = input({ type: 'file', hidden: true, disabled });
  const filename = el('small', { class: 'youlify-attachment-name', role: 'status' });
  const attach = button(icon('Paperclip', { size: 12 }), { class: 'youlify-compose-attach', 'aria-label': 'Attach file', disabled,
    onClick: () => attachment.click() });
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
  const send = button(icon('Send', { size: 12 }), { class: 'youlify-compose-send', 'aria-label': 'Send preview message', disabled, onClick: () => {
    if (!validate()) {
      textarea.focus();
      return;
    }
    if (!textarea.value.trim() && !attachment.files.length) {
      textarea.focus();
      return;
    }
    message.replaceChildren(response('Message added to the preview.', 'success'));
    textarea.value = '';
    attachment.value = '';
    filename.textContent = '';
    validate();
    textarea.focus();
  } });
  textarea.addEventListener('input', () => { if (validate()) message.replaceChildren(); });
  attachment.addEventListener('change', () => { filename.textContent = attachment.files[0]?.name || ''; });
  surface.append(el('div', { class: 'youlify-compose-actions' }, attach, filename, send), attachment);
  if (feedback) validate();
  return el('div', { class: 'youlify-compose' }, surface, count ? inlineFeedback(message, count.counter) : message);
}

export function selectionTagOption(label, tone) {
  return { label, value: label, render: (disabled) => tag(label, disabled ? 'gray' : tone, { size: 'small' }) };
}

export function selectionStatusOption(label, tone) {
  return { label, value: label, render: (disabled) => status(label, disabled ? 'archived' : tone) };
}
