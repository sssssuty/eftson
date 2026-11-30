import { dialog, showDialog } from '../components/ui/dialog.js';
import { select } from '../components/ui/dropdown.js';
import { icon } from '../components/ui/icon.js';
import { response } from '../components/ui/input-feedback.js';
import { templates } from '../data/templates.js';
import { button, downloadJSON, el } from '../lib/dom.js';
import { applyPlaygroundBrief } from '../prototype/create.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { makeRuntime, renderPrototype } from '../prototype/render.js';
import { exportReview } from '../prototype/share.js';
import { makeSpec, validatePlaygroundSpec } from '../prototype/spec.js';

const storageKey = 'youlify-build.prototype.v1';

export function playground(params) {
  let spec = null;
  let runtime = makeRuntime();
  let past = [];
  let future = [];
  let saved = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // The composer also works with browser storage disabled.
  }

  const feedback = el('div', { class: 'playground-feedback', id: 'playground-feedback', role: 'status', hidden: true });
  function tell(text, tone = 'success') {
    feedback.replaceChildren(text ? response(text, tone) : null);
    feedback.hidden = !text;
  }
  const brief = el('textarea', {
    class: 'youlify-input-textarea', id: 'playground-brief', rows: 3, required: true, maxLength: 600,
    'aria-label': 'Prototype brief', 'aria-describedby': 'playground-guidance playground-feedback',
    placeholder: 'Build an underpaid claims dashboard so billing managers can find payment shortfalls by payer.',
    onKeyDown: (event) => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.isComposing) {
        event.preventDefault();
        composer.requestSubmit();
      }
    },
  });
  const composer = el('form', { class: 'playground-composer youlify-textarea-input', 'data-input-element': '',
    onSubmit: (event) => {
      event.preventDefault();
      try {
        const draft = applyPlaygroundBrief(brief.value, spec);
        commit(draft.spec, { newScreen: draft.newScreen });
        brief.value = '';
        tell('');
        previewHeading.focus({ preventScroll: true });
      } catch (error) {
        tell(error.message, 'error');
        brief.focus();
      }
    } },
  brief, el('div', { class: 'playground-composer-actions' },
    button([icon('Send', { size: 16 }), 'Build prototype'], { tone: 'solid', type: 'submit' })));

  const preview = el('div', { class: 'playground-preview' });
  const previewHeading = el('h2', { class: 'youlify-type-h6', tabIndex: -1 }, 'Preview');
  const view = select(['Desktop', 'Phone'], { 'aria-label': 'Preview size',
    onChange: () => preview.classList.toggle('is-phone', view.value === 'Phone') });
  const undo = button('Undo', { tone: 'text', size: 'sm', onClick: () => restoreVersion(past, future) });
  const redo = button('Redo', { tone: 'text', size: 'sm', onClick: () => restoreVersion(future, past) });
  const stage = el('section', { class: 'playground-stage', 'aria-label': 'Prototype preview', hidden: true },
    el('div', { class: 'playground-toolbar' }, previewHeading, el('div', { class: 'native-row' }, undo, redo, view,
      button('Reset sample data', { tone: 'text', size: 'sm', onClick: () => {
        runtime = makeRuntime();
        draw();
      } }))), preview);

  const resume = button('Resume saved prototype', { tone: 'text', hidden: !saved, onClick: () => {
    try {
      setSpec(validatePlaygroundSpec(JSON.parse(saved)));
      tell('');
      previewHeading.focus({ preventScroll: true });
    } catch (error) {
      tell(error.message, 'error');
    }
  } });

  const fileInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onChange: async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      if (file.size > 160000) throw new Error('Choose a prototype file under 160 KB.');
      commit(JSON.parse(await file.text()), { newScreen: true });
      tell('Prototype opened.');
    } catch (error) {
      tell(error.message, 'error');
    } finally {
      fileInput.value = '';
    }
  } });
  const fileActions = el('div', { class: 'native-row', hidden: true },
    button('Edit JSON', { onClick: () => {
      const source = el('textarea', { class: 'native-control', rows: 12, value: JSON.stringify(spec, null, 2), spellcheck: false,
        'aria-label': 'Prototype JSON' });
      const error = el('div', { role: 'status' });
      const modal = dialog('Edit prototype JSON', el('div', { class: 'dialog-body' }, source, error,
        button('Apply JSON', { tone: 'solid', onClick: () => {
          try {
            commit(JSON.parse(source.value));
            modal.close();
            tell('Prototype updated.');
          } catch (issue) {
            error.replaceChildren(response(issue.message, 'error'));
          }
        } })));
      showDialog(modal);
    } }),
    button('Export JSON', { onClick: () => downloadJSON(spec, spec.template + '-youlify-build.json') }),
    button('Export review HTML', { onClick: async () => {
      try {
        await exportReview(spec);
      } catch (error) {
        tell(error.message, 'error');
      }
    } }));
  const files = el('details', { class: 'playground-files' }, el('summary', null, 'Prototype files'),
    el('div', { class: 'native-row' }, fileInput, button('Open JSON', { onClick: () => fileInput.click() }), fileActions));

  function draw() {
    preview.replaceChildren(renderPrototype(spec, runtime));
  }

  function setSpec(next, { remember = true } = {}) {
    if (spec?.template !== next.template) runtime = makeRuntime();
    spec = next;
    stage.hidden = false;
    resume.hidden = true;
    fileActions.hidden = false;
    undo.disabled = past.length === 0;
    redo.disabled = future.length === 0;
    draw();
    try {
      if (remember) localStorage.setItem(storageKey, JSON.stringify(spec));
    } catch {
      // Export remains available when browser storage is disabled.
    }
  }

  function commit(raw, { newScreen = false } = {}) {
    const next = validatePlaygroundSpec(raw);
    if (JSON.stringify(spec) === JSON.stringify(next)) return;
    if (spec) past = [...past.slice(-39), spec];
    future = [];
    if (newScreen) runtime = makeRuntime();
    setSpec(next);
  }

  function restoreVersion(from, to) {
    const next = from.pop();
    if (!next) return;
    to.push(spec);
    setSpec(next);
    tell('');
  }

  try {
    const template = params.get('template');
    const initial = makePatternSpec(params.get('pattern')) || (templates.some(({ id }) => id === template) ? makeSpec(template, { claim: params.get('claim') }) : null);
    if (initial) setSpec(validatePlaygroundSpec(initial), { remember: false });
  } catch (error) {
    tell(error.message, 'error');
  }

  return el('article', { class: 'playground-page' },
    el('header', { class: 'playground-intro' }, el('h1', null, 'What do you want to build?'),
      el('p', { id: 'playground-guidance' }, 'Describe the screen, who uses it, and what they need to do. Prototypes use the Youlify Components catalog.'),
      composer, feedback, resume),
    stage, files);
}
