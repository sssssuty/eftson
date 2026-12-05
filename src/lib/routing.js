import { allComponents, componentSlugs, slugRedirects } from '../data/components.js';
import { buttonModes, cardModes, chipModes, dropdownItemModes, inputElementModes, popupModes } from '../data/componentNav.js';
import { docs, legacyDocRoutes } from '../data/design.js';
import { findPattern } from '../data/patterns.js';
import { publishedTemplates } from '../data/templates.js';

const componentModes = new Map([
  ['Chip', chipModes],
  ['Card', cardModes],
  ['Button', buttonModes],
  ['Form Input Element', inputElementModes],
  ['Popup Window', popupModes],
]);

export function slugify(name) {
  return componentSlugs[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function componentHref(name, mode) {
  return '#/components/' + slugify(name) + (mode ? '?mode=' + encodeURIComponent(mode) : '');
}

export function parseRoute(hash = window.location.hash) {
  const [rawPath, query = ''] = hash.slice(1).split('?');
  const path = (rawPath || '/').replace(/\/$/, '') || '/';
  const params = new URLSearchParams(query);
  if (path === '/') return { section: 'home', title: 'Youlify Prototype', params };
  if (path === '/patterns') return { section: 'patterns', title: 'Patterns', params };
  if (path.startsWith('/patterns/')) {
    const pattern = findPattern(path.split('/').at(-1));
    if (pattern) return { section: 'patterns', title: pattern.name, params, pattern };
  }
  if (path === '/templates') return { section: 'templates', title: 'Templates', params };
  if (path.startsWith('/templates/')) {
    const template = publishedTemplates.find(({ id }) => id === path.split('/').at(-1));
    if (template) return { section: 'templates', title: template.name, params, template };
  }
  if (path === '/playground') return { section: 'playground', title: 'Playground', params };
  if (path === '/components' || path === '/components/overview' || path === '/components/all') {
    return { section: 'components', type: path.endsWith('/all') ? 'all' : 'overview', title: 'Components', params };
  }
  if (path === '/components/changelog') {
    return { section: 'components', type: 'changelog', title: 'Changelog', params };
  }
  if (path.startsWith('/components/')) {
    const slug = path.split('/').at(-1);
    const title = Object.hasOwn(slugRedirects, slug) ? slugRedirects[slug] : allComponents.find((name) => slugify(name) === slug);
    if (title === 'Dropdown Menu Item') {
      const requestedMode = params.get('mode') || (slug === 'dropdown-menu-checkbox-item' ? 'multi-select' : 'single-select');
      const mode = dropdownItemModes.find(({ id }) => id === requestedMode) || dropdownItemModes[0];
      return { section: 'components', type: 'component', title, params, mode };
    }
    const modes = componentModes.get(title);
    if (modes) {
      const requestedMode = params.get('mode') || (slug === 'metric-card' ? 'metric-card' : title === 'Popup Window' ? 'warning' : null);
      const agenticCard = title === 'Card' && (slug === 'agentic-process-card' || slug === 'resolution-section'
        || (requestedMode === 'information-card' && params.get('variant') === 'resolution-section'));
      const mode = modes.find(({ id }) => id === (agenticCard ? 'agentic-process-card' : requestedMode)) || modes[0];
      return { section: 'components', type: 'component', title, params, mode };
    }
    if (title) return { section: 'components', type: 'component', title, params };
  }
  if (path === '/docs' || path.startsWith('/docs/')) {
    const id = Object.hasOwn(legacyDocRoutes, path) ? legacyDocRoutes[path] : path.split('/').at(-1) || 'getting-started';
    const page = docs.find((doc) => doc.id === id) || docs[0];
    return { section: 'docs', title: page.title, page, params };
  }
  return { section: 'missing', title: 'Page unavailable', params };
}
