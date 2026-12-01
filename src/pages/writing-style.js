import { tabs } from '../components/ui/tabs.js';
import { agentWritingGuide, brandVoice, marketingWritingExamples, uxWritingExamples, voicePrinciples, writingChannels, writingRules } from '../data/writing-style.js';
import { button, downloadFile, el } from '../lib/dom.js';

function section(title, ...content) {
  return el('section', { class: 'reading-section' }, el('h2', null, title), content);
}

function examples(entries) {
  return el('div', { class: 'writing-example-grid' }, entries.map(({ id, name, before, after, why }) =>
    el('article', { class: 'writing-guide-card' }, el('h3', null, name),
      el('dl', { class: 'writing-example-copy' },
        el('div', null, el('dt', null, 'Avoid'), el('dd', null, before)),
        el('div', null, el('dt', null, 'Use'), el('dd', null, after))),
      el('p', null, why),
      id && button('Try in Playground', { href: '#/playground?writing=' + id, size: 'sm', 'aria-label': 'Try ' + name + ' in Playground' }))));
}

export function writingStylePage(page) {
  return el('article', { class: 'reading-page writing-style-page' },
    el('header', { class: 'page-heading' }, el('h1', null, page.title), el('p', null, brandVoice)),
    section('Brand Voice', el('div', { class: 'writing-guide-grid' }, voicePrinciples.map(({ name, meaning, guidance }) =>
      el('article', { class: 'writing-guide-card' }, el('h3', null, name), el('p', null, meaning), el('p', null, guidance))))),
    section('Write for the Audience', el('div', { class: 'writing-guide-grid' }, writingChannels.map(({ name, guidance }) =>
      el('article', { class: 'writing-guide-card' }, el('h3', null, name), el('p', null, guidance)))),
      el('p', { class: 'writing-patient-example' }, 'Example billing update for a patient. “Your health plan is reviewing the claim. You don’t need to take any action right now. If you receive a bill you don’t recognize, contact your provider’s billing team.”')),
    section('Writing Rules', el('ul', { class: 'writing-rule-list' }, writingRules.map((rule) => el('li', null, rule)))),
    section('Examples', tabs([
      { title: 'UX Writing', glyph: null, content: examples(uxWritingExamples) },
      { title: 'Marketing', glyph: null, content: examples(marketingWritingExamples) },
    ], { label: 'Writing Examples' })),
    section('For AI Agents',
      el('p', null, 'Use the downloadable guide when drafting product copy or marketing content. Include the intended audience, channel, workflow state, and known facts in your brief. Flag anything a person needs to verify.'),
      el('div', { class: 'native-row' },
        button('Download Agent Writing Guide', { onClick: () => downloadFile(agentWritingGuide(), 'text/markdown', 'youlify-writing-guide.md') }),
        button('Open Playground', { href: '#/playground' }))));
}
