import { dialog, showDialog } from '../components/ui/dialog.js';
import { actionDropdown, select } from '../components/ui/dropdown.js';
import { icon } from '../components/ui/icon.js';
import { response } from '../components/ui/input-feedback.js';
import { templates } from '../data/templates.js';
import { uxWritingExamples, writingStyleHref } from '../data/writing-style.js';
import { button, downloadJSON, el, field } from '../lib/dom.js';
import { reviewPrototypeCopy } from '../prototype/copy-review.js';
import { applyPlaygroundBrief } from '../prototype/create.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { makeRuntime, renderPrototype } from '../prototype/render.js';
import { exportReview } from '../prototype/share.js';
import { componentUsageOptions, makeSpec, validatePlaygroundSpec } from '../prototype/spec.js';

const storageKey = 'youlify-build.prototype.v1';

export function playground(params) {
  const writingExample = uxWritingExamples.find(({ id }) => id === params.get('writing'));
  let showWritingExample = Boolean(writingExample);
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
  const writingStyle = select(['Strictly follows Youlify guideline'], { 'aria-label': 'UX Writing Style' });
  const componentUsage = select(componentUsageOptions, { 'aria-label': 'Component Usage', value: 'catalog' });
  const settings = el('div', { class: 'playground-settings' },
    field('UX Writing Style', writingStyle),
    field('Component Usage', componentUsage));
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
        const draft = applyPlaygroundBrief(brief.value, spec, componentUsage.value);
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
  const previewUsage = el('p', { class: 'playground-preview-usage youlify-type-label-small-medium' });
  const view = select(['Desktop', 'Phone'], { 'aria-label': 'Preview size',
    onChange: () => preview.classList.toggle('is-phone', view.value === 'Phone') });
  const undo = button('Undo', { tone: 'text', size: 'sm', onClick: () => restoreVersion(past, future) });
  const redo = button('Redo', { tone: 'text', size: 'sm', onClick: () => restoreVersion(future, past) });
  const download = actionDropdown('Download prototype', [
    { label: 'Download review HTML', onSelect: async () => {
      try {
        await exportReview(spec);
      } catch (error) {
        tell(error.message, 'error');
      }
    } },
    { label: 'Download JSON', onSelect: () => downloadJSON(spec, spec.template + '-youlify-build.json') },
  ]);
  download.hidden = true;
  const example = writingExample && el('aside', { class: 'playground-writing-example', 'aria-label': 'Writing style example' },
    el('div', null, el('h3', null, writingExample.name),
      el('p', null, writingExample.after), el('p', null, writingExample.try)),
    button('Back to Writing style', { href: writingStyleHref, size: 'sm' }));
  const stage = el('section', { class: 'playground-stage', 'aria-label': 'Prototype preview', hidden: true },
    el('div', { class: 'playground-toolbar' }, el('div', null, previewHeading, previewUsage), el('div', { class: 'native-row' }, undo, redo, view,
      button('Review copy', { tone: 'text', size: 'sm', onClick: showCopyReview }),
      button('Reset sample data', { tone: 'text', size: 'sm', onClick: () => {
        runtime = makeRuntime();
        draw();
      } }), download)), example, preview);

  function showCopyReview() {
    const findings = reviewPrototypeCopy(spec);
    const modal = dialog('Review prototype copy', el('div', { class: 'dialog-body' },
      el('p', null, 'This check reviews editable messages, labels, and headings for common wording issues.'),
      findings.length
        ? el('ul', { class: 'writing-copy-findings' }, findings.map(({ field, text, guidance }) =>
          el('li', null, el('strong', null, field), el('blockquote', null, text), el('p', null, guidance))))
        : el('p', null, 'No wording flags found. Check that the copy matches the audience and workflow state.'),
      el('div', { class: 'native-row' }, button('Read Writing style', { href: writingStyleHref }),
        button('Done', { tone: 'solid', onClick: () => modal.close() }))));
    showDialog(modal);
  }

  const resume = button('Resume saved prototype', { tone: 'text', hidden: !saved, onClick: () => {
    try {
      setSpec(validatePlaygroundSpec(JSON.parse(saved)));
      tell('');
      previewHeading.focus({ preventScroll: true });
    } catch (error) {
      tell(error.message, 'error');
    }
  } });

  function draw() {
    if (example) example.hidden = !showWritingExample;
    preview.replaceChildren(renderPrototype(spec, runtime));
  }

  function setSpec(next, { remember = true } = {}) {
    if (spec?.template !== next.template) runtime = makeRuntime();
    spec = next;
    componentUsage.value = spec.componentUsage ?? 'catalog';
    previewUsage.textContent = spec.componentUsage === 'atoms' ? 'Flexible composition with Youlify atoms' : 'Existing Youlify components';
    stage.hidden = false;
    resume.hidden = true;
    download.hidden = !remember;
    undo.disabled = past.length === 0;
    redo.disabled = future.length === 0;
    draw();
    try {
      if (remember) localStorage.setItem(storageKey, JSON.stringify(spec));
    } catch {
      // Export remains available when browser storage is disabled.
    }
  }

  function commit(next, { newScreen = false } = {}) {
    if (JSON.stringify(spec) === JSON.stringify(next)) {
      download.hidden = false;
      return;
    }
    if (newScreen) showWritingExample = false;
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
    const initial = makePatternSpec(writingExample?.pattern || params.get('pattern'))
      || (templates.some(({ id }) => id === template) ? makeSpec(template, { claim: params.get('claim') }) : null);
    if (initial) setSpec(validatePlaygroundSpec(initial), { remember: false });
  } catch (error) {
    tell(error.message, 'error');
  }

  return el('article', { class: 'playground-page' },
    el('header', { class: 'playground-intro' }, el('h1', null, 'What do you want to build?'),
      el('p', { id: 'playground-guidance' }, 'Describe the screen, who uses it, and what they need to do. For a new composition, name the Youlify atoms you want to use.'),
      settings, composer, feedback, el('div', { class: 'native-row' },
        button('Writing style', { href: writingStyleHref, tone: 'link', size: 'sm' }), resume)),
    stage);
}
