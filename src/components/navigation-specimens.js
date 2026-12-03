import { el } from '../lib/dom.js';
import { navigation, navigationOption } from './ui/navigation.js';

export function navigationOptionExample(variant, state = 'Unselected Default') {
  const [selection, interaction] = state.toLowerCase().split(' ');
  return el('div', { class: 'navigation-option-specimen is-' + variant },
    navigationOption(variant === 'primary' ? 'Claim Review' : 'Ready for Review', {
      variant, glyph: variant === 'primary' ? 'Diamond' : undefined,
      current: selection === 'selected', state: interaction,
    }));
}

export function navigationExample({ portal = 'rcm', collapsed = false } = {}) {
  const internal = portal === 'internal';
  return navigation([
    {
      title: 'Command Center',
      items: [
        { label: 'Ask AI', glyph: 'Sparkles' },
        { label: 'Revenue Performance', glyph: 'Chart - Pie Chart' },
        { label: 'Claim Review', glyph: 'Claims', current: true },
        { label: 'Ready for Review', variant: 'secondary' },
        { label: 'Denial Management', glyph: 'File Secure' },
      ],
    },
    {
      title: internal ? 'Internal Tools' : 'Patient Access',
      items: [
        { label: internal ? 'Work Queues' : 'Patients', glyph: internal ? 'All Claims' : 'User' },
        { label: internal ? 'Documents' : 'Eligibility', glyph: 'File' },
      ],
    },
  ], {
    account: 'Youlify', workspace: internal ? 'Internal Tool' : 'Revenue Cycle Management', profile: 'Alex Rivera',
    utilities: [
      { label: 'Reports', glyph: 'Chart - Area' },
      { label: 'Files', glyph: 'File' },
      { label: 'Account', glyph: 'User' },
    ],
    collapsed, stroke: !internal, label: internal ? 'Internal Tool Navigation' : 'RCM Navigation',
  });
}
