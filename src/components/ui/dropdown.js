import { el } from '../../lib/dom.js';
import { icon } from './icon.js';

let nextMenuId = 0;

export function dropdownItem(label, { selected, disabled = false, onClick, href, role = 'option', marked = selected, compact = false, checkboxMarker = false, glyph } = {}) {
  return el(href ? 'a' : 'button', {
    ...(href ? { href, 'aria-disabled': disabled || null } : { type: 'button', disabled }),
    role,
    class: 'youlify-dropdown-item' + (compact ? ' is-compact' : ''),
    tabIndex: -1,
    'aria-selected': role === 'option' ? Boolean(selected) : null,
    'aria-checked': role === 'menuitemradio' ? Boolean(selected) : null,
    onClick,
  }, checkboxMarker && el('span', { class: 'youlify-dropdown-checkbox-marker', 'aria-hidden': true }, icon('check', { size: 12 })),
  el('span', { class: 'youlify-dropdown-item-label' }, glyph && icon(glyph), label), marked && icon('check'));
}

export function dropdownItemList(entries, { label, multiple = false, compact = false } = {}) {
  const list = el('div', {
    class: 'dropdown-item-specimen', role: 'listbox', 'aria-label': label,
    'aria-multiselectable': multiple ? true : null,
  });
  const rows = entries.filter((entry) => !entry.disabled).map(({ content, selected, glyph }) => dropdownItem(content, {
    selected, compact, glyph, marked: !multiple, checkboxMarker: multiple,
    onClick: ({ currentTarget }) => {
      const checked = currentTarget.getAttribute('aria-selected') === 'true';
      if (multiple) currentTarget.setAttribute('aria-selected', String(!checked));
      else rows.forEach((row) => row.setAttribute('aria-selected', String(row === currentTarget)));
    },
  }));
  const first = rows.find((row) => row.getAttribute('aria-selected') === 'true') || rows[0];
  if (first) first.tabIndex = 0;
  list.addEventListener('focusin', ({ target }) => {
    if (rows.includes(target)) rows.forEach((row) => { row.tabIndex = row === target ? 0 : -1; });
  });
  list.addEventListener('keydown', (event) => {
    const index = rows.indexOf(event.target);
    const next = { ArrowDown: (index + 1) % rows.length, ArrowUp: (index + rows.length - 1) % rows.length,
      Home: 0, End: rows.length - 1 };
    if (index < 0 || !Object.hasOwn(next, event.key)) return;
    event.preventDefault();
    rows[next[event.key]].focus();
  });
  list.append(...rows);
  return list;
}

export function positionDropdown(menu, anchor) {
  const bounds = anchor.getBoundingClientRect();
  menu.style.setProperty('--youlify-dropdown-min-width', bounds.width + 'px');
  menu.style.maxHeight = '320px';
  const width = menu.offsetWidth;
  const below = Math.max(0, window.innerHeight - bounds.bottom - 12);
  const above = Math.max(0, bounds.top - 12);
  const openAbove = above > below && menu.offsetHeight > below;
  const space = Math.max(0, openAbove ? above : below);
  menu.style.maxHeight = Math.min(320, space) + 'px';
  menu.style.left = Math.max(8, Math.min(bounds.left, window.innerWidth - width - 8)) + 'px';
  menu.style.top = (openAbove ? bounds.top - 4 - menu.offsetHeight : bounds.bottom + 4) + 'px';
}

