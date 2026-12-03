import { componentNavSections } from './componentNav.js';
import { graphDefinitions } from './graphs.js';

const text = ['Typography', 'Colors'];
const spacedText = [...text, 'Spacing'];
const surface = [...spacedText, 'Corner Radius'];
const iconSurface = [...surface, 'Icon'];
const uses = (foundations, ...parts) => [...foundations, ...parts];
const partOnly = (name) => ({ name, includeChildren: false });

// List what the component itself uses. Descendant dependencies are resolved from the same catalog.
const direct = {
  ...Object.fromEntries(Object.keys(graphDefinitions).map((name) => [name, uses(surface, 'Card', 'Text Button')])),
  'Icon Symbol': ['Colors', 'Icon', 'Typography'],
  'Breadcrumbs Item': text,
  'Text Button': iconSurface,
  'Date Button': surface,
  'Icon Only Button': ['Colors', 'Corner Radius', 'Icon'],
  'Button Tab Item': ['Colors', 'Corner Radius', 'Icon', 'Spacing'],
  'Character Count': text,
  Checkbox: iconSurface,
  'Single Select': uses(iconSurface, 'Status', 'Category Tag'),
  'Multi-Select': uses(iconSurface, 'Checkbox', 'Status', 'Category Tag'),
  Divider: ['Colors'],
  'Inline Feedback': uses(spacedText, 'Response', 'Character Count'),
  Selection: uses(iconSurface, 'Dropdown Menu', 'Status', 'Category Tag'),
  'Tag Selection': uses([...iconSurface, 'Shadow'], partOnly('Multi-Select'), 'Checkbox', 'Input Tag'),
  'Short Text Input': surface,
  'Text Area': surface,
  Chips: iconSurface,
  'Message Box': uses(iconSurface, 'Text Area', 'Icon Only Button', 'Inline Feedback'),
  'Navigation Section Label': text,
  'Primary Navigation Option': iconSurface,
  'Secondary Navigation Option': surface,
  'Profile Image': ['Colors', 'Corner Radius'],
  'Quick Info Header': [...spacedText, 'Icon'],
  Response: [...spacedText, 'Icon'],
  Status: iconSurface,
  'Underline Tabs Item': [...spacedText, 'Icon'],
  'Category Tag': iconSurface,
  'Input Tag': iconSurface,
  Steps: spacedText,
  'Radio Selection Item': spacedText,
  Shadow: [],

  Breadcrumbs: uses(spacedText, 'Breadcrumbs Item'),
  Card: uses(surface, 'Display Form Text'),
  'Functional Chip': iconSurface,
  'Tag Chips': iconSurface,
  'Color Chips': ['Colors', 'Corner Radius', 'Icon'],
  'Display Form Text': spacedText,
  Input: uses(spacedText, 'Selection', 'Tag Selection', 'Short Text Input', 'Text Area'),
  'Filter Item': uses(iconSurface, 'Dropdown Menu', 'Text Button', 'Icon Only Button'),
  Slider: spacedText,
  'Toast': uses(surface, 'Icon Symbol'),
  'Table Header Cell': uses(iconSurface, 'Checkbox'),
  'Table Content Cell': uses(iconSurface, 'Checkbox', 'Text Button', 'Short Text Input', 'Status', 'Category Tag', 'Toggle', 'Progress'),
  'Warning Banner': uses(iconSurface, 'Text Button'),
  'Text Paragraph': text,
  Footer: text,
  Toggle: surface,
  Tooltips: uses(iconSurface, 'Text Button'),
  'Progress Indicator': spacedText,
  'Radio Selection': uses(spacedText, 'Radio Selection Item'),
  'Form List Row & Section': uses(spacedText, 'Short Text Input', 'Dropdown Menu'),
  'Navigation Profile': uses(iconSurface, 'Profile Image'),

  'Conversation Text Blurb': surface,
  'Date Picker': uses([...iconSurface, 'Shadow'], 'Date Button'),
  'Page Header': uses(iconSurface, 'Breadcrumbs', 'Display Form Text', 'Status', 'Category Tag', 'Underline Tab', 'Text Button', 'Icon Only Button'),
  'Underline Tab': uses(spacedText, 'Underline Tabs Item'),
  'Button Tab': uses(surface, 'Button Tab Item'),
  'Dropdown Menu': uses([...iconSurface, 'Shadow'], partOnly('Single Select')),
  'Log In': uses(spacedText, 'Short Text Input', 'Text Button'),
  'Filter Bar & Dropdown Menu': uses(spacedText, 'Filter Item', 'Short Text Input'),
  'Form List': uses(surface, 'Form List Row & Section', 'Text Button', 'Display Form Text'),
  Message: surface,
  Navigation: uses(iconSurface, 'Primary Navigation Option', 'Secondary Navigation Option', 'Navigation Section Label', 'Profile Image', 'Icon Only Button'),
  Pagination: uses(iconSurface, 'Dropdown Menu', 'Short Text Input', 'Text Button', 'Icon Only Button'),
  'Loading Popup': uses([...surface, 'Shadow'], 'Icon Symbol'),
  'Warning Popup': uses([...surface, 'Shadow'], 'Icon Symbol', 'Text Button'),
  'Input Popup': uses([...surface, 'Shadow'], 'Short Text Input', 'Text Button', 'Response'),
  'Quick Info': uses(iconSurface, 'Quick Info Header'),
  'Data Table': uses(surface, 'Table Header Cell', 'Table Content Cell', 'Filter Bar & Dropdown Menu', 'Pagination', 'Popup Window', 'Chip', 'Secondary Table'),
  'Secondary Table': uses(surface, 'Table Header Cell', partOnly('Table Content Cell'), 'Status'),
  'Upload File Window': uses([...surface, 'Shadow'], 'File Dropzone', 'Upload File', 'Text Button', 'Icon Only Button'),
  'Upload File': uses(iconSurface, 'Icon Only Button'),
  Progress: text,
  'Data Visualization Axis': surface,
  'Product Sidebar': uses(iconSurface, 'Navigation Section Label', 'Text Button', 'Icon Only Button'),
  'Metric Card': iconSurface,
  'Analytics Chart': uses(iconSurface, 'Text Button'),
  Heatmap: uses(spacedText, 'Text Button'),
  'Ranked Breakdown': surface,
  'Resolution Section': iconSurface,
  'File Dropzone': uses(iconSurface, 'Text Button', 'Response'),
  'Document Preview': surface,
  'Claim Comparison': spacedText,
};

