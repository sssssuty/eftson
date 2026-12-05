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
  'Instruction Icon Symbol': uses(spacedText, 'Icon'),
  'Information Icon Symbol': uses(iconSurface),
  'Breadcrumbs Item': text,
  'Text Button': iconSurface,
  'Date Button': surface,
  'Icon Only Button': ['Colors', 'Corner Radius', 'Icon'],
  'Button Tab Item': ['Colors', 'Corner Radius', 'Icon', 'Spacing'],
  Checkbox: iconSurface,
  'Single Select': uses(iconSurface, 'Status', 'Category Tag'),
  'Multi-Select': uses(iconSurface, 'Checkbox', 'Status', 'Category Tag'),
  Divider: ['Colors'],
  'Inline Feedback': uses(spacedText, 'Response'),
  Selection: uses(iconSurface, 'Dropdown Menu', 'Status', 'Category Tag'),
  'Tag Selection': uses([...iconSurface, 'Shadow'], partOnly('Multi-Select'), 'Checkbox', 'Input Tag'),
  'Short Text Input': uses(surface, 'Inline Feedback'),
  'Text Area': uses(surface, 'Inline Feedback'),
  'Input Label': text,
  Chips: iconSurface,
  'Message Box': uses(iconSurface, 'Icon Only Button', 'Response'),
  'Primary Navigation Section Label': uses(spacedText, 'Icon Only Button'),
  'Navigation Profile': uses(iconSurface, 'Profile Image'),
  'Primary Navigation Option': iconSurface,
  'Secondary Navigation Option': surface,
  'Profile Image': ['Colors', 'Corner Radius'],
  Response: [...spacedText, 'Icon'],
  Status: uses(iconSurface, 'Instruction Icon Symbol'),
  'Underline Tabs Item': [...spacedText, 'Icon'],
  'Category Tag': iconSurface,
  'Input Tag': iconSurface,
  'Radio Selection Item': spacedText,
  Shadow: [],

  Breadcrumbs: uses(spacedText, 'Breadcrumbs Item'),
  'Information Card': uses(iconSurface, 'Form Display Text'),
  'Agentic Process Card': uses(iconSurface, 'Information Card', 'Form Display Text', 'Underline Tab', 'Text Button', 'File Dropzone'),
  'Onboarding Progress Card': uses(surface, 'Status'),
  'Payment Card': uses(surface, 'Text Button'),
  'Metric Card': iconSurface,
  'Functional Chip': iconSurface,
  'Tag Chip': iconSurface,
  'Color Chip': ['Colors', 'Corner Radius', 'Icon'],
  'Form Display Text': uses([...spacedText, 'Icon'], 'Text Button'),
  'Form Input': uses(spacedText, 'Input Label', 'Selection', 'Tag Selection', 'Short Text Input', 'Text Area', 'Inline Feedback'),
  'Filter Item': uses(iconSurface, 'Dropdown Menu', 'Text Button', 'Icon Only Button'),
  Slider: spacedText,
  'Toast': uses(surface, 'Instruction Icon Symbol'),
  'Table Header Cell': uses(iconSurface, 'Checkbox'),
  'Table Content Cell': uses(iconSurface, 'Checkbox', 'Text Button', 'Short Text Input', 'Status', 'Category Tag', 'Toggle', 'Progress'),
  'Heatmap Cell': uses(iconSurface, 'Text Button'),
  'Warning Banner': uses(iconSurface, 'Text Button'),
  Footer: text,
  Toggle: surface,
  Tooltips: surface,
  Progress: surface,
  'Progress Indicator': spacedText,
  Steps: uses(spacedText, 'Instruction Icon Symbol'),
  'Radio Selection': uses(spacedText, 'Radio Selection Item'),
  'Form List Row and Section': uses(spacedText, 'Input Label', 'Short Text Input', 'Selection'),
  'Navigation Header': uses(iconSurface, 'Logo', 'Icon Only Button', 'Navigation Profile'),
  'Navigation Section': uses(iconSurface, 'Primary Navigation Section Label', 'Primary Navigation Option', 'Secondary Navigation Option'),
  'Navigation Footer': uses(iconSurface, 'Icon Only Button', 'Primary Navigation Option', 'Navigation Profile'),

  'Conversation Text Blurb': surface,
  'Date Picker': uses([...iconSurface, 'Shadow'], 'Date Button'),
  'Page Header': uses(iconSurface, 'Breadcrumbs', 'Form Display Text', 'Status', 'Category Tag', 'Underline Tab', 'Text Button', 'Icon Only Button'),
  'Underline Tab': uses(spacedText, 'Underline Tabs Item'),
  'Button Tab': uses(surface, 'Button Tab Item'),
  'Dropdown Menu': uses([...iconSurface, 'Shadow'], partOnly('Single Select'), partOnly('Multi-Select')),
  'Log In': uses(spacedText, 'Logo', 'Short Text Input', 'Text Button'),
  'Filter Bar & Dropdown Menu': uses(spacedText, 'Filter Item', 'Short Text Input'),
  'Form List': uses(surface, 'Form List Row and Section', 'Text Button', 'Form Display Text'),
  Message: surface,
  'Primary Navigation': uses(iconSurface, 'Navigation Header', 'Navigation Section', 'Navigation Footer'),
  'Secondary Navigation': uses(surface, 'Secondary Navigation Option'),
  Pagination: uses(iconSurface, partOnly('Selection'), partOnly('Short Text Input'), 'Date Button', 'Icon Only Button'),
  'Loading Popup': uses([...surface, 'Shadow'], 'Instruction Icon Symbol'),
  'Warning Popup': uses([...surface, 'Shadow'], 'Instruction Icon Symbol', 'Text Button'),
  'Input Popup': uses([...surface, 'Shadow'], 'Short Text Input', 'Text Button', 'Response'),
  'Primary Table': uses(iconSurface, partOnly('Table Header Cell'), partOnly('Table Content Cell')),
  'Secondary Table': uses(surface, 'Table Header Cell', partOnly('Table Content Cell'), 'Status'),
  'File Upload': uses(iconSurface, 'Icon Only Button', 'Information Icon Symbol'),
  'Analytics Chart': uses(iconSurface, 'Text Button'),
  Heatmap: uses(spacedText, partOnly('Table Header Cell'), 'Heatmap Cell'),
  'Heatmap 2': uses(surface, 'Card', partOnly('Table Header Cell'), 'Category Tag', 'Text Button'),
  'Dot Graph 2': uses(surface, 'Card', 'Text Button'),
  'Ranked Breakdown': uses(surface, 'Text Button'),
  'File Dropzone': uses(iconSurface, 'Text Button', 'Response'),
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
    molecules: parts.filter((part) => part.group === 'Molecules'),
    components: parts.filter((part) => part.group === 'Components'),
  };
}

const catalogConsumers = new Map();
for (const entry of entries.values()) {
  if (entry.variants && entry.name === entry.page) continue;
  for (const { name: dependency } of directDependencies(entry) || []) {
    if (!catalogConsumers.has(dependency)) catalogConsumers.set(dependency, []);
    const list = catalogConsumers.get(dependency);
    if (list.some((item) => item.name === entry.name && item.page === entry.page && item.mode === entry.mode)) continue;
    list.push({ name: entry.name, page: entry.page, mode: entry.mode || null, group: entry.group });
  }
}

/** Find the direct catalog consumers of an entry or its active variant. */
export function catalogComponentConsumers(name, modeId) {
  const variant = entries.get(name)?.variants?.find(({ id }) => id === modeId);
  return catalogConsumers.get(variant?.name) || catalogConsumers.get(name) || [];
}