function popup(trigger, menu, items, anchor = trigger) {
  let scope;
  let typeahead = '';
  let typedAt = 0;
  const isOpen = () => Boolean(scope);

  function focusAt(index) {
    const choices = items();
    if (!choices.length) return;
    const target = choices[(index + choices.length) % choices.length];
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  }

  function position() {
    positionDropdown(menu, anchor);
  }

  function close(restoreFocus = false) {
    if (!scope) return;
    scope.abort();
    scope = undefined;
    trigger.setAttribute('aria-expanded', 'false');
    if (menu.hidePopover && menu.matches(':popover-open')) menu.hidePopover();
    menu.hidden = true;
    typeahead = '';
    if (restoreFocus) trigger.focus();
  }

  function open(last = false) {
    if (scope || trigger.disabled || !items().length) return;
    scope = new AbortController();
    const { signal } = scope;
    menu.hidden = false;
    if (menu.showPopover) menu.showPopover();
    position();
    trigger.setAttribute('aria-expanded', 'true');
    const current = items().findIndex((item) => item.getAttribute('aria-selected') === 'true');
    focusAt(last ? items().length - 1 : Math.max(0, current));

    document.addEventListener('pointerdown', (event) => {
      if (!trigger.contains(event.target) && !menu.contains(event.target)) close();
    }, { signal, capture: true });
    document.addEventListener('focusin', (event) => {
      if (!trigger.contains(event.target) && !menu.contains(event.target)) close();
    }, { signal });
    window.addEventListener('hashchange', () => close(), { signal });
    window.addEventListener('resize', position, { signal });
    document.addEventListener('scroll', (event) => {
      if (!menu.contains(event.target)) position();
    }, { signal, capture: true });
  }

  trigger.addEventListener('click', () => { if (isOpen()) close(); else open(); });
  trigger.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    open(event.key === 'ArrowUp');
  });

  menu.addEventListener('keydown', (event) => {
    const choices = items();
    const index = choices.indexOf(document.activeElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (event.key === 'Tab') {
      close(true);
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: choices.length - 1 }[event.key];
      event.preventDefault();
      focusAt(next);
      return;
    }
    if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      typeahead = (now - typedAt > 600 ? '' : typeahead) + event.key.toLowerCase();
      typedAt = now;
      const match = choices.findIndex((item) => item.textContent.trim().toLowerCase().startsWith(typeahead));
      if (match !== -1) focusAt(match);
    }
  });
  return { close, position };
}

export function multiSelect(options, { anchor, label, onToggle }) {
  const id = 'youlify-listbox-' + ++nextMenuId;
  const trigger = el('button', {
    type: 'button', class: 'youlify-dropdown-trigger', 'data-placeholder': '',
    'aria-label': label, 'aria-haspopup': 'listbox', 'aria-expanded': false, 'aria-controls': id,
  }, el('span', { class: 'youlify-dropdown-value' }, 'Please select'));
  const rows = options.map((option) => dropdownItem(option, {
    checkboxMarker: true,
    onClick: () => {
      onToggle(option);
      visibility.position();
    },
  }));
  const menu = el('div', {
    id, class: 'youlify-dropdown-menu', role: 'listbox', 'aria-label': label,
    'aria-multiselectable': true, hidden: true, popover: 'manual',
  }, rows);
  const visibility = popup(trigger, menu, () => rows, anchor);
  return {
    element: el('div', { class: 'youlify-dropdown' }, trigger, menu),
    trigger,
    sync: (selected) => rows.forEach((row, index) => {
      row.setAttribute('aria-selected', String(selected.has(options[index])));
    }),
  };
}

