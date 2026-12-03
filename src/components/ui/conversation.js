import { el } from '../../lib/dom.js';

export function conversationTextBlurb(text) {
  return el('div', { class: 'youlify-conversation-text-blurb', role: 'group', 'aria-label': 'Your Message' }, text);
}

export function conversationReply(...content) {
  return el('section', { class: 'youlify-conversation-reply', 'aria-label': 'Agent Reply' }, content);
}

export function conversationThread(...turns) {
  return el('div', { class: 'youlify-conversation-thread' }, turns);
}
