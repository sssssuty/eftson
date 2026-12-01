import { el } from '../lib/dom.js';
import { analyticsChart } from './ui/analytics.js';
import { dataTable } from './ui/data-table.js';
import { tabItem, tabs } from './ui/tabs.js';

export function tabItemSpecimen(style, state = 'Default', { withIcon = true } = {}) {
  const selected = state === 'Selected' || state === 'Selected and disabled';
  const disabled = state === 'Disabled' || state === 'Selected and disabled';
  return style === 'button'
    ? tabItem('Chart', { size: 'button', glyph: 'Chart - Area', iconOnly: true, selected, disabled })
    : tabItem('Overview', { selected, glyph: withIcon ? 'Diamond' : null });
}

const claimViews = ['Overview', 'Details', 'Activity', 'Documents', 'Notes'];
const claimCounts = [['Aetna', 12], ['Medicare', 16], ['Blue Shield', 8]];

function reportViews() {
  return [
    { title: 'Chart', glyph: 'Chart - Area', content: analyticsChart('Claims by payer',
      claimCounts.map(([payer]) => payer), [{ name: 'Claims', values: claimCounts.map(([, count]) => count) }]) },
    { title: 'Table', glyph: 'Table', content: dataTable(['Payer', 'Claims'],
      claimCounts.map(([payer, count]) => [payer, String(count)]), { caption: 'Claims by payer' }) },
  ];
}

export function tabGroupSpecimen(style, { selectedIndex = 0, disabled = false, withIcon = true } = {}) {
  const items = style === 'button'
    ? reportViews()
    : claimViews.map((title) => ({ title, glyph: withIcon ? 'Diamond' : null, content: title + ' for claim CLM-10482.' }));
  return tabs(items, { label: style === 'button' ? 'Claims by payer views' : 'Claim views', style, selectedIndex, disabled });
}

export function buttonTabState(state) {
  return el('div', { class: 'specimen-stack' }, ['Chart', 'Table'].map((title, selectedIndex) =>
    el('div', null, el('small', null, title + ' selected'),
      tabGroupSpecimen('button', { selectedIndex, disabled: state === 'Disabled' }))));
}
