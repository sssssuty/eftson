import { el } from '../lib/dom.js';
import { chip } from './ui/feedback.js';

const tagPalettes = [
  ['Blue', 'blue-100', 'blue-400', 'blue-200'],
  ['Teal', 'teal-light-2', 'teal-dark', 'teal-medium'],
  ['Yellow', 'yellow-light-2', 'yellow-dark', 'yellow-medium'],
  ['Lime', 'lime-light-2', 'lime-dark', 'lime-medium'],
  ['Purple', 'purple-light-2', 'purple-dark', 'purple-medium'],
  ['Pink', 'pink-light-2', 'pink-dark', 'pink-medium'],
  ['Green', 'green-light-2', 'green-dark', 'green-medium'],
  ['Indigo', 'blue-300', 'blue-500', 'primary-default'],
];

const swatches = [
  ['Green', 'green-dark'], ['Yellow', 'yellow-medium'], ['Purple', 'purple-dark'],
  ['Indigo', 'primary-default'], ['Teal', 'teal-dark'], ['Pink', 'pink-dark'],
  ['Blue', 'blue-400'], ['Lime', 'lime-dark'],
];

function tagChip([label, background, foreground, outline], options) {
  return chip(label, { ...options, variant: 'tag', size: 'small', palette: { background, foreground, outline } });
}

function colorChip([label, background], options) {
  return chip(label, { ...options, variant: 'color', palette: { background, foreground: 'gray-0', outline: 'gray-100' } });
}

export function chipFamilyExample(mode, { primary = false, size = 'medium' } = {}) {
  if (mode?.id === 'tag-chips' || mode?.id === 'color-chips') {
    const tags = mode.id === 'tag-chips';
    const makeChip = tags ? tagChip : colorChip;
    const palette = tags ? tagPalettes : swatches;
    if (primary) return makeChip(palette[0]);
    return el('div', { class: 'chip-palette' }, palette.map((entry) => el('div', null,
      el('span', { class: 'youlify-type-label-small-medium' }, entry[0]),
      el('div', { class: 'native-row' }, makeChip(entry), makeChip(entry, { selected: true }),
        tags && makeChip(entry, { disabled: true })))));
  }
  if (primary) return chip('Needs review', { withIcon: true });
  return el('div', { class: 'chip-palette' }, ['default', 'orange'].map((tone) => el('div', null,
    el('span', { class: 'youlify-type-label-small-medium' }, tone === 'default' ? 'Blue' : 'Orange'),
    el('div', { class: 'native-row' },
      chip('Needs review', { size, tone, withIcon: true }),
      chip('Needs review', { size, tone, selected: true }),
      chip('Closed', { size, tone, disabled: true })))));
}

export function chipFamilyState(state, mode) {
  const options = { selected: state === 'Selected', disabled: state === 'Disabled' };
  const preview = mode?.id === 'tag-chips' ? tagChip(tagPalettes[0], options)
    : mode?.id === 'color-chips' ? colorChip(swatches[0], options)
      : chip('Needs review', { ...options, withIcon: true });
  preview.dataset.previewState = state.toLowerCase();
  return preview;
}
