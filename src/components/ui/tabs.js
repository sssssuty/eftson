import { el } from '../../lib/dom.js';
import { icon } from './icon.js';

export function tabItem(label, { size = 'medium', glyph = 'Diamond', iconOnly = false, editing, selected, disabled, ...attributes } = {}) {
  const interactive = attributes.role === 'tab';
  return el(interactive ? 'button' : 'span', {
    type: interactive ? 'button' : undefined,
    disabled: interactive ? disabled : undefined,
    class: 'youlify-tab-item is-' + size + (iconOnly ? ' is-icon-only' : ''),
    'data-disabled': disabled,
    'aria-label': interactive && iconOnly ? label : undefined,
    'aria-selected': interactive ? Boolean(selected) : undefined,
    'data-selected': interactive ? undefined : selected,
    ...attributes,
  }, glyph && icon(glyph), !iconOnly && el('span', { class: 'youlify-tab-item-label' }, label), editing && icon('close'));
}

let tabSequence = 0;

export function tabs(items, { label, style = 'underline', size = 'medium', wrapList, selectedIndex, disabled = false } = {}) {
  const groupId = 'youlify-tabs-' + ++tabSequence;
  const group = el('div', { class: 'youlify-tabs is-' + style, role: 'tablist', 'aria-label': label,
    'aria-disabled': disabled ? true : null });
  const panels = items.map(({ content }, index) => el('div', {
    class: 'youlify-tab-panel', id: groupId + '-panel-' + index,
    role: 'tabpanel', 'aria-labelledby': groupId + '-item-' + index, tabIndex: 0, hidden: true,
  }, content));
  const enabled = items.flatMap((item, index) => disabled || item.disabled ? [] : [index]);
  const controls = items.map(({ title, disabled: itemDisabled, glyph }, index) => tabItem(title, {
    size: style === 'button' ? 'button' : size,
    glyph: style === 'button' ? glyph || null : glyph,
    iconOnly: style === 'button' && Boolean(glyph),
    role: 'tab', id: groupId + '-item-' + index, 'aria-controls': panels[index].id,
    disabled: disabled || itemDisabled, tabIndex: -1, onClick: () => select(index),
  }));

  function select(index) {
    controls.forEach((control, position) => {
      const selected = index === position;
      control.setAttribute('aria-selected', String(selected));
      control.tabIndex = selected && !control.disabled ? 0 : -1;
      panels[position].hidden = !selected;
    });
    items[index]?.onShow?.();
  }

  group.addEventListener('keydown', (event) => {
    const index = enabled.indexOf(controls.indexOf(event.target));
    if (index < 0) return;
    const next = {
      ArrowLeft: enabled[(index + enabled.length - 1) % enabled.length],
      ArrowRight: enabled[(index + 1) % enabled.length],
      Home: enabled[0], End: enabled.at(-1),
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    controls[next].focus();
  });
  group.append(...controls);
  select(disabled ? selectedIndex ?? (items.length ? 0 : undefined)
    : enabled.includes(selectedIndex) ? selectedIndex : enabled[0]);
  return el('div', { class: 'youlify-tab-section' }, wrapList ? wrapList(group) : group, panels);
}
