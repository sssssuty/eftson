import { button, el } from '../../lib/dom.js';
import { dataTable } from './data-table.js';
import { icon } from './icon.js';
import { response } from './input-feedback.js';

export function productSidebar(groups, { condensed = false, label = 'Product navigation' } = {}) {
  const rail = el('nav', { class: 'youlify-product-sidebar', 'aria-label': label });
  const canCondense = groups.every(({ items }) => items.every(({ glyph }) => glyph));
  const toggle = canCondense && button(icon('layout-panel-left'), {
    tone: 'text', size: 'sm', 'aria-label': 'Expand navigation', 'aria-expanded': false,
    onClick: () => setCondensed(!rail.classList.contains('is-condensed')),
  });
  function setCondensed(value) {
    rail.classList.toggle('is-condensed', value);
    toggle.setAttribute('aria-expanded', String(!value));
    toggle.setAttribute('aria-label', value ? 'Expand navigation' : 'Collapse navigation');
  }
  rail.append(el('div', { class: 'youlify-product-sidebar-head' },
    el('span', { class: 'youlify-product-sidebar-brand', 'aria-label': 'Youlify', role: 'img' }), toggle));
  for (const { title, items } of groups) {
    const section = el('div', { class: 'youlify-product-sidebar-group' }, el('p', null, title));
    const list = el('ul', null, items.map(({ label, glyph, href, current, onClick }) => {
      const control = button([glyph && icon(glyph), el('span', null, label)], {
        tone: 'text', size: 'sm', href, onClick, 'aria-label': label,
        'aria-current': current ? 'page' : null, title: label,
      });
      return el('li', null, control);
    }));
    section.append(list);
    rail.append(section);
  }
  if (canCondense) setCondensed(condensed);
  return rail;
}

export function resolutionSection(title, content, { open = false, tone = 'default' } = {}) {
  return el('details', { class: 'youlify-resolution-section is-' + tone, open },
    el('summary', null, el('span', null, title), icon('chevronRight')),
    el('div', { class: 'youlify-resolution-body' }, content));
}

const maxBytes = 10 * 1024 * 1024;
const allowedFile = /\.(pdf|png|jpe?g|txt)$/i;

export function fileDropzone(label, { file = null, onChange, required = false, disabled = false, sampleFile, withIcon = true } = {}) {
  const input = el('input', { type: 'file', accept: '.pdf,.png,.jpg,.jpeg,.txt', hidden: true, disabled,
    onChange: () => {
      if (input.files.length) setFile(input.files[0]);
      input.value = '';
    },
  });
  const feedback = el('div', { class: 'youlify-dropzone-feedback', role: 'status' });
  const clear = button('Remove file', { tone: 'link', size: 'sm', hidden: !file, disabled, onClick: () => setFile(null) });
  const choose = button(file ? 'Replace file' : 'Click to upload', {
    tone: 'link', size: 'md', 'aria-label': 'Choose ' + label, disabled, onClick: () => input.click(),
  });
  const drop = el('div', { class: 'youlify-file-dropzone-target' }, withIcon && icon('File'),
    el('strong', null, label), el('div', { class: 'youlify-file-dropzone-prompt' }, choose, ' or drag and drop'),
    el('small', null, 'Maximum file size 10 MB.'),
    sampleFile && button('Use sample file', { tone: 'link', size: 'sm', disabled, onClick: () =>
      setFile(new File(['Synthetic example for ' + label + '.'], sampleFile, { type: 'text/plain' })) }));
  const container = el('div', { class: 'youlify-file-dropzone' + (disabled ? ' is-disabled' : ''), 'data-state': file ? 'attached' : 'empty' },
    input, drop, feedback, clear);
  function show(message, tone) {
    feedback.replaceChildren(...(message ? [response(message, tone)] : []));
    container.dataset.state = tone === 'error' ? 'error' : file ? 'attached' : 'empty';
  }
  function setFile(next) {
    if (next && (!allowedFile.test(next.name) || next.size > maxBytes)) {
      show('Choose a PDF, image, or text file up to 10 MB.', 'error');
      return;
    }
    file = next;
    clear.hidden = !file;
    choose.textContent = file ? 'Replace file' : 'Click to upload';
    show(file?.name, 'success');
    onChange?.(file);
  }
  if (!disabled) {
    drop.addEventListener('dragover', (event) => {
      event.preventDefault();
      drop.classList.add('is-dragging');
    });
    drop.addEventListener('dragleave', (event) => {
      if (!drop.contains(event.relatedTarget)) drop.classList.remove('is-dragging');
    });
    drop.addEventListener('drop', (event) => {
      event.preventDefault();
      drop.classList.remove('is-dragging');
      if (event.dataTransfer.files.length) setFile(event.dataTransfer.files[0]);
    });
  }
  if (file) show(file.name, 'success');
  return { element: container, validate: (skip = false) => {
    if (required && !file && !skip) {
      show('Upload ' + label.toLowerCase() + ' or mark it as not on file.', 'error');
      return false;
    }
    show(file?.name, 'success');
    return true;
  } };
}

export function documentPreview(title, content) {
  return el('article', { class: 'youlify-document-preview', 'aria-label': title },
    el('h3', null, title), content.map((text) => el('p', null, text)));
}

export function claimComparison(recommendations, versions) {
  return el('div', { class: 'youlify-claim-comparison' },
    el('div', { class: 'youlify-claim-comparison-row' },
      el('h4', null, 'Recommendation'), el('ul', null, recommendations.map(([title, text]) =>
        el('li', null, el('strong', null, title), el('p', null, text))))),
    versions.map(({ title, sections, charges }) =>
      el('div', { class: 'youlify-claim-comparison-row' + (title === 'New' ? ' is-new' : '') },
        el('h4', null, title), el('div', { class: 'youlify-claim-comparison-fields' },
          sections, el('h4', null, 'Charges'),
          dataTable(['Procedure code', 'Modifier', 'Units', 'Diagnosis code', 'Line total charge'], charges, { wrap: true })))));
}
