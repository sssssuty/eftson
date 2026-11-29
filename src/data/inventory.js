import { componentNavSections } from './componentNav.js';
import { componentDescriptions } from './components.js';

const interactive = new Set([
  'Breadcrumbs Item', 'Button', 'Checkbox', 'Dropdown Menu Item', 'Input Elements', 'Chips',
  'Navigation Tab', 'Radio Selection Element', 'Breadcrumbs', 'Chip',
  'Input', 'Filter Item', 'Slider', 'Tabs', 'Data Table Cell', 'Warning Banner', 'Toggle',
  'Tooltips', 'Radio Selection', 'Navigation Profile', 'Conversational AI', 'Date Picker',
  'Dropdown Menu', 'Log In', 'Filter Bar & Dropdown Menu', 'Form List', 'Navigation',
  'Pagination', 'Popup Window', 'Quick Info', 'Data Table', 'Upload & Download',
]);

const registered = {
  'Page Header': 'heading',
  'Data Table': 'queue',
  'Filter Bar & Dropdown Menu': 'queue',
  'Popup Window': 'queue',
  Alert: 'note',
  'Warning Banner': 'note',
  'Conversational AI': 'chat',
  'Data Visualization Axis': 'chart',
};

export const inventory = componentNavSections.flatMap(({ title: group, items }) => items.map(({ name }) => ({
  name,
  group,
  description: componentDescriptions[name] || 'A reusable ' + name.toLowerCase() + ' for Youlify interfaces.',
  level: group === 'Foundations' ? 'Token reference' : interactive.has(name) ? 'Interactive example' : 'Static specimen',
  registry: registered[name],
})));
