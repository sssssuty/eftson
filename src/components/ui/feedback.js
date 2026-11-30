import { el } from '../../lib/dom.js';
import { icon } from './icon.js';

// Icon slots and color variants from Status 2053:3305 and Alert Icon 3775:2481.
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

export function chip(label, { selected = false, disabled = false, size = 'medium', tone = 'default', withIcon = false, onChange } = {}) {
  return el('button', {
    class: 'youlify-chip is-' + size + ' is-' + tone, type: 'button', 'aria-pressed': selected, disabled,
    onClick: ({ currentTarget }) => {
      selected = !selected;
      currentTarget.setAttribute('aria-pressed', String(selected));
      onChange?.(selected);
    },
  }, withIcon && icon('Diamond'), label, withIcon && icon('close'));
}

export function tag(label, tone = 'blue', { size = 'default', glyph = 'Diamond' } = {}) {
  return el('span', { class: 'youlify-tag youlify-tag--' + tone + ' is-' + size },
    icon(glyph, { size: size === 'small' ? 12 : 16 }), label);
}

export function inputTag(label, { onRemove, disabled } = {}) {
  const trailing = onRemove ? icon('close', { size: 12 }) : null;
  return el(onRemove ? 'button' : 'span', {
    class: 'youlify-input-tag',
    type: onRemove ? 'button' : null,
    disabled: onRemove ? disabled : null,
    'aria-label': onRemove ? 'Remove ' + label : null,
    onClick: onRemove,
  }, label, trailing);
}

export function alertIcon(tone = 'info', label, { white = false, number } = {}) {
  const glyph = alertGlyphs[tone] || alertGlyphs.info;
  return el('span', {
    class: 'youlify-alert-icon is-' + tone + (white ? ' is-white' : ''),
    role: label ? 'img' : null,
    'aria-label': label,
    'aria-hidden': label ? null : true,
  }, number === undefined ? icon(glyph) : el('strong', null, number));
}

export function alertBox(title, detail, tone = 'info') {
  return el('div', { class: 'native-alert is-' + tone },
    alertIcon(tone, undefined, { white: tone === 'success' || tone === 'error' }),
    el('div', { class: 'youlify-alert-copy' }, el('strong', null, title), detail && el('p', null, detail)));
}

export function status(label, tone = 'neutral') {
  const variant = Object.hasOwn(statusAliases, tone) ? statusAliases[tone] : tone;
  const glyph = Object.hasOwn(statusGlyphs, variant) ? statusGlyphs[variant] : statusGlyphs.text;
  return el('span', { class: 'native-status is-' + variant },
    el('span', { class: 'youlify-status-icon' }, icon(glyph)),
    label);
}
