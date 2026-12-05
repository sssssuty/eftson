import { el, input } from '../../lib/dom.js';
import { multiSelect, select } from './dropdown.js';
import { inputTag, status, categoryTag } from './feedback.js';

export function selectionInput(options, { label, value = '', state, required } = {}) {
  const control = select([{ value: '', label: 'Please select', disabled: true }, ...options], {
    value, required, disabled: state === 'disabled', variant: 'input-element', trailingIcon: 'chevronRight',
    'aria-label': label, 'aria-invalid': state === 'error' ? true : null,
    'data-input-element': '', 'data-input-state': state,
  });
  control.classList.add('youlify-selection-input');
  return control;
}

export function shortTextInput({ label, value = '', state, inputMode, type = 'text', placeholder = 'Please enter' } = {}) {
  return input({
    class: 'youlify-short-text-input', type, placeholder, value, inputMode,
    disabled: state === 'disabled', 'aria-label': label,
    'aria-invalid': state === 'error' ? true : null, 'data-input-element': '', 'data-input-state': state,
  });
}

export function multiSelectionInput(options, { state, values = [], label = 'Select tags', onChange } = {}) {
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
      onChange?.([...selected]);
    },
  });
  function sync() {
    tags.replaceChildren(...[...selected].map((value) => inputTag(value, {
      disabled,
      onRemove: disabled ? undefined : () => {
        selected.delete(value);
        sync();
        onChange?.([...selected]);
        picker.trigger.focus();
      },
    })));
    picker?.sync(selected);
  }
  sync();
  if (picker) field.append(picker.element);
  return field;
}

export function textAreaInput({ label, state, value = '', textareaAttributes } = {}) {
  const disabled = state === 'disabled';
  const textarea = el('textarea', {
    class: 'youlify-input-textarea', 'aria-label': label, placeholder: 'Please enter', value, disabled,
    ...textareaAttributes,
  });
  return el('div', { class: 'youlify-textarea-input', 'data-input-element': '', 'data-input-state': state }, textarea);
}

export function selectionTagOption(label, tone) {
  return { label, value: label, render: (disabled) => categoryTag(label, disabled ? 'gray' : tone, { size: 'small' }) };
}

export function selectionStatusOption(label, tone) {
  return { label, value: label, render: (disabled) => status(label, disabled ? 'archived' : tone) };
}
