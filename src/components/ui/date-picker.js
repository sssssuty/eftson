import { el } from '../../lib/dom.js';
import { dateButton } from './date-button.js';
import { icon } from './icon.js';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const dateName = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
function dateAt(year, month, day = 1) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}
const dateKey = (date) => date.toISOString().slice(0, 10);

export function datePicker({ date, mode = 'day', range = false, selected = Boolean(date), rangeEnd = '', onChange } = {}) {
  const initial = date ? new Date(date + 'T00:00:00Z') : new Date();
  let month = dateAt(initial.getUTCFullYear(), initial.getUTCMonth());
  let start = selected ? dateKey(initial) : '';
  let end = range && start ? rangeEnd : '';
  const calendar = el('div', { class: 'youlify-date-picker' + (range ? ' is-range' : ''), role: 'group',
    'aria-label': range ? 'Date range calendar' : 'Choose ' + (mode === 'day' ? 'a date' : 'a ' + mode) });

  function choose(value, key) {
    if (range && start && !end) [start, end] = [start, value].sort();
    else { start = value; end = ''; }
    draw(key);
    onChange?.(range ? [start, end] : start);
  }

  function button(label, key, content, onClick, selected) {
    return el('button', { type: 'button', 'aria-label': label, 'data-key': key,
      'aria-pressed': selected, onClick }, content);
  }

  function panel(visible, offset) {
    const year = visible.getUTCFullYear();
    const currentMonth = visible.getUTCMonth();
    const decade = Math.floor(year / 10) * 10;
    const monthTitle = monthName.format(visible);
    const step = { day: 1, month: 12, year: 120 }[mode];

    function arrow(glyph, direction, delta, unit) {
      const key = offset + '-arrow-' + delta;
      return button(direction + ' ' + unit, key, icon(glyph, { size: 12 }), () => {
        month = dateAt(month.getUTCFullYear(), month.getUTCMonth() + delta);
        draw(key);
      });
    }

    const title = mode === 'year' ? [decade + '–' + (decade + 9)] : [String(year), mode === 'day' && monthTitle];
    const unit = { year: 'decade', month: 'year', day: 'month' }[mode];
    const header = el('div', { class: 'youlify-calendar-header' },
      el('div', null, mode === 'day' && arrow('Arrow Left Double', 'Previous', -12, 'year'), arrow('chevronLeft', 'Previous', -step, unit)),
      el('div', { class: 'youlify-calendar-title', 'aria-live': 'polite' }, title.filter(Boolean).map((part) => el('span', null, part))),
      el('div', null, arrow('chevronRight', 'Next', step, unit), mode === 'day' && arrow('Arrow Right Double', 'Next', 12, 'year')));

    function option(value, label, content) {
      const key = offset + '-date-' + value;
      const endpoint = value === start.slice(0, value.length) || value === end;
      const onClick = () => choose(value, key);
      const rangePosition = range && end && value >= start && value <= end
        ? value === start ? 'start' : value === end ? 'end' : 'middle'
        : null;
      if (mode === 'day') return dateButton(content, {
        label, selected: endpoint, rangePosition, 'data-key': key, onClick,
      });
      const choice = button(label, key, content, onClick, endpoint);
      if (rangePosition) choice.dataset.range = rangePosition;
      return choice;
    }

    let cells;
    if (mode === 'day') {
      const count = dateAt(year, currentMonth + 1, 0).getUTCDate();
      const indent = (visible.getUTCDay() + 6) % 7;
      cells = [weekdays.map((day) => el('abbr', { title: day }, day[0])),
        Array.from({ length: indent }, () => el('span', { 'aria-hidden': true })),
        Array.from({ length: count }, (_, index) => {
          const day = index + 1;
          const value = dateAt(year, currentMonth, day);
          return option(dateKey(value), dateName.format(value), String(day));
        })];
    } else {
      cells = Array.from({ length: mode === 'year' ? 10 : 12 }, (_, index) => {
        if (mode === 'year') return option(String(decade + index), String(decade + index), String(decade + index));
        const label = monthName.format(dateAt(year, index));
        return option(dateKey(dateAt(year, index)).slice(0, 7), label + ' ' + year, label);
      });
    }

    const grid = el('div', { class: 'youlify-calendar-grid is-' + mode, onKeyDown: (event) => {
      const options = [...grid.querySelectorAll('button')];
      const position = options.indexOf(event.target);
      const columns = mode === 'day' ? 7 : 3;
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
      if (position < 0 || delta === undefined) return;
      event.preventDefault();
      options[position + delta]?.focus();
    } }, cells);
    return el('div', { class: 'youlify-calendar-panel' }, header, el('hr', null), grid);
  }

  function draw(focus) {
    calendar.replaceChildren(panel(month, 0));
    if (range) calendar.append(panel(dateAt(month.getUTCFullYear(), month.getUTCMonth() + 1), 1));
    if (focus) calendar.querySelector('[data-key="' + focus + '"]')?.focus({ preventScroll: true });
  }

  draw();
  return calendar;
}
