import { el } from '../../lib/dom.js';
import { icon } from './icon.js';
import { iconOnlyButton } from './icon-only-button.js';
import { youlifyLogo } from './logo.js';

export function profileImage() {
  return el('span', { class: 'native-avatar', role: 'img', 'aria-label': 'Profile image' });
}

export function navigationProfile(label) {
  return el('div', {
    class: 'youlify-navigation-profile', title: label,
  }, profileImage(),
  el('span', { class: 'youlify-navigation-profile-label' }, label), icon('chevronRight'));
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

export function navigationIconButton(label, glyph, { href, onClick, current } = {}) {
  return iconOnlyButton(glyph, {
    class: 'youlify-navigation-icon-button', size: 'md', label,
    href, onClick, inert: !href && !onClick, 'aria-current': current ? 'page' : null,
  });
}

export function navigationToggle(onClick) {
  return navigationIconButton('Collapse navigation', 'Navigation - collapse & expand', { onClick });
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
      navigationProfile(name),
      action && el('span', { class: 'youlify-navigation-context-action' }, action)));
  return el('header', { class: 'youlify-navigation-header' },
    el('div', { class: 'youlify-navigation-header-bar' },
      youlifyLogo({ variant: 'secondary-full', class: 'youlify-navigation-brand' }),
      workspaceAction && el('span', { class: 'youlify-navigation-header-extra' }, workspaceAction), toggle),
    context.length > 0 && el('div', { class: 'youlify-navigation-context' }, context));
}

export function primaryNavigationSectionLabel(title, { open = true, controls, onToggle } = {}) {
  const toggle = navigationIconButton('', open ? 'Minus' : 'Add', { onClick: onToggle });
  if (controls) toggle.setAttribute('aria-controls', controls);
  const setOpen = (expanded) => {
    const glyph = expanded ? 'Minus' : 'Add';
    if (toggle.firstElementChild.dataset.youlifyIcon !== glyph) toggle.replaceChildren(icon(glyph));
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', (expanded ? 'Collapse ' : 'Expand ') + title);
  };
  setOpen(open);
  return { element: el('div', { class: 'youlify-primary-navigation-section-label' }, el('span', null, title), toggle), setOpen };
}

let nextNavigationSectionId = 0;

export function navigationSection({ title, items, open = true }) {
  const id = 'youlify-navigation-section-' + ++nextNavigationSectionId;
  const list = el('ul', { id, hidden: !open }, items.map(({ label, ...options }) =>
    el('li', null, navigationOption(label, options))));
  const heading = primaryNavigationSectionLabel(title, { open, controls: id, onToggle: () => setOpen(list.hidden) });

  function setOpen(value) {
    list.hidden = !value;
    heading.setOpen(value);
  }

  return {
    element: el('div', { class: 'youlify-navigation-group' }, heading.element, list),
    get open() { return !list.hidden; },
    setOpen,
  };
}

export function navigationFooter({ profile, utilities = [], shortcut } = {}) {
  return el('footer', { class: 'youlify-navigation-footer' },
    utilities.length > 0 && el('ul', { class: 'youlify-navigation-utilities' }, utilities.map(({ label, glyph, ...options }) =>
      el('li', null, navigationIconButton(label, glyph, options)))),
    (shortcut || profile) && el('div', { class: 'youlify-navigation-footer-account' },
      shortcut && navigationOption(shortcut.label, shortcut),
      profile && navigationProfile(profile)));
}

export function navigation(groups, {
  account, workspace, profile, utilities = [], shortcut, collapsed = false, stroke = true, label, rcmHeader = false,
}) {
  const toggle = navigationToggle(() => setCollapsed(!rail.classList.contains('is-collapsed')));
  const header = navigationHeader({
    account, workspace, toggle,
    workspaceAction: rcmHeader && navigationIconButton('Manage organizations', 'Entity Setting'),
    settingsAction: rcmHeader && navigationIconButton('Organization settings', 'Setting'),
  });
  const sections = groups.map(navigationSection);
  const footer = (utilities.length > 0 || profile || shortcut) && navigationFooter({ profile, utilities, shortcut });
  const rail = el('nav', { class: 'youlify-navigation' + (stroke ? ' has-stroke' : ''), 'aria-label': label },
    header, el('div', { class: 'youlify-navigation-sections' }, sections.map(({ element }) => element)), footer);
  let expandedSections = sections.map(({ open }) => open);

  function setCollapsed(value) {
    if (value) expandedSections = sections.map(({ open }) => open);
    sections.forEach((section, index) => section.setOpen(value || expandedSections[index]));
    rail.classList.toggle('is-collapsed', value);
    syncNavigationToggle(toggle, value);
  }

  setCollapsed(collapsed);
  return rail;
}
