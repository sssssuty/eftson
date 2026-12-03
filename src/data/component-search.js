import { componentNavSections, filterNavSections, navGroupForComponent } from './componentNav.js';
import { composition } from './component-composition.js';

function normalize(value) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

const searchableNames = componentNavSections.filter(({ title }) => title !== 'Foundations')
  .flatMap(({ items }) => items.flatMap(({ name, variants, children }) =>
    [name, ...(variants || []).map((variant) => variant.name), ...(children || [])]));
const catalogNames = [...new Set(searchableNames)].sort((first, second) => first.localeCompare(second));

export function componentNameSuggestions(query) {
  const term = normalize(query);
  if (!term) return [];
  return catalogNames.filter((name) => normalize(name).includes(term))
    .sort((first, second) => Number(normalize(second).startsWith(term)) - Number(normalize(first).startsWith(term)));
}

export function searchComponentSidebar(selection, match = 'name') {
  const term = normalize(selection);
  if (!term) return componentNavSections;
  if (match === 'name') return filterNavSections(term);

  const matches = (name, mode) => composition(name, mode).some((part) =>
    [part.name, part.page, navGroupForComponent(part.page)?.name].some((value) => value && normalize(value) === term));

  return componentNavSections.flatMap((section) => {
    const items = section.items.flatMap((item) => {
      if (item.children) {
        const children = item.children.filter((name) => matches(name));
        return children.length ? [{ ...item, children }] : [];
      }
      if (!item.variants) return matches(item.name) ? [item] : [];
      const variants = item.variants.filter(({ id }) => matches(item.name, id));
      return variants.length ? [{ ...item, variants }] : [];
    });
    return items.length ? [{ ...section, items }] : [];
  });
}
