import { el } from '../lib/dom.js';
import { navigation, navigationFooter, navigationHeader, navigationHeaderAction, navigationOption,
  navigationSection, navigationToggle, syncNavigationToggle } from './ui/navigation.js';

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
      workspaceAction: navigationHeaderAction('Manage organizations', 'Entity Setting'),
      settingsAction: navigationHeaderAction('Organization settings', 'Setting'),
    }));
  } else if (kind === 'section') {
    specimen.append(el('div', { class: 'youlify-navigation-sections' },
      navigationSection({ ...commandCenter, open: state !== 'Section Collapsed' })));
  } else {
    specimen.append(navigationFooter({ ...footerOptions, shortcut: rcmShortcut }));
  }
  return specimen;
}

export function navigationExample({ portal = 'rcm', collapsed = false } = {}) {
  const internal = portal === 'internal';
  return navigation([
    commandCenter,
    {
      title: internal ? 'Internal Tools' : 'Patient Access',
      items: [
        { label: internal ? 'Work Queues' : 'Patients', glyph: internal ? 'All Claims' : 'User' },
        { label: internal ? 'Documents' : 'Eligibility', glyph: 'File' },
      ],
    },
  ], {
    ...footerOptions, account: 'Youlify', workspace: internal ? 'Internal Tool' : 'Revenue Cycle Management',
    shortcut: !internal ? rcmShortcut : undefined, rcmHeader: !internal,
    collapsed, stroke: !internal, label: internal ? 'Internal Tool Navigation' : 'RCM Navigation',
  });
}
