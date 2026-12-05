import { el } from '../../lib/dom.js';
import { icon } from './icon.js';

// Icon slots and color variants from Status 2053:3305 and Icon Symbol 3775:2481.
const alertGlyphs = {
  info: 'Info', success: 'ThumbsUp', warning: 'Warning', error: 'Error', delete: 'Trash',
  pending: 'Pending', loading: 'Hourglass', timeout: 'Time Out',
};
const statusGlyphs = {
  quarter: 'Progress 1/4', half: 'Progress 1/2', threeQuarters: 'Progress 3/4', done: 'Progress Done',
  denied: 'Ban', draft: 'Circle-dashed', archived: 'Archive', text: 'Diamond',
  ai: 'Diamond', teal: 'Diamond', lime: 'Diamond', pink: 'Diamond',
};
const statusAliases = { info: 'quarter', success: 'done', warning: 'threeQuarters', error: 'denied', neutral: 'archived' };

export function chip(label, {
  selected = false, disabled = false, size = 'medium', tone = 'default', withIcon = false, withClear = withIcon,
  filled = false, invalid = false, variant = 'functional', palette, onChange,
} = {}) {
  const colorOnly = variant === 'color';
  const tagChip = variant === 'tag';
  const iconSize = size === 'small' && variant === 'functional' ? 12 : 16;
  return el('button', {
    class: 'youlify-chip is-' + size + ' is-' + tone + (variant === 'functional' ? '' : ' is-' + variant + '-chip'),
    type: 'button', 'aria-pressed': selected, 'aria-label': colorOnly ? label : null, disabled,
    'data-filled': filled, 'aria-invalid': invalid || null,
    style: palette && {
      '--youlify-chip-palette-background': 'var(--youlify-color-' + palette.background + ')',
      '--youlify-chip-palette-selected': 'var(--youlify-color-' + (palette.selected || palette.background) + ')',
      '--youlify-chip-palette-foreground': 'var(--youlify-color-' + palette.foreground + ')',
      '--youlify-chip-palette-outline': 'var(--youlify-color-' + palette.outline + ')',
    },
    onClick: ({ currentTarget }) => {
      selected = !selected;
      currentTarget.setAttribute('aria-pressed', String(selected));
      onChange?.(selected);
    },
  }, (withIcon || tagChip) && icon('Diamond', { size: iconSize }),
  !colorOnly && el('span', { class: 'youlify-chip-label' }, label),
  withClear && icon('close', { size: iconSize }),
  (tagChip || colorOnly) && el('span', { class: 'youlify-chip-indicator', 'aria-hidden': true }, icon('check')));
}

export function categoryTag(label, tone = 'blue', { size = 'default', glyph = 'Diamond' } = {}) {
  return el('span', { class: 'youlify-tag youlify-tag--' + tone + ' is-' + size },
    glyph && icon(glyph, { size: size === 'small' ? 12 : 16 }), label);
}

export function inputTag(label, { onRemove, disabled, withClearIcon = Boolean(onRemove) } = {}) {
  const trailing = withClearIcon ? icon('close', { size: 12 }) : null;
  return el(onRemove ? 'button' : 'span', {
    class: 'youlify-input-tag',
    type: onRemove ? 'button' : null,
    disabled: onRemove ? disabled : null,
    'data-disabled': disabled || null,
    'aria-label': onRemove ? 'Remove ' + label : null,
    onClick: onRemove,
  }, el('span', { class: 'youlify-input-tag-label' }, label), trailing);
}

export function alertIcon(tone = 'info', label, { white = false, number } = {}) {
  return iconSymbol(alertGlyphs[tone] || alertGlyphs.info, {
    className: 'youlify-alert-icon is-' + tone + (white ? ' is-white' : ''), label, number,
  });
}

export function informationIconSymbol(glyph, { tone = 'neutral', label, size = 'standard' } = {}) {
  const small = size === 'small';
  return iconSymbol(glyph, { className: 'youlify-information-icon-symbol is-' + tone + (small ? ' is-small' : ''), label, size: small ? 12 : 16 });
}

function iconSymbol(glyph, { className, label, number, size } = {}) {
  return el('span', {
    class: 'youlify-icon-symbol ' + className,
    role: label ? 'img' : null,
    'aria-label': label,
    'aria-hidden': label ? null : true,
  }, number === undefined ? icon(glyph, { size }) : el('strong', null, number));
}

export function alertBox(title, detail, tone = 'info') {
  const isOutcome = tone === 'success' || tone === 'error';
  const message = detail && title ? title + (/\p{P}$/u.test(title) ? ' ' : '. ') + detail : title || detail;
  return el('div', { class: 'native-alert is-' + tone },
    alertIcon(tone, undefined, { white: isOutcome }),
    el('div', { class: 'youlify-alert-copy' }, isOutcome ? message
      : [el('strong', null, title), detail && el('p', null, detail)]));
}

export function status(label, tone = 'neutral', { withIcon = true, glyph } = {}) {
  const variant = Object.hasOwn(statusAliases, tone) ? statusAliases[tone] : tone;
  const symbol = glyph ?? (Object.hasOwn(statusGlyphs, variant) ? statusGlyphs[variant] : statusGlyphs.text);
  return el('span', { class: 'native-status is-' + variant },
    withIcon && iconSymbol(symbol, { className: 'youlify-status-icon' }),
    label);
}