export function select(options, attributes = {}) {
  const { value: initial, required, disabled, autofocus, name, onChange, leadingIcon, trailingIcon = 'chevronDown', variant, ...rest } = attributes;
  const entries = options.map((option) => typeof option === 'string' ? { value: option, label: option } : option);
  const id = 'youlify-listbox-' + ++nextMenuId;
  const isFilter = variant === 'filter';
  const triggerGlyph = leadingIcon === undefined && isFilter ? 'Diamond' : leadingIcon;
  const label = el('span', { class: 'youlify-dropdown-value' });
  const trigger = el('button', {
    ...rest,
    type: 'button',
    class: 'youlify-dropdown-trigger' + (isFilter ? ' is-filter' : ''),
    role: 'combobox',
    'aria-haspopup': 'listbox',
    'aria-expanded': false,
    'aria-controls': id,
    'aria-required': required ? true : null,
    disabled,
    autofocus,
  }, triggerGlyph && icon(triggerGlyph), label, !isFilter && trailingIcon && icon(trailingIcon));
  const control = el('select', {
    name,
    required,
    disabled,
    tabIndex: -1,
    class: 'youlify-dropdown-native',
    'aria-hidden': true,
  }, entries.map((entry) => el('option', { value: entry.value, disabled: entry.disabled }, entry.label)));
  const menu = el('div', { id, role: 'listbox', class: 'youlify-dropdown-menu', hidden: true, popover: 'manual',
    'aria-label': rest['aria-label'] || 'Options',
  });
  const errorId = id + '-error';
  const message = el('span', { id: errorId, class: 'youlify-dropdown-error', role: 'status', hidden: true });
  const canClear = isFilter && entries.some((entry) => entry.value === '' && !entry.disabled);
  const clear = canClear && el('button', {
    type: 'button', class: 'youlify-filter-clear', hidden: true,
    'aria-label': 'Clear ' + (rest['aria-label'] || 'filter'),
    onClick: () => { changeValue(''); visibility.close(); trigger.focus(); },
  }, icon('close'));
  const root = el('div', { class: 'youlify-dropdown' }, trigger, clear, control, menu, message);

  const rowNodes = entries.map((entry) => dropdownItem(entry.render?.() ?? entry.label, {
    disabled: entry.disabled,
    compact: true,
    onClick: () => {
      visibility.close(true);
      changeValue(entry.value);
    },
  }));
  rowNodes.forEach((row) => { row.hidden = row.disabled; });
  menu.append(...rowNodes);
  const visibility = popup(trigger, menu, () => rowNodes.filter((item) => !item.disabled));

  function changeValue(value) {
    const changed = root.value !== value;
    root.value = value;
    if (changed) {
      root.dispatchEvent(new Event('input', { bubbles: true }));
      root.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function sync() {
    const selected = control.selectedIndex;
    const entry = entries[selected];
    label.replaceChildren(entry?.render?.(Boolean(disabled)) ?? entry?.label ?? '');
    if (variant === 'input-element') trigger.toggleAttribute('data-placeholder', entry?.value === '');
    const filled = isFilter && Boolean(control.value);
    trigger.toggleAttribute('data-selected', filled);
    trigger.toggleAttribute('data-clearable', canClear && filled && !disabled);
    if (clear) clear.hidden = !filled || Boolean(disabled);
    rowNodes.forEach((item, index) => {
      const active = index === selected;
      item.setAttribute('aria-selected', String(active));
      const check = item.querySelector('[data-youlify-icon="check"]');
      if (active && !check) item.append(icon('check'));
      else if (!active) check?.remove();
    });
  }

  function clearValidity() {
    trigger.removeAttribute('aria-invalid');
    trigger.removeAttribute('aria-errormessage');
    message.hidden = true;
    message.textContent = '';
    control.setCustomValidity('');
  }

  Object.defineProperties(root, {
    value: {
      get: () => control.value,
      set: (value) => { control.value = value; clearValidity(); sync(); },
    },
    focus: { value: () => trigger.focus() },
    setOptionDisabled: { value: (value, unavailable) => {
      const index = entries.findIndex((entry) => entry.value === value);
      if (index < 0) return;
      control.options[index].disabled = unavailable;
      rowNodes[index].disabled = unavailable;
      rowNodes[index].hidden = unavailable;
      if (unavailable && document.activeElement === rowNodes[index]) visibility.close(true);
    } },
    setCustomValidity: { value: (message) => control.setCustomValidity(message) },
    reportValidity: { value: () => control.reportValidity() },
  });
  control.addEventListener('invalid', (event) => {
    event.preventDefault();
    trigger.setAttribute('aria-invalid', 'true');
    trigger.setAttribute('aria-errormessage', errorId);
    message.textContent = control.validationMessage;
    message.hidden = false;
    trigger.focus();
  });
  trigger.addEventListener('click', clearValidity);
  if (onChange) root.addEventListener('change', onChange);
  if (initial !== undefined) root.value = initial;
  else sync();
  return root;
}

export function actionDropdown(label, actions, { class: extra = '' } = {}) {
  const id = 'youlify-menu-' + ++nextMenuId;
  const trigger = el('button', {
    type: 'button',
    class: 'youlify-dropdown-trigger',
    'aria-expanded': false,
    'aria-haspopup': 'menu',
    'aria-controls': id,
  }, el('span', { class: 'youlify-dropdown-value' }, label), icon('chevronDown'));
  const rows = actions.map((action) => dropdownItem(action.label, {
    role: 'menuitem',
    compact: true,
    disabled: action.disabled,
    href: action.href,
    glyph: action.glyph,
    onClick: (event) => {
      if (action.disabled) { event.preventDefault(); return; }
      visibility.close(true);
      action.onSelect?.();
    },
  }));
  const menu = el('div', { id, role: 'menu', class: 'youlify-dropdown-menu', hidden: true, popover: 'manual', 'aria-label': label }, rows);
  const visibility = popup(trigger, menu, () => rows.filter((item) => !item.disabled && item.getAttribute('aria-disabled') !== 'true'));
  return el('div', { class: 'youlify-dropdown' + (extra ? ' ' + extra : '') }, trigger, menu);
}