const entries = new Map();
for (const { title: group, items } of componentNavSections) {
  for (const { name, variants, children } of items) {
    if (children) {
      for (const child of children) entries.set(child, { name: child, group, page: child });
      continue;
    }
    entries.set(name, { name, group, page: name, variants });
    for (const { id, name: variant } of variants || []) {
      entries.set(variant, { name: variant, group, page: name, mode: id });
    }
  }
}

export function directDependencies(entry) {
  const dependencies = entry.variants ? entry.variants.flatMap(({ name }) => direct[name] || []) : direct[entry.name];
  return dependencies?.map((part) => typeof part === 'string' ? { name: part, includeChildren: true } : part);
}

export function composition(name, mode) {
  const family = entries.get(name);
  const entry = mode && family?.variants ? entries.get(family.variants.find(({ id }) => id === mode)?.name) : family;
  const expanded = new Set([entry?.name, entry?.page]);
  const parts = new Map();
  function walk(current) {
    for (const { name: dependency, includeChildren } of (current && directDependencies(current)) || []) {
      if (dependency === entry.name || dependency === entry.page) continue;
      const part = entries.get(dependency);
      if (!part) continue;
      parts.set(dependency, part);
      if (includeChildren && !expanded.has(dependency)) {
        expanded.add(dependency);
        walk(part);
      }
    }
  }
  walk(entry);
  return [...parts.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function compositionTags(name, mode) {
  const parts = composition(name, mode);
  const isFoundation = (part) => part.group === 'Foundations' || part.name === 'Shadow';
  return {
    atoms: parts.filter((part) => part.group === 'Atoms' && !isFoundation(part)),
    foundations: parts.filter(isFoundation),
  };
}
