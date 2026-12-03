import { button, el } from '../../lib/dom.js';
import { icon } from './icon.js';
import { navigationSectionLabel } from './surfaces.js';

export function profileImage() {
  return el('span', { class: 'native-avatar', role: 'img', 'aria-label': 'Profile image' });
}

export function navigationOption(label, { variant = 'primary', glyph, current = false, state, href, onClick } = {}) {
  const content = [glyph && icon(glyph), el('span', { class: 'youlify-navigation-option-label' }, label)];
  const attributes = {
    class: 'youlify-navigation-option is-' + variant,
    'aria-current': current ? 'page' : null,
    'data-selected': current || null,
    'data-navigation-state': state,
    title: label,
  };
  return href || onClick
    ? el(href ? 'a' : 'button', { ...attributes, href, onClick, type: href ? null : 'button',
      'aria-label': label }, content)
    : el('span', attributes, content);
}

export function navigation(groups, { account, workspace, profile, utilities = [], collapsed = false, stroke = true, label }) {
  const toggle = button(icon('layout-panel-left'), {
    class: 'is-icon-only youlify-navigation-toggle', tone: 'text', size: 'sm',
    onClick: () => setCollapsed(!rail.classList.contains('is-collapsed')),
  });
  const header = el('header', { class: 'youlify-navigation-header' },
    el('span', { class: 'youlify-product-sidebar-brand', role: 'img', 'aria-label': 'Youlify' }), toggle);
  const context = el('div', { class: 'youlify-navigation-context' },
    [account, workspace].filter(Boolean).map((name) =>
      el('div', { class: 'youlify-navigation-account' },
        el('span', { class: 'youlify-navigation-account-icon', 'aria-hidden': true }),
        el('span', { class: 'youlify-navigation-account-name' }, name), icon('chevronRight'))));
  const sections = groups.map(({ title, items }) => el('details', { class: 'youlify-navigation-group', open: true },
    el('summary', null, navigationSectionLabel(title), icon('Minus'), icon('Add')),
    el('ul', null, items.map(({ label, ...options }) => el('li', null, navigationOption(label, options))))));
  const footer = el('footer', { class: 'youlify-navigation-footer' },
    el('ul', { class: 'youlify-navigation-utilities' }, utilities.map(({ label, ...options }) =>
      el('li', null, navigationOption(label, options)))),
    el('div', { class: 'youlify-navigation-profile' }, profileImage(), el('span', null, profile)));
  const rail = el('nav', { class: 'youlify-navigation' + (stroke ? ' has-stroke' : ''), 'aria-label': label },
    header, context, el('div', { class: 'youlify-navigation-sections' }, sections), footer);
  let expandedSections = sections.map(({ open }) => open);

  function setCollapsed(value) {
    if (value) expandedSections = sections.map(({ open }) => open);
    sections.forEach((section, index) => { section.open = value || expandedSections[index]; });
    rail.classList.toggle('is-collapsed', value);
    toggle.setAttribute('aria-expanded', String(!value));
    toggle.setAttribute('aria-label', value ? 'Expand navigation' : 'Collapse navigation');
  }

  setCollapsed(collapsed);
  return rail;
}
