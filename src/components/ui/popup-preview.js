import { button, el, field, input } from '../../lib/dom.js';
import { popupWindow, showDialog } from './dialog.js';
import { icon } from './icon.js';
import { response } from './input-feedback.js';

export function popupPanel(props, { inline, onConfirm } = {}) {
  const fields = props.fields?.map(({ label, kind, value, feedback }) => {
    const control = input({
      type: kind, value: value ?? '', required: true,
      ...(kind === 'number' && { min: 0, step: 'any' }),
    });
    return field(label, control, feedback && response(feedback, 'success'));
  });
  const content = props.content?.() || (fields?.length && el('div', { class: 'youlify-popup-fields is-input-popup' }, fields));
  const cancelLabel = props.suppliedActionsOnly ? props.cancelLabel : props.cancelLabel || 'Cancel';
  const confirmLabel = props.suppliedActionsOnly ? props.confirmLabel : props.confirmLabel || 'Confirm';
  const actions = props.variant !== 'loading' && (cancelLabel || confirmLabel) && [
    cancelLabel && button(cancelLabel, { onClick: inline ? undefined : () => panel.close() }),
    confirmLabel && button([icon('check'), confirmLabel], {
      tone: 'solid',
      onClick: inline ? undefined : () => {
        const invalid = panel.querySelector('input:invalid');
        if (invalid) {
          invalid.reportValidity();
          return;
        }
        onConfirm?.();
        panel.close();
      },
    }),
  ];
  const panel = popupWindow(props.title, props.description, content, actions, {
    tone: props.variant === 'input' ? null : props.variant, inline,
  });
  return panel;
}

export function popupSnapshot(props) {
  const panel = popupPanel(props, { inline: true });
  panel.inert = true;
  return panel;
}

export function popupPreview(props, { showExample = true, action } = {}) {
  const snapshot = showExample && popupSnapshot(props);
  if (action) return el('div', { class: 'popup-preview-control' }, snapshot, action);

  const feedback = el('p', { role: 'status', hidden: true });
  function announce(message) {
    feedback.textContent = message;
    feedback.hidden = false;
  }
  const open = button('Open Popup', { onClick: () => {
    feedback.hidden = true;
    const modal = showDialog(popupPanel(props, {
      onConfirm: () => announce(props.variant === 'input' ? 'Sample input confirmed.' : 'Sample action confirmed.'),
    }));
    if (props.variant === 'loading') {
      const timer = setTimeout(() => {
        if (!modal.open) return;
        modal.close();
        announce('Sample operation completed.');
      }, 3000);
      modal.addEventListener('close', () => clearTimeout(timer), { once: true });
    }
  } });
  return el('div', { class: 'popup-preview-control' }, snapshot, open, feedback);
}
