import { el } from '../../lib/dom.js';
import { icon } from './icon.js';

const responseIcons = { success: 'Circle-check', warning: 'Warning', error: 'Error', loading: 'Spinner', ai: 'AI Sparkles' };
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;

export function response(text, tone) {
  return el('span', { class: 'youlify-input-response is-' + tone }, icon(responseIcons[tone]), text);
}

export function countCharacters(text) {
  return Array.from(segmenter ? segmenter.segment(text) : text).length;
}

export function characterCount(value, limit, { id } = {}) {
  const counter = el('span', { id });
  function setCount(count) {
    counter.className = 'youlify-input-counter' + (count > limit ? ' is-error' : count ? ' is-success' : '');
    counter.textContent = count + '/' + limit;
  }
  setCount(value);
  return { counter, setCount };
}

export function inlineFeedback(message, counter) {
  return el('div', { class: 'youlify-input-feedback' }, message, counter);
}
