import { button, el } from '../lib/dom.js';
import { icon } from './ui/icon.js';

const styles = [
  { name: 'Primary', tone: 'solid', label: 'Save changes' },
  { name: 'Secondary', tone: 'outline', label: 'Cancel' },
  { name: 'Tertiary', tone: 'link', label: 'View details' },
];
const stateClasses = { Hover: 'is-hover', Pressed: 'is-pressed', Focus: 'is-focus-preview' };

export function buttonExample({ mode, size = 'md', placements = false, state, withIcon = false } = {}) {
  const feedback = el('p', { role: 'status', class: 'specimen-feedback' });
  const options = {
    size,
    disabled: state === 'Disabled',
    onClick: state ? null : ({ currentTarget }) => {
      const label = currentTarget.getAttribute('aria-label') || currentTarget.textContent;
      feedback.textContent = label + ' selected.';
    },
  };

  const iconSize = size === 'sm' ? 12 : 16;
  if (mode?.id === 'icon-only-button') {
    const glyph = size === 'sm' ? 'Add' : 'Diamond';
    const label = size === 'sm' ? 'Add claim' : 'View claim details';
    return el('div', { class: 'specimen-stack' }, el('div', { class: 'native-row' },
      button(icon(glyph, { size: iconSize }), {
        ...options, tone: 'text', 'aria-label': label,
        class: ['is-icon-only', stateClasses[state]].filter(Boolean).join(' '),
      })), !state && feedback);
  }

  return el('div', { class: 'specimen-stack' },
    el('div', { class: 'button-style-examples' }, styles.map(({ name, tone, label }) => {
      const config = { ...options, tone, class: stateClasses[state] };
      return el('div', { class: 'specimen-stack' }, el('h3', null, name),
        el('div', { class: 'native-row' }, button([withIcon && icon('Diamond', { size: iconSize }), label], config),
          placements && button([icon('Diamond', { size: iconSize }), label], config),
          placements && button([label, icon('Diamond', { size: iconSize })], config)));
    })), !state && feedback);
}
