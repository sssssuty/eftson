import { button, el } from '../../lib/dom.js';
import { dateButton } from './date-button.js';
import { alertIcon } from './feedback.js';
import { icon } from './icon.js';
import { selectionInput, shortTextInput } from './input-elements.js';

export function navigationSectionLabel(label) {
  return el('span', {
    class: 'youlify-navigation-section-label youlify-type-label-small-medium youlify-text-gray-500',
  }, label);
}

export function breadcrumbs(items, { preview = false } = {}) {
  return el('nav', { class: 'youlify-breadcrumbs', 'aria-label': 'Breadcrumb' }, items.flatMap(({ label, href, current = !href }, index) => [
    index > 0 && el('span', { class: 'youlify-breadcrumb-slash', 'aria-hidden': true }, '/'),
    el(href && !preview ? 'a' : 'span', {
      href: preview ? null : href, class: 'youlify-breadcrumb-item' + (href || (preview && !current) ? '' : ' is-active'),
      'aria-current': current ? 'page' : null,
    }, label),
  ]));
}

export function pageHeader(title, description, {
  heading = 'h1', trail, preview = false, titleActions, summary, actions, descriptionAside, body, navigation, variant = 'landing',
} = {}) {
  const copy = el('div', { class: 'youlify-page-header-copy' },
    titleActions || summary
      ? el('div', { class: 'youlify-page-header-title-row' },
        el('div', { class: 'youlify-page-header-title' }, el(heading, null, title), titleActions), summary)
      : el(heading, null, title),
    (description || descriptionAside) && el('div', { class: 'youlify-page-header-description' },
      description && el('p', null, description), descriptionAside));
  return el('header', { class: 'youlify-page-header is-' + variant },
    trail && breadcrumbs(trail, { preview }),
    el('div', { class: 'youlify-page-header-row' }, copy, actions), body, navigation);
}

export function productFooter(primary, secondary) {
  return el('footer', { class: 'youlify-product-footer' }, el('span', null, primary), el('small', null, secondary));
}

export function displayFormText(label, value, { size = 'large', action, light = false } = {}) {
  const stacked = action && value != null;
  return el('div', { class: 'youlify-display-form-text is-' + size + (light ? ' is-light' : '') + (stacked ? ' has-stacked-action' : '') },
    el('dt', null, label), el('dd', null, stacked ? el('span', null, value) : value, action));
}

export function card(title, content, { heading = 'h3', href } = {}) {
  return el(href ? 'a' : 'article', { class: 'youlify-information-card', href }, el(heading, null, title), content);
}

export function informationCard(title, entries) {
  return card(title, el('dl', null, entries.map(([label, value]) => displayFormText(label, value))));
}

export function steps(labels, { current = 0, label } = {}) {
  return el('ol', { class: 'sample-steps', role: 'list', 'aria-label': label }, labels.map((name, index) =>
    el('li', { class: 'youlify-step', 'aria-current': index === current ? 'step' : null },
      alertIcon(index === current ? 'step-active' : 'step-inactive', undefined, { number: index + 1 }), name)));
}

export function warningBanner(message, trailing) {
  return el('div', { class: 'youlify-warning-banner' },
    el('div', { class: 'youlify-warning-content' }, icon('Warning'), el('p', null, message)), trailing);
}

export function tooltip(description, { direction = 'up-left' } = {}) {
  return el('span', { class: 'youlify-tooltip-text', 'data-pointer': direction }, description);
}

export function pagination({ total, onChange, page = 1, sizes = [10, 25, 50] }) {
  let perPage = sizes[0];
  const count = () => Math.max(1, Math.ceil(total / perPage));
  let active = Math.min(count(), Math.max(1, page));
  const shown = el('span', { role: 'status', class: 'youlify-pagination-pages' });
  const previous = button(icon('chevronLeft', { size: 16 }), {
    tone: 'text', class: 'is-icon-only', 'aria-label': 'Previous page', onClick: () => go(active - 1),
  });
  const next = button(icon('chevronRight', { size: 16 }), {
    tone: 'text', class: 'is-icon-only', 'aria-label': 'Next page', onClick: () => go(active + 1),
  });
  const goTo = shortTextInput({ label: 'Go to page', value: String(active), inputMode: 'numeric' });
  goTo.classList.add('youlify-pagination-entry');
  goTo.addEventListener('change', commitPageEntry);
  goTo.addEventListener('blur', commitPageEntry);
  goTo.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    commitPageEntry();
  });
  const limit = selectionInput(sizes.map(String), { label: 'Showing per page', value: String(perPage) });
  limit.addEventListener('change', () => {
    perPage = Number(limit.value);
    go(1);
  });
  function commitPageEntry() {
    const value = goTo.value.trim();
    if (/^\d+$/.test(value) && Number(value) !== active) go(Number(value));
    else goTo.value = String(active);
  }
  function draw() {
    const pageCount = count();
    const start = Math.max(1, Math.min(active - 1, pageCount - 2));
    const visible = Array.from({ length: Math.min(3, pageCount) }, (_, index) => start + index);
    shown.setAttribute('aria-label', 'Page ' + active + ' of ' + pageCount);
    shown.replaceChildren(...visible.map((page) => dateButton(String(page), {
      label: 'Page ' + page,
      'aria-current': page === active ? 'page' : 'false',
      onClick: () => go(page),
    })));
    goTo.value = String(active);
    previous.disabled = active === 1;
    next.disabled = active === pageCount;
  }
  function go(page) {
    active = Math.min(count(), Math.max(1, Math.floor(page || 1)));
    draw();
    onChange?.(active, perPage);
  }
  draw();
  return el('nav', { class: 'youlify-pagination', 'aria-label': 'Pagination' },
    el('div', { class: 'youlify-pagination-field' }, el('span', null, 'Showing per page'), limit),
    el('div', { class: 'youlify-pagination-actions' }, previous, shown, next),
    el('div', { class: 'youlify-pagination-field' }, el('span', null, 'Go to page'), goTo));
}
