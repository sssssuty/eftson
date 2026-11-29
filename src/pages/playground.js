import { dialog, showDialog } from '../components/ui/dialog.js';
import { checkbox } from '../components/ui/selection.js';
import { select } from '../components/ui/dropdown.js';
import { templates } from '../data/templates.js';
import { button, copyText, downloadJSON, el, field, input } from '../lib/dom.js';
import { exampleEdits, parseLocalEdit } from '../prototype/edits.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { makeRuntime, renderPrototype } from '../prototype/render.js';
import { exportReview } from '../prototype/share.js';
import { generationPrompt, makeSpec, validateSpec } from '../prototype/spec.js';

const storageKey = 'youlify-build.prototype.v1';
const format = (value) => JSON.stringify(value, null, 2);

function restorePrototype(params) {
  const template = params.get('template');
  const pattern = makePatternSpec(params.get('pattern'));
  if (pattern) return { spec: pattern, warning: '' };
  if (templates.some(({ id }) => id === template)) return { spec: makeSpec(template), warning: '' };
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) return { spec: validateSpec(JSON.parse(stored)), warning: '' };
  } catch {
    return { spec: makeSpec(), warning: 'The previous prototype could not be restored. A sample is open.' };
  }
  return { spec: makeSpec(), warning: '' };
}

