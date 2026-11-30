import { dialog, showDialog } from './components/ui/dialog.js';
import { actionDropdown } from './components/ui/dropdown.js';
import { icon } from './components/ui/icon.js';
import { navigationSectionLabel } from './components/ui/surfaces.js';
import { filterNavSections } from './data/componentNav.js';
import { docs } from './data/design.js';
import { inventory } from './data/inventory.js';
import { patterns } from './data/patterns.js';
import { button, el, input } from './lib/dom.js';
import { componentHref, parseRoute } from './lib/routing.js';
import { catalogPage, componentPage, docPage, pageHeading } from './pages/library.js';
import { patternLibrary, patternPage } from './pages/patterns.js';
import { playground } from './pages/playground.js';
import { homePage, templatesPage } from './pages/resources.js';
import { renderPrototype } from './prototype/render.js';
import { readSharedSpec, resolveSharedReview } from './prototype/share.js';

const root = document.getElementById('root');
const sharedSpec = readSharedSpec();
const nav = [
  ['docs', 'Docs', '#/docs/getting-started'],
  ['components', 'Components', '#/components/all'],
  ['patterns', 'Patterns', '#/patterns'],
  ['templates', 'Templates', '#/templates'],
  ['playground', 'Playground', '#/playground'],
];

function navigation(route, className, label) {
  return el('nav', { class: className, 'aria-label': label }, nav.map(([id, name, href]) => el('a', {
    href, 'aria-current': route.section === id ? 'page' : null,
  }, name)));
}

function openSearch() {
  if (document.querySelector('dialog[open]')) return;
  const items = [
    ...docs.map((doc) => ({ name: doc.title, detail: 'Docs', href: '#/docs/' + doc.id })),
    ...inventory.map((item) => ({ name: item.name, detail: item.group, href: componentHref(item.name) })),
    ...patterns.map(({ name, group, id }) => ({ name, detail: group, href: '#/patterns/' + id })),
    ...nav.slice(2).map(([, name, href]) => ({ name, detail: 'Workspace', href })),
  ];
  const query = input({ type: 'search', placeholder: 'Search Youlify Build', 'aria-label': 'Search Youlify Build', autofocus: true });
  const results = el('div', { class: 'search-results' });
  const modal = dialog('Search Youlify Build', el('div', { class: 'dialog-body' }, query, results), 'search-dialog');
  function update() {
    const matching = items.filter(({ name, detail }) => (name + ' ' + detail).toLowerCase().includes(query.value.trim().toLowerCase()));
    results.replaceChildren(...matching.slice(0, 12).map(({ name, detail, href }) =>
      el('a', { href, onClick: () => modal.close() }, el('span', null, name), el('small', null, detail))));
    if (!matching.length) results.append(el('p', { role: 'status' }, 'No results found.'));
  }
  query.addEventListener('input', update);
  query.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      results.querySelector('a')?.focus();
    }
    if (event.key === 'Enter') results.querySelector('a')?.click();
  });
  update();
  showDialog(modal);
}

function sideNavigation(route) {
  if (route.section === 'docs') {
    return el('aside', { class: 'side-nav' }, el('nav', { 'aria-label': 'Documentation' },
      navigationSectionLabel('Guidance'), docs.map((page) =>
        el('a', { href: '#/docs/' + page.id, 'aria-current': page.id === route.page.id ? 'page' : null }, page.title))));
  }
  const results = el('div', null);
  const search = input({ type: 'search', placeholder: 'Filter components', 'aria-label': 'Filter sidebar components' });
  function componentLink({ name, variants }, searching) {
    const href = componentHref(name);
    const current = name === route.title;
    if (!variants) return el('a', { href, 'aria-current': current ? 'page' : null }, name);
    return el('details', { class: 'side-nav-family', open: current || searching },
      el('summary', { class: current ? 'has-current' : null }, name, icon('chevronRight', { size: 12 })),
      el('div', { class: 'side-nav-children' }, variants.map(({ id, name: label }) =>
        el('a', { href: href + '?mode=' + id, 'aria-current': current && route.mode?.id === id ? 'page' : null }, label))));
  }
  function update() {
    const filter = search.value.trim();
    results.replaceChildren(...filterNavSections(filter).map(({ title, items }) =>
      el('div', { class: 'side-nav-group' }, navigationSectionLabel(title), items.map((item) => componentLink(item, Boolean(filter))))));
  }
  search.addEventListener('input', update);
  update();
  return el('aside', { class: 'side-nav' }, el('nav', { 'aria-label': 'Component catalog' },
    el('a', { href: '#/components/all', 'aria-current': ['all', 'overview'].includes(route.type) ? 'page' : null }, 'All components'),
    search, results));
}

