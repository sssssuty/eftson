import { selectionInput } from '../components/ui/input-elements.js';
import { askAIConversationComponents, askAIConversationExamples } from '../components/ask-ai-specimens.js';
import { breadcrumbs, pageHeader } from '../components/ui/surfaces.js';
import { catalogCard } from '../components/catalog-card.js';
import { askAIConversation, indexedPatterns as patterns } from '../data/patterns.js';
import { button, el, field } from '../lib/dom.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { renderPrototype } from '../prototype/render.js';
import { pageHeading } from './library.js';

export function patternLibrary() {
  const listing = el('div', { class: 'component-grid' });
  const group = selectionInput(['All workflows', ...new Set(patterns.map((pattern) => pattern.group))],
    { label: 'Filter patterns by workflow', value: 'All workflows' });
  const summary = el('p', { class: 'catalog-result', role: 'status' });
  function draw() {
    const visible = patterns.filter((pattern) => group.value === 'All workflows' || group.value === pattern.group);
    summary.textContent = visible.length + (visible.length === 1 ? ' pattern' : ' patterns');
    listing.replaceChildren(...visible.map(({ group, id, name }) => catalogCard({
      name, group, href: '#/patterns/' + id, scale: 0.28,
      preview: renderPrototype(makePatternSpec(id), undefined, { showHeading: false }),
    })));
  }
  group.addEventListener('change', draw);
  draw();
  return el('article', { class: 'resource-page patterns-page' },
    pageHeader('Patterns', 'Choose a workflow pattern and try it with sample data.'), group, summary, listing);
}

function quickInfoExamples(pattern) {
  const sample = selectionInput(['With notes', 'Empty notes'], { label: 'Example', value: 'With notes' });
  const panels = ['With notes', 'Empty notes'].map((name) =>
    renderPrototype(makePatternSpec(pattern.id, { emptyNotes: name === 'Empty notes' }), undefined, { showHeading: false }));
  function update() {
    panels[0].hidden = sample.value !== 'With notes';
    panels[1].hidden = !panels[0].hidden;
  }
  sample.addEventListener('change', update);
  update();
  return el('div', { class: 'quick-info-examples' }, field('Example', sample), panels);
}

export function patternPage(pattern) {
  const conversation = pattern.id === askAIConversation.id;
  return el('article', { class: 'resource-page pattern-page' },
    breadcrumbs([{ label: 'Patterns', href: '#/patterns' }, { label: pattern.group, current: false }]),
    pageHeading(pattern.name, pattern.use),
    button('Open in Playground', { tone: 'solid', href: '#/playground?pattern=' + pattern.id }),
    conversation ? [
      el('section', { class: 'reading-section' }, el('h2', null, 'Conversation Examples'), askAIConversationExamples()),
      el('section', { class: 'reading-section' }, el('h2', null, 'Layout and Components'),
        el('p', null, 'Center the conversation in a column up to 800 px wide. Keep the agent’s reply in the open column and align the user’s blurb to the right. At narrow widths, let both shrink to fit and let wide tables scroll inside the reply.'),
        askAIConversationComponents()),
    ] : pattern.id === 'quick-info' ? quickInfoExamples(pattern)
      : renderPrototype(makePatternSpec(pattern.id), undefined, { showHeading: false }));
}
