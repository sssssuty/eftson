import { button, el } from '../../lib/dom.js';
import { dropdownItem, positionDropdown } from './dropdown.js';
import { icon } from './icon.js';
import { shortTextInput } from './input-elements.js';

let sequence = 0;

export function autocompleteInput({ value = '', suggestions, onSelect, label }) {
  const id = 'youlify-autocomplete-' + ++sequence;
  const input = shortTextInput({ value });
  input.autocomplete = 'off';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', id);
  input.setAttribute('aria-expanded', 'false');
  const menu = el('div', { id, role: 'listbox', 'aria-label': label, class: 'youlify-dropdown-menu', hidden: true, popover: 'manual',
    onMouseDown: (event) => event.preventDefault() });
  const clear = button(icon('close', { size: 12 }), {
    class: 'youlify-autocomplete-clear is-icon-only', tone: 'text', size: 'sm',
    'aria-label': 'Clear ' + label, hidden: !value, onClick: () => { choose(''); input.focus(); },
  });
  const control = el('div', { class: 'youlify-autocomplete' }, input, clear, menu);
  let selection = value;
  let options = [];
  let active = -1;
  let openScope;
  const position = () => positionDropdown(menu, input);

  function close() {
    openScope?.abort();
    openScope = undefined;
    if (menu.matches(':popover-open')) menu.hidePopover();
    menu.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function choose(name) {
    selection = input.value = name;
    clear.hidden = !name;
    close();
    onSelect(name);
  }

  function update() {
    clear.hidden = !input.value && !selection;
    options = suggestions(input.value);
    active = -1;
    input.removeAttribute('aria-activedescendant');
    if (!options.length) return close();
    menu.replaceChildren(...options.map((name, index) => {
      const row = dropdownItem(name, { onClick: () => choose(name) });
      row.id = id + '-' + index;
      return row;
    }));
    if (!openScope) {
      openScope = new AbortController();
      const { signal } = openScope;
      menu.hidden = false;
      menu.showPopover?.();
      input.setAttribute('aria-expanded', 'true');
      window.addEventListener('resize', position, { signal });
      window.addEventListener('hashchange', close, { signal, once: true });
      document.addEventListener('scroll', (event) => { if (!menu.contains(event.target)) position(); }, { signal, capture: true });
    }
    position();
  }

  function restoreSelection() {
    input.value = selection;
    clear.hidden = !selection;
    close();
  }

  input.addEventListener('input', update);
  control.addEventListener('focusout', (event) => {
    if (!control.contains(event.relatedTarget)) restoreSelection();
    else close();
  });
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      restoreSelection();
      return;
    }
    if (event.key === 'Enter' && !menu.hidden) {
      event.preventDefault();
      choose(options[Math.max(active, 0)]);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (menu.hidden) update();
    if (menu.hidden) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    active = active < 0 && step < 0 ? options.length - 1 : (active + step + options.length) % options.length;
    for (const [index, row] of Array.from(menu.children).entries()) row.setAttribute('aria-selected', String(index === active));
    const row = menu.children[active];
    input.setAttribute('aria-activedescendant', row.id);
    row.scrollIntoView({ block: 'nearest' });
  });
  return control;
}
