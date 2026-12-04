import { primaryNavigationGroups } from '../data/primary-navigation.js';
import { productGlyphs } from '../data/product-icons.js';

const navigationRequest = /(?:^|\b)(?:build|create|make|prototype|design|show(?: me)?)\s+(?:an?\s+|the\s+)?(?:existing\s+|primary\s+|rcm\s+)?navigation(?:\s+(?:menu|rail|sidebar|component))?(?=\s*(?:[.!?,;]|$)|\s+(?:and|with|below|after|above|before)\b)/i;
const relativePosition = /\b(below|after|above|before)\s+(?:the\s+)?(?:current\s+)?(.+?)(?=\s*,|\s+(?:add|insert)\b|[.!?]?\s*$)/i;
const addItem = /\b(?:add|insert)\s+(?:(?:(?:an?|the)\s+)?(?:new\s+)?(?:(?:navigation|menu)\s+)?(?:option|item|link)\s+(?:(?:called|named|labeled)\s+)?)?(.+?)(?=\s+(?:below|after|above|before)\b|\s*$)/i;
const iconSuffix = /[\s.,;]+(?:with|using)\s+(?:the\s+)?(.+?)\s+icon[.!?]?\s*$/i;
const glyphs = new Map(Object.keys(productGlyphs).map((name) => [name.toLowerCase(), name]));

function cleanLabel(label) {
  return label.trim().replace(/[.!?]+$/, '').replace(/^["“']|["”']$/g, '').trim();
}

export function isNavigationRequest(brief) {
  return navigationRequest.test(brief);
}

export function editsNavigation(brief) {
  return relativePosition.test(brief) && /\b(?:add|insert)\b/i.test(brief);
}

export function navigationFromBrief(brief, groups = primaryNavigationGroups) {
  const request = brief.match(navigationRequest);
  const instructions = request ? brief.slice(request.index + request[0].length).replace(/^[\s.,;!?]+/, '') : brief;
  if (request && !instructions) return structuredClone(groups);

  const icon = instructions.match(iconSuffix);
  const edit = icon ? instructions.slice(0, icon.index) : instructions;
  const item = edit.match(addItem);
  const position = edit.match(relativePosition);
  if (!item || !position) {
    throw new Error('Name the new navigation item and where it goes. For example: Add “Diamond” below “All Claims” with the Diamond icon.');
  }
  const label = cleanLabel(item[1]);
  const anchor = cleanLabel(position[2].trim().replace(/\s+(?:option|item|link)$/i, ''));
  const glyph = icon && glyphs.get(cleanLabel(icon[1]).toLowerCase());
  if (icon && !glyph) throw new Error('Choose an icon from the Youlify Icon foundation: “' + cleanLabel(icon[1]) + '” wasn’t found.');

  const candidates = groups.flatMap((group, groupIndex) =>
    group.items.map((option, index) => ({ label: option.label.toLowerCase(), groupIndex, index })));
  const target = anchor.toLowerCase();
  const exact = candidates.filter((candidate) => candidate.label === target);
  const matches = exact.length ? exact : candidates.filter((candidate) => candidate.label === target + 's');
  if (!matches.length) throw new Error('Navigation has no item named “' + anchor + '”. Use the label as it appears in the rail.');
  if (matches.length > 1) throw new Error('“' + anchor + '” appears in more than one section. Use a unique nearby navigation item as the anchor.');
  const [{ groupIndex, index }] = matches;
  const next = structuredClone(groups);
  const { items } = next[groupIndex];
  if (items.some((option) => option.label.toLowerCase() === label.toLowerCase())) {
    throw new Error('“' + label + '” already exists in the ' + next[groupIndex].title + ' section.');
  }
  const insertAt = /below|after/i.test(position[1]) ? index + 1 : index;
  items.splice(insertAt, 0, { label, ...(glyph && { glyph }) });
  return next;
}
