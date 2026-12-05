import { dialog, showDialog } from './components/ui/dialog.js';
import { actionDropdown } from './components/ui/dropdown.js';
import { icon } from './components/ui/icon.js';
import { youlifyLogo } from './components/ui/logo.js';
import { selectionInput, shortTextInput } from './components/ui/input-elements.js';
import { navigationSectionLabel } from './components/ui/surfaces.js';
import { searchComponentSidebar } from './data/component-search.js';
import { docs } from './data/design.js';
import { patterns } from './data/patterns.js';
import { publishedTemplates as templates } from './data/templates.js';
import { button, el, field, input } from './lib/dom.js';
import { componentHref, parseRoute } from './lib/routing.js';
import { catalogPage, componentPage, docPage, pageHeading } from './pages/library.js';
import { patternLibrary, patternPage } from './pages/patterns.js';
import { playground } from './pages/playground.js';
import { homePage, templatePage, templatesPage } from './pages/resources.js';
import { designIndex } from './prototype/design-index.js';
import { renderPrototype } from './prototype/render.js';
import { readSharedSpec, resolveSharedReview } from './prototype/share.js';

const root = document.getElementById('root');
let sidebarMatch = 'name';
let sidebarSelection = '';
const sidebarFamilyOpen = new Map();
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
    ...designIndex.map(({ name, group, page, mode, type, id, description, required, optional, aliases }) => ({
      name, detail: page ? group : `${type === 'template' ? 'Template' : 'Pattern'} · ${group}`, description,
      terms: [required, optional, ...(aliases ?? [])].join(' '),
      href: page ? componentHref(page, mode) : `#/${type}s/${id}`,
    })),
    ...nav.slice(2).map(([, name, href]) => ({ name, detail: 'Workspace', href })),
  ];
  const query = input({ type: 'search', placeholder: 'Search Youlify Prototype', 'aria-label': 'Search Youlify Prototype', autofocus: true });
  const results = el('div', { class: 'search-results' });
  const modal = dialog('Search Youlify Prototype', el('div', { class: 'dialog-body' }, query, results), 'search-dialog');
  function update() {
    const term = query.value.trim().toLowerCase();
    const matching = items.filter(({ name, detail, description, terms }) => [name, detail, description, terms].join(' ').toLowerCase().includes(term))
      .sort((left, right) => Number(right.name.toLowerCase().includes(term)) - Number(left.name.toLowerCase().includes(term)));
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

function sidebarNavigation(label, ...children) {
  return el('aside', { class: 'side-nav' }, el('nav', { 'aria-label': label }, children));
}

function sideNavigation(route) {
  if (route.section === 'docs') {
    return sidebarNavigation('Documentation',
      navigationSectionLabel('Guidance'), docs.map((page) =>
        el('a', { href: '#/docs/' + page.id, 'aria-current': page.id === route.page.id ? 'page' : null }, page.title)));
  }
  if (route.section === 'patterns') {
    const groups = [...new Set(patterns.map((pattern) => pattern.group))];
    return sidebarNavigation('Patterns',
      el('a', { href: '#/patterns', 'aria-current': route.pattern ? null : 'page' }, 'All patterns'),
      groups.map((group) => el('div', { class: 'side-nav-group' },
        navigationSectionLabel(group), patterns.filter((pattern) => pattern.group === group).map(({ id, name }) => el('a', {
          href: '#/patterns/' + id, 'aria-current': id === route.pattern?.id ? 'page' : null,
        }, name)))));
  }
  if (route.section === 'templates') {
    const groups = [...new Set(templates.map(({ category }) => category))];
    return sidebarNavigation('Templates',
      el('a', { href: '#/templates', 'aria-current': route.template ? null : 'page' }, 'All templates'),
      groups.map((group) => el('div', { class: 'side-nav-group' }, navigationSectionLabel(group),
        templates.filter(({ category }) => category === group).map(({ id, name }) => el('a', {
          href: '#/templates/' + id, 'aria-current': id === route.template?.id ? 'page' : null,
        }, name)))));
  }
  const results = el('div', { class: 'side-nav-groups' });
  const match = selectionInput([
    { value: 'name', label: 'Name Contains' }, { value: 'includes', label: 'Component Includes' },
  ], { label: 'Logic', value: sidebarMatch });
  const searchLabel = 'Atom or Component Name';
  const search = shortTextInput({ label: searchLabel, value: sidebarSelection });
  function componentLink({ name, variants, children }, searching) {
    const current = children ? children.includes(route.title) : name === route.title;
    if (!variants && !children) {
      return el('a', { href: componentHref(name), 'aria-current': current ? 'page' : null }, name);
    }
    const links = children
      ? children.map((child) => el('a', {
        href: componentHref(child), 'aria-current': child === route.title ? 'page' : null,
      }, child))
      : variants.map(({ id, name: label }) => el('a', {
        href: componentHref(name, id), 'aria-current': current && route.mode?.id === id ? 'page' : null,
      }, label));
    const open = sidebarFamilyOpen.get(name) ?? (current || searching);
    if (open) sidebarFamilyOpen.set(name, true);
    const family = el('details', { class: 'side-nav-family', open },
      el('summary', { class: current ? 'has-current' : null, onClick: (event) => {
        event.preventDefault();
        family.open = !family.open;
        sidebarFamilyOpen.set(name, family.open);
      } }, name, icon('chevronRight', { size: 12 })),
      el('div', { class: 'side-nav-children' }, links));
    return family;
  }
  function update() {
    sidebarMatch = match.value;
    sidebarSelection = search.value;
    const sections = searchComponentSidebar(sidebarSelection, sidebarMatch);
    results.replaceChildren(...sections.map(({ title, items }) =>
      el('div', { class: 'side-nav-group' }, navigationSectionLabel(title), items.map((item) => componentLink(item, Boolean(sidebarSelection))))));
    if (!sections.length) results.append(el('p', { role: 'status', class: 'side-nav-empty' }, 'No matching components.'));
  }
  match.addEventListener('change', update);
  search.addEventListener('input', update);
  update();
  return sidebarNavigation('Component catalog',
    el('a', { href: '#/components/all', 'aria-current': ['all', 'overview'].includes(route.type) ? 'page' : null }, 'All components'),
    el('div', { class: 'side-nav-filter' }, field('Logic', match), field(searchLabel, search)), results);
}

function content(route) {
  switch (route.section) {
    case 'home': return homePage();
    case 'templates': return route.template ? templatePage(route.template) : templatesPage();
    case 'patterns': return route.pattern ? patternPage(route.pattern) : patternLibrary();
    case 'playground': return playground(route.params);
    case 'docs': return docPage(route.page);
    case 'components':
      if (route.type === 'component') return componentPage(route.title, route.mode, route.params.get('platform'));
      if (route.type === 'changelog') return el('article', { class: 'reading-page' },
        pageHeading('Changelog', 'Youlify Prototype brings the component catalog, prototype templates, and workflow guidance into one workspace.'),
        button('Browse components', { href: '#/components/all' }));
      return catalogPage();
    default: return el('article', { class: 'reading-page' },
      pageHeading('Page unavailable', 'Open the component catalog or return to the workspace.'),
      button('Back to Youlify Prototype', { href: '#/' }));
  }
}

function renderSharedReview() {
  document.querySelectorAll('dialog[open]').forEach((modal) => modal.close());
  const active = resolveSharedReview(sharedSpec, window.location.hash);
  const title = active.nodes[0].props.title;
  document.title = title + ' · Youlify Prototype review';
  root.replaceChildren(
    el('header', { class: 'site-header' },
      el('div', { class: 'brand' }, youlifyLogo(), el('strong', null, 'Prototype')),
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
  const sidebar = ['docs', 'components', 'patterns', 'templates'].includes(route.section);
  const mobile = actionDropdown('Menu', [
    ...nav.map(([, label, href]) => ({ label, href })),
    ...(route.section === 'docs' ? docs.slice(1).map((page) => ({ label: page.title, href: '#/docs/' + page.id })) : []),
    ...(route.section === 'patterns' ? patterns.map(({ id, name }) => ({ label: name, href: '#/patterns/' + id })) : []),
  ], { class: 'mobile-nav' });
  const header = el('header', { class: 'site-header' },
    el('a', { class: 'brand', href: '#/', 'aria-label': 'Youlify Prototype home' },
      youlifyLogo({ decorative: true }), el('strong', null, 'Prototype')),
    navigation(route, 'primary-nav desktop-nav', 'Primary navigation'),
    el('div', { class: 'header-actions' },
      button([icon('search'), el('span', null, 'Search'), el('kbd', { 'aria-hidden': true }, '⌘ K')], {
        tone: 'text', class: 'site-search', 'aria-label': 'Search', onClick: openSearch,
      }), mobile));
  document.title = route.section === 'home' ? 'Youlify Prototype'
    : (route.mode?.pageTitle ?? (route.mode?.description ? route.mode.name : route.title)) + ' · Youlify Prototype';
  root.replaceChildren(el('a', { class: 'skip-link', href: '#main-content', onClick: (event) => {
    event.preventDefault();
    document.getElementById('main-content').focus();
  } }, 'Skip to content'), header,
  el('div', { class: 'site-content' + (sidebar ? ' has-sidebar' : '') },
    sidebar && sideNavigation(route),
    el('main', { id: 'main-content', tabIndex: -1 }, content(route))),
  ...(route.section === 'playground' ? [] : [el('footer', { class: 'site-footer' },
    el('a', { href: '#/' }, 'Youlify Prototype'))]));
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
