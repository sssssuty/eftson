import { referenceComponents } from './reference-components.js';

/**
 * Components sidebar: section titles are non-clickable labels.
 * Overview is rendered separately above these sections.
 * IA mirrors Figma: Foundations (tokens) + Atoms / Molecules / Components.
 * Data Grid omitted per product direction.
 */
export const dropdownItemModes = [
  { id: 'single-select', name: 'Single Select' },
  { id: 'multi-select', name: 'Multi-Select' },
];

export const componentNavSections = [
  {
    title: 'Foundations',
    items: [
      { kind: 'item', name: 'Typography' },
      { kind: 'item', name: 'Colors' },
      { kind: 'item', name: 'Icon' },
      { kind: 'item', name: 'Spacing' },
      { kind: 'item', name: 'Corner' },
    ],
  },
  {
    title: 'Atoms',
    items: [
      { kind: 'item', name: 'Alert Icon' },
      { kind: 'item', name: 'Breadcrumbs Item' },
      { kind: 'item', name: 'Button' },
      { kind: 'item', name: 'Character Count' },
      { kind: 'item', name: 'Checkbox' },
      { kind: 'item', name: 'Dropdown Menu Item', variants: dropdownItemModes },
      { kind: 'item', name: 'Divider' },
      { kind: 'item', name: 'Input Elements' },
      { kind: 'item', name: 'Chips' },
      { kind: 'item', name: 'Navigation Section Label' },
      { kind: 'item', name: 'Navigation Tab' },
      { kind: 'item', name: 'Profile Image' },
      { kind: 'item', name: 'Quick Info Header' },
      { kind: 'item', name: 'Response' },
      { kind: 'item', name: 'Status' },
      { kind: 'item', name: 'Tab Menu Item' },
      { kind: 'item', name: 'Tag' },
      { kind: 'item', name: 'Steps' },
      { kind: 'item', name: 'Radio Selection Element' },
      { kind: 'item', name: 'Shadow' },
    ],
  },
  {
    title: 'Molecules',
    items: [
      { kind: 'item', name: 'Alert' },
      { kind: 'item', name: 'Breadcrumbs' },
      { kind: 'item', name: 'Card' },
      { kind: 'item', name: 'Chip' },
      { kind: 'item', name: 'Display Form Text' },
      { kind: 'item', name: 'Input' },
      { kind: 'item', name: 'Filter Item' },
      { kind: 'item', name: 'Slider' },
      { kind: 'item', name: 'Tabs' },
      { kind: 'item', name: 'Data Table Cell' },
      { kind: 'item', name: 'Warning Banner' },
      { kind: 'item', name: 'Text Paragraph' },
      { kind: 'item', name: 'Footer' },
      { kind: 'item', name: 'Toggle' },
      { kind: 'item', name: 'Tooltips' },
      { kind: 'item', name: 'Progress Indicator' },
      { kind: 'item', name: 'Radio Selection' },
      { kind: 'item', name: 'Form List Row & Section' },
      { kind: 'item', name: 'Navigation Profile' },
    ],
  },
  {
    title: 'Components',
    items: [
      { kind: 'item', name: 'Conversational AI' },
      { kind: 'item', name: 'Date Picker' },
      { kind: 'item', name: 'Page Header' },
      { kind: 'item', name: 'Dropdown Menu' },
      { kind: 'item', name: 'Log In' },
      { kind: 'item', name: 'Filter Bar & Dropdown Menu' },
      { kind: 'item', name: 'Form List' },
      { kind: 'item', name: 'Message' },
      { kind: 'item', name: 'Navigation' },
      { kind: 'item', name: 'Pagination' },
      { kind: 'item', name: 'Popup Window' },
      { kind: 'item', name: 'Quick Info' },
      { kind: 'item', name: 'Data Table' },
      { kind: 'item', name: 'Upload & Download' },
      { kind: 'item', name: 'Progress' },
      { kind: 'item', name: 'Data Visualization Axis' },
      ...Object.keys(referenceComponents).sort().map((name) => ({ kind: 'item', name })),
    ],
  },
];

/** Flat list of nav entries (items + collapsible families) across all sections. */
export const componentNav = componentNavSections.flatMap((section) => section.items);

export function flattenNavNames(nav = componentNav) {
  const names = [];
  nav.forEach((entry) => {
    if (entry.kind === 'group') names.push(...entry.children);
    else names.push(entry.name);
  });
  return [...new Set(names)];
}

export function navGroupForComponent(name, nav = componentNav) {
  return nav.find((entry) => entry.kind === 'group' && entry.children.includes(name)) || null;
}

export function filterNavSections(query, sections = componentNavSections) {
  const q = query.trim().toLowerCase();
  if (!q) return sections;

  return sections
    .map((section) => {
      const items = section.items
        .map((entry) => {
          if (entry.kind === 'item') {
            if (entry.name.toLowerCase().includes(q)) return entry;
            const variants = entry.variants?.filter(({ name }) => name.toLowerCase().includes(q));
            return variants?.length ? { ...entry, variants } : null;
          }
          const children = entry.children.filter((name) => (
            name.toLowerCase().includes(q) || entry.name.toLowerCase().includes(q)
          ));
          return children.length ? { ...entry, children } : null;
        })
        .filter(Boolean);

      const titleMatch = section.title.toLowerCase().includes(q);
      if (!items.length && !titleMatch) return null;
      return { ...section, items: titleMatch && !items.length ? section.items : items };
    })
    .filter(Boolean);
}