export function playground(params) {
  const restored = restorePrototype(params);
  let spec = restored.spec;
  let runtime = makeRuntime();
  let past = [];
  let future = [];
  let tab = 'edit';
  let viewport = 'desktop';
  let dirty = false;
  let jsonDraft = format(spec);
  const messages = el('p', { class: 'workbench-message', role: 'status' }, restored.warning);
  const editor = el('div', { class: 'workbench-editor-body' });
  const preview = el('div', { class: 'workbench-preview' });
  const previewTitle = el('strong', null, 'Preview');

  function tell(message, error = false) {
    messages.textContent = message;
    messages.classList.toggle('is-error', error);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, format(spec));
      return '';
    } catch {
      return ' Local saving is unavailable. Export JSON to keep this version.';
    }
  }

  function setSpec(next) {
    if (next.template !== spec.template) runtime = makeRuntime();
    spec = next;
    dirty = false;
    jsonDraft = format(spec);
    templateSelect.value = spec.template;
    undo.disabled = past.length === 0;
    redo.disabled = future.length === 0;
    refreshPreview();
    refreshEditor();
    return save();
  }

  function commit(raw, message) {
    const next = validateSpec(raw);
    if (format(next) === format(spec)) {
      dirty = false;
      jsonDraft = format(spec);
      refreshEditor();
      tell('The prototype already has these settings.');
      return;
    }
    past = [...past.slice(-39), spec];
    future = [];
    tell(message + setSpec(next));
  }

  function whenNoDraft(action, fallback) {
    return (...args) => {
      if (dirty) {
        fallback?.();
        tell('Apply or discard your JSON edits before making another change.', true);
        return;
      }
      action(...args);
    };
  }

  const templateSelect = select(templates.map(({ name, id }) => ({ label: name, value: id })), {
    value: spec.template, 'aria-label': 'Template',
    onChange: whenNoDraft(() => commit(makeSpec(templateSelect.value), 'Template opened.'),
      () => { templateSelect.value = spec.template; }),
  });
  const undo = button('Undo', { size: 'sm', disabled: true, onClick: whenNoDraft(() => {
    const previous = past.pop();
    future.push(spec);
    tell('Change undone.' + setSpec(previous));
  }) });
  const redo = button('Redo', { size: 'sm', disabled: true, onClick: whenNoDraft(() => {
    const next = future.pop();
    past.push(spec);
    tell('Change restored.' + setSpec(next));
  }) });

  function refreshPreview() {
    preview.classList.toggle('phone', viewport === 'phone');
    previewTitle.textContent = viewport === 'phone' ? 'Phone preview' : 'Desktop preview';
    preview.replaceChildren(renderPrototype(spec, runtime));
  }

  function editPanel() {
    const brief = el('textarea', {
      class: 'native-control', rows: 4, required: true, maxLength: 400,
      placeholder: 'Add a CPT column',
    });
    const change = whenNoDraft(() => {
      try {
        commit(parseLocalEdit(brief.value, spec), 'Prototype updated.');
      } catch (error) {
        tell(error.message, true);
      }
    });
    const form = el('form', { class: 'workbench-form', onSubmit: (event) => {
      event.preventDefault();
      change();
    } }, field('Describe a change', brief), button('Apply change', { tone: 'solid', type: 'submit' }));
    const promptDialog = button('Copy generation prompt', {
      onClick: async () => {
        const prompt = generationPrompt(spec);
        if (await copyText(prompt)) {
          tell('Generation prompt copied. Add your brief in your coding assistant.');
          return;
        }
        const source = el('textarea', { class: 'native-control', value: prompt, readOnly: true, rows: 12, 'aria-label': 'Generation prompt' });
        showDialog(dialog('Generation prompt', el('div', { class: 'dialog-body' }, source)));
        source.select();
      },
    });
    return [
      form,
      el('div', { class: 'edit-examples' }, el('strong', null, 'Try an edit'),
        exampleEdits.map((label) => button(label, { tone: 'soft', size: 'sm', onClick: () => { brief.value = label; brief.focus(); } }))),
      el('div', { class: 'prompt-card' },
        el('p', null, 'For a full product brief, use a coding assistant to draft a prototype, then apply the returned JSON here.'),
        promptDialog),
    ];
  }

  function jsonPanel() {
    const source = el('textarea', {
      class: 'native-control spec-editor', value: jsonDraft, spellcheck: false,
      'aria-label': 'Prototype JSON', onInput: () => {
        jsonDraft = source.value;
        dirty = source.value !== format(spec);
      },
    });
    return [
      el('div', { class: 'workbench-json-actions' },
        button('Apply JSON', { tone: 'solid', onClick: () => {
          try {
            commit(JSON.parse(source.value), 'JSON applied.');
          } catch (error) {
            tell(error.message, true);
          }
        } }),
        button('Discard edits', { tone: 'text', onClick: () => {
          jsonDraft = format(spec);
          dirty = false;
          source.value = jsonDraft;
          tell('JSON edits discarded.');
        } })),
      source,
    ];
  }

  function appearancePanel() {
    const update = whenNoDraft((patch) => commit({ ...spec, appearance: { ...spec.appearance, ...patch } }, 'Appearance updated.'), refreshEditor);
    return el('div', { class: 'workbench-form' },
      field('Primary color', input({ type: 'color', value: spec.appearance.primary, onChange: ({ target }) => update({ primary: target.value }) })),
      field('Corner radius', select([2, 4, 6, 8].map((radius) => ({ label: radius + ' px', value: String(radius) })), {
        value: String(spec.appearance.radius), onChange: ({ target }) => update({ radius: Number(target.value) }),
      })),
      el('label', { class: 'native-row' }, checkbox({
        checked: spec.appearance.compact, onChange: ({ target }) => update({ compact: target.checked }),
      }), 'Compact density'));
  }

  const tabOptions = [['edit', 'Edit'], ['json', 'JSON'], ['appearance', 'Appearance']];
  const tabs = tabOptions.map(([id, label]) => button(label, { tone: 'text', size: 'sm', onClick: () => {
    tab = id;
    refreshEditor();
  } }));

  function refreshEditor() {
    tabs.forEach((control, index) => control.setAttribute('aria-pressed', String(tabOptions[index][0] === tab)));
    editor.replaceChildren(...(tab === 'json' ? jsonPanel() : tab === 'appearance' ? [appearancePanel()] : editPanel()));
  }

  const fileInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onChange: async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      if (file.size > 160000) throw new Error('Choose a prototype file under 160 KB.');
      commit(JSON.parse(await file.text()), 'Prototype opened.');
    } catch (error) {
      tell(error.message, true);
    } finally {
      fileInput.value = '';
    }
  } });
  const viewSelect = select([{ label: 'Desktop', value: 'desktop' }, { label: 'Phone', value: 'phone' }], {
    value: viewport, 'aria-label': 'Preview size',
    onChange: () => {
      viewport = viewSelect.value;
      preview.classList.toggle('phone', viewport === 'phone');
      previewTitle.textContent = viewport === 'phone' ? 'Phone preview' : 'Desktop preview';
    },
  });

  refreshEditor();
  refreshPreview();
  return el('article', { class: 'workbench-page' },
    el('header', { class: 'workbench-heading' }, el('div', null, el('h1', null, 'Playground'),
      el('p', null, 'Edit a prototype and test the workflow with sample data.')),
    el('div', { class: 'native-row' },
      fileInput,
      button('Open JSON', { onClick: whenNoDraft(() => fileInput.click()) }),
      button('Export JSON', { onClick: whenNoDraft(() => {
        downloadJSON(spec, spec.template + '-youlify-build.json');
        tell('Prototype JSON exported.');
      }) }),
      button('Export review HTML', { tone: 'solid', onClick: whenNoDraft(async () => {
        try {
          await exportReview(spec);
          tell('Interactive review file exported.');
        } catch (error) {
          tell(error.message, true);
        }
      }) }))),
    el('div', { class: 'workbench' },
      el('div', { class: 'workbench-toolbar' },
        el('div', { class: 'native-row' }, templateSelect, undo, redo),
        el('div', { class: 'native-row' }, viewSelect, button('Reset demo data', { tone: 'text', size: 'sm', onClick: () => {
          runtime = makeRuntime();
          refreshPreview();
          tell('Demo data reset.');
        } }))),
      el('div', { class: 'workbench-columns' },
        el('aside', { class: 'workbench-editor', 'aria-label': 'Prototype editor' },
          el('div', { class: 'workbench-tabs', role: 'group', 'aria-label': 'Editor mode' }, tabs), editor, messages),
        el('section', { class: 'workbench-stage', 'aria-label': 'Prototype preview' },
          el('div', { class: 'workbench-preview-label' }, previewTitle, el('span', null, 'Sample data')), preview))));
}
