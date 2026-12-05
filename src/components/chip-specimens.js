import { el } from '../lib/dom.js';
import { chip } from './ui/feedback.js';

const tagPalettes = [
  ['Blue', 'blue-50', 'blue-100', 'blue-400', 'blue-300'],
  ['Teal', 'teal-light', 'teal-light-2', 'teal-dark', 'teal-medium'],
  ['Yellow', 'yellow-light', 'yellow-light-2', 'yellow-dark', 'yellow-medium'],
  ['Lime', 'lime-light', 'lime-light-2', 'lime-dark', 'lime-medium'],
  ['Purple', 'purple-light', 'purple-light-2', 'purple-dark', 'purple-medium'],
  ['Pink', 'pink-light', 'pink-light-2', 'pink-dark', 'pink-medium'],
  ['Green', 'green-light', 'green-light-2', 'green-dark', 'green-medium'],
  ['Indigo', 'blue-200', 'blue-300', 'blue-500', 'primary-default'],
];

const swatches = [
  ['Green', 'green-dark'], ['Yellow', 'yellow-medium'], ['Purple', 'purple-dark'],
  ['Indigo', 'primary-default'], ['Teal', 'teal-dark'], ['Pink', 'pink-dark'],
  ['Blue', 'blue-400'], ['Lime', 'lime-dark'],
];

function tagChip([label, background, selected, foreground, outline], options) {
  return chip(label, { ...options, variant: 'tag', palette: { background, selected, foreground, outline } });
}

function colorChip([label, background], options) {
  return chip(label, { ...options, variant: 'color', palette: { background, foreground: 'gray-0', outline: 'gray-100' } });
}

function functionalChipExamples(size, state) {
  const platforms = [['RCM', 'default'], ['Claim Whisper', 'orange']];
  const styles = [{ withIcon: true }, { withClear: true }, { filled: true, withIcon: true }, { filled: true }];
  const visibleStyles = state === 'Selected' ? styles.filter((style) => style.filled) : styles;
  return el('div', { class: 'chip-palette' }, platforms.map(([platform, tone]) => {
    const examples = visibleStyles.map((style) => {
      const preview = chip('Label', { ...style, size, tone, selected: state === 'Selected', disabled: state === 'Disabled',
        invalid: state === 'Error' && !style.filled });
      if (state === 'Hover' || state === 'Pressed') preview.dataset.previewState = state.toLowerCase();
      return preview;
    });
    return el('div', null, el('h3', { class: 'youlify-type-label-medium-semibold' }, platform),
      el('div', { class: 'native-row' }, examples));
  }));
}

export function chipFamilyExample(mode, { primary = false, size = 'medium' } = {}) {
  if (mode?.id === 'tag-chips' || mode?.id === 'color-chips') {
    const tags = mode.id === 'tag-chips';
    const makeChip = tags ? tagChip : colorChip;
    const palette = tags ? tagPalettes : swatches;
    if (primary) return tags ? tagChip(['Label', ...palette[0].slice(1)]) : makeChip(palette[0]);
    return el('div', { class: 'chip-palette' }, palette.map((entry) => el('div', null,
      el('span', { class: 'youlify-type-label-small-medium' }, entry[0]),
      el('div', { class: 'native-row' }, makeChip(entry), makeChip(entry, { selected: true }),
        tags && makeChip(entry, { disabled: true })))));
  }
  return functionalChipExamples(size);
}

export function chipFamilyState(state, mode) {
  const options = { selected: state === 'Selected', disabled: state === 'Disabled' };
  if (mode?.id !== 'tag-chips' && mode?.id !== 'color-chips') return functionalChipExamples('medium', state);
  const preview = mode.id === 'tag-chips' ? tagChip(['Label', ...tagPalettes[0].slice(1)], options)
    : colorChip(swatches[0], options);
  preview.dataset.previewState = state.toLowerCase();
  return preview;
}