function content(route) {
  switch (route.section) {
    case 'home': return homePage();
    case 'templates': return templatesPage();
    case 'patterns': return route.pattern ? patternPage(route.pattern) : patternLibrary();
    case 'playground': return playground(route.params);
    case 'docs': return docPage(route.page);
    case 'components':
      if (route.type === 'component') return componentPage(route.title, route.mode);
      if (route.type === 'changelog') return el('article', { class: 'reading-page' },
        pageHeading('Changelog', 'Youlify Build brings the component catalog, prototype templates, and workflow guidance into one workspace.'),
        button('Browse components', { href: '#/components/all' }));
      return catalogPage();
    default: return el('article', { class: 'reading-page' },
      pageHeading('Page unavailable', 'Open the component catalog or return to the workspace.'),
      button('Back to Youlify Build', { href: '#/' }));
  }
}

function renderSharedReview() {
  document.querySelectorAll('dialog[open]').forEach((modal) => modal.close());
  const active = resolveSharedReview(sharedSpec, window.location.hash);
  const title = active.nodes[0].props.title;
  document.title = title + ' · Youlify Build review';
  root.replaceChildren(
    el('header', { class: 'site-header' },
      el('div', { class: 'brand', 'aria-label': 'Youlify Build' }, el('span', { class: 'brand-logo', 'aria-hidden': true }), el('strong', null, 'Build')),
      el('span', { class: 'review-sample-label' }, 'Sample data'),
      el('div', { class: 'native-row' },
        active !== sharedSpec && button('Back to shared prototype', { href: '#', tone: 'text', size: 'sm' }),
        button('Reset sample data', { onClick: renderSharedReview }))),
    el('main', { class: 'review-page' }, renderPrototype(active)));
}

function renderRoute() {
  document.querySelectorAll('dialog[open]').forEach((modal) => modal.close());
  const route = parseRoute();
  const oldSidebar = root.querySelector('.side-nav');
  const activeComponent = document.activeElement?.closest('.side-nav a')?.getAttribute('href');
  const sidebarScroll = oldSidebar?.scrollTop || 0;
  const sidebar = route.section === 'docs' || route.section === 'components';
  const mobile = actionDropdown('Menu', [
    ...nav.map(([, label, href]) => ({ label, href })),
    ...(route.section === 'docs' ? docs.slice(1).map((page) => ({ label: page.title, href: '#/docs/' + page.id })) : []),
  ], { class: 'mobile-nav' });
  const header = el('header', { class: 'site-header' },
    el('a', { class: 'brand', href: '#/', 'aria-label': 'Youlify Build home' },
      el('span', { class: 'brand-logo', 'aria-hidden': true }), el('strong', null, 'Build')),
    navigation(route, 'primary-nav desktop-nav', 'Primary navigation'),
    el('div', { class: 'header-actions' },
      button([icon('search'), el('span', null, 'Search'), el('kbd', { 'aria-hidden': true }, '⌘ K')], {
        tone: 'text', class: 'site-search', 'aria-label': 'Search', onClick: openSearch,
      }), mobile));
  document.title = route.section === 'home' ? 'Youlify Build'
    : (route.mode?.description ? route.mode.name : route.title) + ' · Youlify Build';
  root.replaceChildren(el('a', { class: 'skip-link', href: '#main-content', onClick: (event) => {
    event.preventDefault();
    document.getElementById('main-content').focus();
  } }, 'Skip to content'), header,
  el('div', { class: 'site-content' + (sidebar ? ' has-sidebar' : '') },
    sidebar && sideNavigation(route),
    el('main', { id: 'main-content', tabIndex: -1 }, content(route))),
  el('footer', { class: 'site-footer' },
    el('a', { href: '#/' }, 'Youlify Build'),
    el('a', { href: '#/docs/writing-style' }, 'Writing style')));
  const nextSidebar = root.querySelector('.side-nav');
  if (oldSidebar && nextSidebar) nextSidebar.scrollTop = sidebarScroll;
  if (activeComponent && nextSidebar) {
    [...nextSidebar.querySelectorAll('a')].find((link) => link.getAttribute('href') === activeComponent)?.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

if (sharedSpec) {
  window.addEventListener('hashchange', () => {
    renderSharedReview();
    window.scrollTo(0, 0);
  });
  renderSharedReview();
} else {
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });
  renderRoute();
}
