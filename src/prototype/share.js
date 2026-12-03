import { templates } from '../data/templates.js';
import { popupPanel } from '../components/ui/popup-preview.js';
import { downloadFile, el } from '../lib/dom.js';
import { parseRoute } from '../lib/routing.js';
import { popupExportCss } from './popup-export-css.js';
import { makeSpec, validateSpec } from './spec.js';

const embeddedId = 'shared-prototype';
const unavailableReview = 'Review HTML is unavailable. You can still download the prototype as JSON.';

export function readSharedSpec() {
  const embedded = document.getElementById(embeddedId);
  if (!embedded) return null;
  try {
    return validateSpec(JSON.parse(embedded.textContent));
  } catch {
    return null;
  }
}

export function resolveSharedReview(embedded, hash) {
  const { section, params } = parseRoute(hash);
  const template = params.get('template');
  const claim = params.get('claim');
  if (section !== 'playground' || !templates.some(({ id }) => id === template)) return embedded;
  const original = embedded.nodes.find(({ type }) => type === 'denial-resolution');
  if (template === embedded.template && (!claim || claim === original?.props.claim)) return embedded;
  return makeSpec(template, { claim, platform: embedded.platform });
}

function popupDocument(spec, stylesheet) {
  const { props } = spec.nodes[1];
  const page = document.implementation.createHTMLDocument(props.title);
  page.documentElement.lang = document.documentElement.lang || 'en';
  page.head.prepend(el('meta', { charset: 'utf-8' }),
    el('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }));
  const popup = popupPanel(props, { inline: true });
  popup.dataset.buttonPlatform = spec.platform;
  if (spec.appearance.primary.toLowerCase() !== '#2d40cb') {
    popup.style.setProperty('--youlify-color-primary-default', spec.appearance.primary);
  }
  for (const control of popup.querySelectorAll('input')) {
    control.defaultValue = control.value;
  }
  page.body.append(popup);
  page.head.append(el('style', null, '\n' + popupExportCss(stylesheet.textContent, page) + '\n'));
  return '<!doctype html>\n' + page.documentElement.outerHTML;
}

export async function exportReview(spec) {
  let page;
  if (document.querySelector('script[type="importmap"]')) {
    page = document.documentElement.cloneNode(true);
  } else {
    const response = await fetch('./Youlify Build.html').catch(() => null);
    if (!response?.ok) throw new Error(unavailableReview);
    page = new DOMParser().parseFromString(await response.text(), 'text/html').documentElement;
  }
  if (!page.querySelector('script[type="importmap"]')) throw new Error(unavailableReview);
  const prototype = validateSpec(spec);
  if (prototype.template === 'popup-window') {
    const stylesheet = page.querySelector('style');
    if (!stylesheet) throw new Error(unavailableReview);
    downloadFile(popupDocument(prototype, stylesheet), 'text/html', prototype.nodes[1].props.variant + '-popup.html');
    return;
  }
  page.querySelector('#root').replaceChildren();
  page.querySelectorAll('dialog, #' + embeddedId).forEach((node) => node.remove());
  const source = document.createElement('script');
  source.id = embeddedId;
  source.type = 'application/json';
  source.textContent = JSON.stringify(prototype).replaceAll('<', '\\u003c');
  page.querySelector('head').append(source);
  downloadFile('<!doctype html>\n' + page.outerHTML, 'text/html', spec.template + '-youlify-review.html');
}
