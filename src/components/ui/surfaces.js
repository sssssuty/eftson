import { button, el } from '../../lib/dom.js';
import { icon } from './icon.js';
import { select } from './dropdown.js';

export function navigationSectionLabel(label) {
  return el('span', {
    class: 'youlify-navigation-section-label youlify-type-label-small-medium youlify-text-gray-500',
  }, label);
}

export function breadcrumbs(items) {
  return el('nav', { class: 'youlify-breadcrumbs', 'aria-label': 'Breadcrumb' }, items.flatMap(({ label, href, current = !href }, index) => [
    index > 0 && el('span', { class: 'youlify-breadcrumb-slash', 'aria-hidden': true }, '/'),
    el(href ? 'a' : 'span', {
      href, class: 'youlify-breadcrumb-item' + (href ? '' : ' is-active'), 'aria-current': current ? 'page' : null,
    }, label),
  ]));
}

export function pageHeader(title, description, { heading = 'h1', trail, actions, variant = 'landing' } = {}) {
  return el('header', { class: 'youlify-page-header is-' + variant },
    trail && breadcrumbs(trail),
    el('div', { class: 'youlify-page-header-row' },
      el('div', { class: 'youlify-page-header-copy' }, el(heading, null, title), description && el('p', null, description)), actions));
}

export function productFooter(primary, secondary) {
  return el('footer', { class: 'youlify-product-footer' }, el('span', null, primary), el('small', null, secondary));
}

export function displayFormText(label, value, { size = 'large' } = {}) {
  return el('div', { class: 'youlify-display-form-text is-' + size },
    el('dt', null, label), el('dd', null, value));
}

export function informationCard(title, entries) {
  return el('article', { class: 'youlify-information-card' },
    el('h3', null, title), el('dl', null, entries.map(([label, value]) => displayFormText(label, value))));
}

export function warningBanner(message, trailing) {
  return el('div', { class: 'youlify-warning-banner' },
    el('div', { class: 'youlify-warning-content' }, icon('Warning'), el('p', null, message)), trailing);
}

let tooltipId = 0;
export function tooltip(label, description) {
  const id = 'youlify-tooltip-' + ++tooltipId;
  return el('span', { class: 'youlify-tooltip' },
    button(label, { 'aria-describedby': id }),
    el('span', { role: 'tooltip', id, class: 'youlify-tooltip-text' }, description));
}

export function pagination({ total, onChange, sizes = [10, 25, 50] }) {
  let perPage = sizes[0];
  let active = 1;
  const count = () => Math.max(1, Math.ceil(total / perPage));
  const shown = el('span', { role: 'status', class: 'youlify-pagination-pages' });
  const previous = button(icon('chevronLeft', { size: 20 }), {
    tone: 'text', class: 'is-icon-only', 'aria-label': 'Previous page', onClick: () => go(active - 1),
  });
  const next = button(icon('chevronRight', { size: 20 }), {
    tone: 'text', class: 'is-icon-only', 'aria-label': 'Next page', onClick: () => go(active + 1),
  });
  const goTo = el('input', {
    type: 'number', min: 1, max: count(), value: active, class: 'native-control youlify-pagination-entry',
    'aria-label': 'Go to page', onChange: () => go(Number(goTo.value)),
  });
  const limit = select(sizes.map(String), { 'aria-label': 'Showing per page', onChange: () => {
    perPage = Number(limit.value);
    go(1);
  } });
  function draw() {
    const pageCount = count();
    const start = Math.max(1, Math.min(active - 1, pageCount - 2));
    const visible = Array.from({ length: Math.min(3, pageCount) }, (_, index) => start + index);
    shown.setAttribute('aria-label', 'Page ' + active + ' of ' + pageCount);
    shown.replaceChildren(...visible.map((page) => button(String(page), {
      tone: 'text', 'aria-current': page === active ? 'page' : null,
      'aria-label': 'Page ' + page, onClick: () => go(page),
    })));
    goTo.max = String(pageCount);
    goTo.value = active;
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
