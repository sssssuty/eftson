import { componentNavSections, flattenNavNames } from './componentNav.js';
import { referenceComponents } from './reference-components.js';
import { componentDescriptions } from './components.js';
import { graphDefinitions } from './graphs.js';

const interactive = new Set([
  ...Object.keys(graphDefinitions),
  'Breadcrumbs Item', 'Button', 'Character Count', 'Checkbox', 'Dropdown Menu Item', 'Input Elements', 'Chips',
  'Navigation Tab', 'Radio Selection Item', 'Breadcrumbs', 'Chip', 'Input Tag',
  'Input', 'Message Box', 'Filter Item', 'Slider', 'Underline Tab', 'Button Tab', 'Table Header Cell', 'Table Content Cell', 'Warning Banner', 'Toggle',
  'Tooltips', 'Radio Selection', 'Navigation Profile', 'Conversational AI', 'Date Picker',
  'Dropdown Menu', 'Log In', 'Filter Bar & Dropdown Menu', 'Form List', 'Navigation',
  'Product Sidebar', 'Analytics Chart', 'Heatmap', 'Resolution Section', 'File Dropzone',
  'Pagination', 'Popup Window', 'Quick Info', 'Data Table', 'Upload File Window', 'Upload File',
]);

const registered = {
  'Page Header': 'heading',
  'Data Table': 'queue',
  'Filter Bar & Dropdown Menu': 'queue',
  'Popup Window': 'popup',
  'System Notification Popup': 'note',
  'Warning Banner': 'note',
  'Conversational AI': 'chat',
  'Data Visualization Axis': 'chart',
  'Analytics Chart': 'analytics-report',
  'Resolution Section': 'denial-resolution',
};

export const inventory = componentNavSections.flatMap(({ title: group, items }) => flattenNavNames(items).map((name) => ({
  name,
  group,
  description: referenceComponents[name]?.description || componentDescriptions[name] || 'A reusable ' + name.toLowerCase() + ' for Youlify interfaces.',
  level: group === 'Foundations' ? 'Token reference' : interactive.has(name) ? 'Interactive example' : 'Static specimen',
  registry: registered[name],
})));
