import { primaryNavigationGroups } from '../data/primary-navigation.js';
import { el } from '../lib/dom.js';
import { navigation, navigationFooter, navigationHeader, navigationIconButton, navigationOption,
  navigationProfile, navigationSection, navigationToggle, primaryNavigationSectionLabel, syncNavigationToggle } from './ui/navigation.js';

export function primaryNavigationSectionLabelExample(state = 'Expanded') {
  const { element } = primaryNavigationSectionLabel('Command Center', { open: state === 'Expanded' });
  return el('div', { class: 'youlify-navigation navigation-section-label-specimen' }, element);
}

export function navigationProfileExample() {
  return el('div', { class: 'navigation-profile-specimen' }, navigationProfile('Label'));
}

export function navigationOptionExample(variant, state = 'Unselected Default') {
  const [selection, interaction] = state.toLowerCase().split(' ');
  return el('div', { class: 'navigation-option-specimen is-' + variant },
    navigationOption(variant === 'primary' ? 'Claim Review' : 'Ready for Review', {
      variant, glyph: variant === 'primary' ? 'Diamond' : undefined,
      current: selection === 'selected', state: interaction,
    }));
}

const commandCenter = {
  title: 'Command Center',
  items: [
    { label: 'Ask AI', glyph: 'Sparkles' },
    { label: 'Revenue Performance', glyph: 'Chart - Pie Chart' },
    { label: 'Claim Review', glyph: 'Claims', current: true },
    { label: 'Ready for Review', variant: 'secondary' },
    { label: 'Denial Management', glyph: 'File Secure' },
  ],
};
const footerOptions = {
  profile: 'Alex Rivera',
  utilities: [
    { label: 'Reports', glyph: 'Chart - Area' },
    { label: 'Files', glyph: 'File' },
    { label: 'Account', glyph: 'User' },
  ],
};
const rcmShortcut = { label: 'Settings', glyph: 'Setting' };

export function navigationMoleculeExample(kind, state = 'Expanded') {
  const collapsed = state === 'Rail Collapsed';
  const specimen = el('div', { class: 'youlify-navigation has-stroke navigation-molecule-specimen' + (collapsed ? ' is-collapsed' : '') });
  if (kind === 'header') {
    const toggle = navigationToggle(() => syncNavigationToggle(toggle, specimen.classList.toggle('is-collapsed')));
    syncNavigationToggle(toggle, collapsed);
    specimen.append(navigationHeader({
      account: 'Youlify', workspace: 'Revenue Cycle Management', toggle,
      workspaceAction: navigationIconButton('Manage organizations', 'Entity Setting'),
      settingsAction: navigationIconButton('Organization settings', 'Setting'),
    }));
  } else if (kind === 'section') {
    specimen.append(el('div', { class: 'youlify-navigation-sections' },
      navigationSection({ ...commandCenter, open: state !== 'Section Collapsed' }).element));
  } else {
    specimen.append(navigationFooter({ ...footerOptions, shortcut: rcmShortcut }));
  }
  return specimen;
}

export function navigationExample({ collapsed = false, groups = primaryNavigationGroups } = {}) {
  const rail = navigation(groups, {
    account: 'Organization A', workspace: 'Organization B', profile: 'Melissa Moon',
    utilities: [
      { label: 'Checklist', glyph: 'Check List' },
      { label: 'Saved View', glyph: 'Saved View' },
      { label: 'Settings', glyph: 'Setting 2' },
    ],
    shortcut: { label: 'Message', glyph: 'Message' },
    rcmHeader: true, collapsed, stroke: true, label: 'Primary Navigation',
  });
  rail.classList.add('primary-navigation-specimen');
  return rail;
}

export function secondaryNavigationExample({ current = 0 } = {}) {
  const labels = ['Overview', 'Activity', 'Settings'];
  const options = labels.map((label, index) => navigationOption(label, {
    variant: 'secondary', current: index === current, onClick: () => select(index),
  }));

  function select(index) {
    options.forEach((option, position) => {
      const selected = index === position;
      option.toggleAttribute('data-selected', selected);
      if (selected) option.setAttribute('aria-current', 'page');
      else option.removeAttribute('aria-current');
    });
  }

  return el('nav', { class: 'youlify-secondary-navigation navigation-option-specimen is-secondary',
    'aria-label': 'Secondary Navigation' }, options);
}
