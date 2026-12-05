import { referenceComponents } from './reference-components.js';
import { graphNames } from './graphs.js';

/**
 * Components sidebar: section titles are non-clickable labels.
 * Overview is rendered separately above these sections.
 * IA mirrors Figma: Foundations (tokens) + Atoms / Molecules / Components.
 * Data Grid omitted per product direction.
 */
export const dropdownItemModes = [
  { id: 'single-select', name: 'Single Select', pageTitle: 'Single Select Dropdown Menu Item' },
  { id: 'multi-select', name: 'Multi-Select', pageTitle: 'Multi-Select Dropdown Menu Item' },
];

export const buttonModes = [
  { id: 'text-button', name: 'Text Button', description: 'Label an action with text and an optional leading or trailing icon.' },
  { id: 'icon-only-button', name: 'Icon Only Button', description: 'Show a familiar action with an icon and give the button an accessible name.' },
  { id: 'date-button', name: 'Date Button', description: 'Select a calendar day in a Date Picker.' },
];

export const inputControlModes = [
  { id: 'selection', name: 'Selection', description: 'Choose one text, tag, or status value.' },
  { id: 'tag-selection', name: 'Tag Selection', description: 'Select and remove multiple tags in one field.' },
  { id: 'short-text-input', name: 'Short Text Input', description: 'Enter a single line of free text.' },
  { id: 'text-area', name: 'Text Area', description: 'Enter multiple lines of free text in a fixed-height field.' },
];
export const inputElementModes = [
  ...inputControlModes,
  { id: 'input-label', name: 'Input Label', description: 'Identify the value an input collects.' },
];

export const cardModes = [
  { id: 'information-card', name: 'Information Card', description: 'Group related read-only fields in one surface.' },
  { id: 'agentic-process-card', name: 'Agentic Process Card', description: 'Show a proposed resolution, compare a corrected claim, or collect missing documentation.' },
  { id: 'onboarding-progress-card', name: 'Onboarding Progress Card', description: 'Show the status and time estimate for an onboarding task.' },
  { id: 'metric-card', name: 'Metric Card', description: 'Show a prominent total, rate, or amount with optional context.' },
  { id: 'payment-card', name: 'Payment Card', description: 'Show a balance and its payment action.' },
];

export const chipModes = [
  { id: 'functional-chip', name: 'Functional Chip', description: 'Toggle a workflow option or filter.' },
  { id: 'tag-chips', name: 'Tag Chip', description: 'Select labeled categories with a color and a checkmark.' },
  { id: 'color-chips', name: 'Color Chip', description: 'Select a color from the Youlify palette.' },
];

export const popupModes = [
  { id: 'loading', name: 'Loading Popup', description: 'Show progress while an operation is running.' },
  { id: 'warning', name: 'Warning Popup', description: 'Ask users to confirm an action with important consequences.' },
  { id: 'input', name: 'Input Popup', description: 'Collect the values needed for a focused task.' },
];

export const componentNavSections = [
  {
    title: 'Foundations',
    items: [
      { kind: 'item', name: 'Typography' },
      { kind: 'item', name: 'Colors' },
      { kind: 'item', name: 'Icon' },
      { kind: 'item', name: 'Spacing' },
      { kind: 'item', name: 'Corner Radius' },
      { kind: 'item', name: 'Logo' },
      { kind: 'item', name: 'Profile Image' },
    ],
  },
  {
    title: 'Atoms',
    items: [
      { kind: 'group', name: 'Icon Symbol', children: ['Instruction Icon Symbol', 'Information Icon Symbol'] },
      { kind: 'item', name: 'Breadcrumbs Item' },
      { kind: 'item', name: 'Button', variants: buttonModes },
      { kind: 'item', name: 'Checkbox' },
      { kind: 'item', name: 'Dropdown Menu Item', variants: dropdownItemModes },
      { kind: 'item', name: 'Divider' },
      { kind: 'item', name: 'Inline Feedback' },
      { kind: 'item', name: 'Form Input Element', variants: inputElementModes },
      { kind: 'item', name: 'Form Display Text' },
      { kind: 'item', name: 'Chip', variants: chipModes },
      { kind: 'item', name: 'Message Box' },
      { kind: 'group', name: 'Navigation Atoms', children: ['Primary Navigation Section Label', 'Navigation Profile', 'Primary Navigation Option', 'Secondary Navigation Option'] },
      { kind: 'item', name: 'Response' },
      { kind: 'item', name: 'Status' },
      { kind: 'group', name: 'Tab Item', children: ['Underline Tabs Item', 'Button Tab Item'] },
      { kind: 'group', name: 'Table Cell', children: ['Table Header Cell', 'Table Content Cell', 'Heatmap Cell'] },
      { kind: 'group', name: 'Tag', children: ['Input Tag', 'Category Tag'] },
      { kind: 'item', name: 'Radio Selection Item' },
      { kind: 'item', name: 'Toggle' },
      { kind: 'item', name: 'Shadow' },
    ],
  },
  {
    title: 'Molecules',
    items: [
      { kind: 'item', name: 'Breadcrumbs' },
      { kind: 'item', name: 'Card', variants: cardModes },
      { kind: 'item', name: 'Form Input' },
      { kind: 'item', name: 'Dropdown Menu' },
      { kind: 'item', name: 'Filter Item' },
      { kind: 'item', name: 'Slider' },
      { kind: 'item', name: 'Toast' },
      { kind: 'item', name: 'Warning Banner' },
      { kind: 'item', name: 'Footer' },
      { kind: 'item', name: 'Tooltips' },
      { kind: 'item', name: 'Progress' },
      { kind: 'item', name: 'Progress Indicator' },
      { kind: 'item', name: 'Steps' },
      { kind: 'item', name: 'Radio Selection' },
      { kind: 'item', name: 'Form List Row and Section' },
      { kind: 'group', name: 'Navigation Molecules', breadcrumbLabel: 'Navigation Molecule', children: ['Navigation Header', 'Navigation Section', 'Navigation Footer'] },
    ],
  },
  {
    title: 'Components',
    items: [
      { kind: 'item', name: 'Conversation Text Blurb' },
      { kind: 'item', name: 'Date Picker' },
      { kind: 'item', name: 'Page Header' },
      { kind: 'item', name: 'Log In' },
      { kind: 'item', name: 'Filter Bar & Dropdown Menu' },
      { kind: 'item', name: 'Form List' },
      { kind: 'item', name: 'Message' },
      { kind: 'group', name: 'Navigation', children: ['Primary Navigation', 'Secondary Navigation'] },
      { kind: 'item', name: 'Pagination' },
      { kind: 'item', name: 'Popup Window', variants: popupModes },
      { kind: 'group', name: 'Tabs', children: ['Underline Tab', 'Button Tab'] },
      { kind: 'group', name: 'Table', children: ['Primary Table', 'Secondary Table'] },
      { kind: 'item', name: 'File Upload' },
      ...Object.keys(referenceComponents).filter((name) => !graphNames.includes(name)).sort().map((name) => ({ kind: 'item', name })),
    ],
  },
  {
    title: 'Graphs',
    items: graphNames.map((name) => ({ kind: 'item', name })),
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
