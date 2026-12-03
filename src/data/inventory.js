import { componentNavSections, flattenNavNames } from './componentNav.js';
import { referenceComponents } from './reference-components.js';
import { componentDescriptions } from './components.js';
import { graphDefinitions } from './graphs.js';

const interactive = new Set([
  ...Object.keys(graphDefinitions),
  'Breadcrumbs Item', 'Inline Feedback', 'Checkbox', 'Input Elements', 'Chips',
  'Radio Selection Item', 'Breadcrumbs', 'Chip', 'Input Tag',
  'Input', 'Message Box', 'Filter Item', 'Slider', 'Underline Tab', 'Button Tab', 'Table Header Cell', 'Table Content Cell', 'Warning Banner', 'Toggle',
  'Radio Selection', 'Navigation Profile', 'Date Picker',
  'Log In', 'Filter Bar & Dropdown Menu', 'Form List', 'Navigation',
  'Analytics Chart', 'Heatmap', 'File Dropzone',
  'Pagination', 'Popup Window', 'Primary Table', 'Upload File',
]);

const registered = {
  'Page Header': 'heading',
  'Primary Table': 'queue',
  'Filter Bar & Dropdown Menu': 'queue',
  'Popup Window': 'popup',
  'Toast': 'note',
  'Warning Banner': 'note',
  'Line Graph': 'chart',
  'Analytics Chart': 'analytics-report',
};

export const inventory = componentNavSections.flatMap(({ title: group, items }) => flattenNavNames(items).map((name) => ({
  name,
  group,
  description: referenceComponents[name]?.description || componentDescriptions[name] || 'A reusable ' + name.toLowerCase() + ' for Youlify interfaces.',
  level: group === 'Foundations' ? 'Token reference' : interactive.has(name) ? 'Interactive example' : 'Static specimen',
  registry: registered[name],
})));
