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

export function navigationHeaderAction(label, glyph, onClick) {
  return button(icon(glyph), {
    class: 'is-icon-only youlify-navigation-header-action', tone: 'text', size: 'sm',
    'aria-label': label, inert: !onClick, onClick,
  });
}

export function navigationToggle(onClick) {
  return navigationHeaderAction('Collapse navigation', 'layout-panel-left', onClick);
}

export function syncNavigationToggle(toggle, collapsed) {
  toggle.setAttribute('aria-expanded', String(!collapsed));
  toggle.setAttribute('aria-label', collapsed ? 'Expand navigation' : 'Collapse navigation');
}

export function navigationHeader({ account, workspace, toggle, workspaceAction, settingsAction } = {}) {
  const context = [
    [account, settingsAction],
    [workspace, null],
  ].filter(([name]) => name).map(([name, action]) =>
    el('div', { class: 'youlify-navigation-context-row' },
      el('div', { class: 'youlify-navigation-account', title: name },
        el('span', { class: 'youlify-navigation-account-icon', 'aria-hidden': true }),
        el('span', { class: 'youlify-navigation-account-name' }, name), icon('chevronRight')),
      action && el('span', { class: 'youlify-navigation-context-action' }, action)));
  return el('header', { class: 'youlify-navigation-header' },
    el('div', { class: 'youlify-navigation-header-bar' },
      el('span', { class: 'youlify-navigation-brand', role: 'img', 'aria-label': 'Youlify' }),
      workspaceAction && el('span', { class: 'youlify-navigation-header-extra' }, workspaceAction), toggle),
    context.length > 0 && el('div', { class: 'youlify-navigation-context' }, context));
}

export function navigationSection({ title, items, open = true }) {
  return el('details', { class: 'youlify-navigation-group', open },
    el('summary', null, navigationSectionLabel(title), icon('Minus'), icon('Add')),
    el('ul', null, items.map(({ label, ...options }) => el('li', null, navigationOption(label, options)))));
}

export function navigationFooter({ profile, utilities = [], shortcut } = {}) {
  return el('footer', { class: 'youlify-navigation-footer' },
    utilities.length > 0 && el('ul', { class: 'youlify-navigation-utilities' }, utilities.map(({ label, ...options }) =>
      el('li', null, navigationOption(label, options)))),
    (shortcut || profile) && el('div', { class: 'youlify-navigation-footer-account' },
      shortcut && navigationOption(shortcut.label, shortcut),
      profile && el('div', { class: 'youlify-navigation-profile', title: profile }, profileImage(), el('span', null, profile))));
}

export function navigation(groups, {
  account, workspace, profile, utilities = [], shortcut, collapsed = false, stroke = true, label, rcmHeader = false,
}) {
  const toggle = navigationToggle(() => setCollapsed(!rail.classList.contains('is-collapsed')));
  const header = navigationHeader({
    account, workspace, toggle,
    workspaceAction: rcmHeader && navigationHeaderAction('Manage organizations', 'Entity Setting'),
    settingsAction: rcmHeader && navigationHeaderAction('Organization settings', 'Setting'),
  });
  const sections = groups.map(navigationSection);
  const footer = (utilities.length > 0 || profile || shortcut) && navigationFooter({ profile, utilities, shortcut });
  const rail = el('nav', { class: 'youlify-navigation' + (stroke ? ' has-stroke' : ''), 'aria-label': label },
    header, el('div', { class: 'youlify-navigation-sections' }, sections), footer);
  let expandedSections = sections.map(({ open }) => open);

  function setCollapsed(value) {
    if (value) expandedSections = sections.map(({ open }) => open);
    sections.forEach((section, index) => { section.open = value || expandedSections[index]; });
    rail.classList.toggle('is-collapsed', value);
    syncNavigationToggle(toggle, value);
  }

  setCollapsed(collapsed);
  return rail;
}
