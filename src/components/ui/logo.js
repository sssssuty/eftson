import { el } from '../../lib/dom.js';

export function youlifyLogo({ variant = 'primary-full', decorative = false, class: extra } = {}) {
  return el('span', {
    class: extra ? 'youlify-logo ' + extra : 'youlify-logo',
    'data-logo-variant': variant,
    role: decorative ? null : 'img',
    'aria-label': decorative ? null : 'Youlify',
    'aria-hidden': decorative ? true : null,
  });
}
