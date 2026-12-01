import { componentNavSections, filterNavSections, navGroupForComponent } from './componentNav.js';
import { composition } from './component-composition.js';

function normalize(value) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

const catalogNames = new Set(componentNavSections.flatMap(({ items }) =>
  items.flatMap(({ name, variants, children }) =>
    [name, ...(variants || []).map((variant) => variant.name), ...(children || [])].map(normalize))));

export function searchComponentSidebar(query, operator = 'name') {
  const text = normalize(query);
  const prefix = /^(is|contains)(?:\s*:\s*|\s+|$)(.*)$/.exec(text);
  const [, match, term] = prefix || [null, operator, text];
  if (!term) return componentNavSections;
  if (match === 'name') return filterNavSections(text);

  const exact = catalogNames.has(term);
  function matches(name, mode, label = name) {
    if (match === 'is') return normalize(label) === term;
    return composition(name, mode).some((part) => exact
      ? [part.name, part.page, navGroupForComponent(part.page)?.name].some((value) => value && normalize(value) === term)
      : normalize(part.name).includes(term));
  }

  return componentNavSections.flatMap((section) => {
    const items = section.items.flatMap((item) => {
      if (item.children) {
        if (match === 'is' && matches(item.name)) return [item];
        const children = item.children.filter((name) => matches(name));
        return children.length ? [{ ...item, children }] : [];
      }
      if (!item.variants) return matches(item.name) ? [item] : [];
      if (match === 'is' && matches(item.name)) return [item];
      const variants = item.variants.filter(({ id, name }) => matches(item.name, id, name));
      return variants.length ? [{ ...item, variants }] : [];
    });
    return items.length ? [{ ...section, items }] : [];
  });
}
