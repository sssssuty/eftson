import { templates } from '../data/templates.js';
import { downloadFile } from '../lib/dom.js';
import { parseRoute } from '../lib/routing.js';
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
  return makeSpec(template, { claim });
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
  page.querySelector('#root').replaceChildren();
  page.querySelectorAll('dialog, #' + embeddedId).forEach((node) => node.remove());
  const source = document.createElement('script');
  source.id = embeddedId;
  source.type = 'application/json';
  source.textContent = JSON.stringify(validateSpec(spec)).replaceAll('<', '\\u003c');
  page.querySelector('head').append(source);
  downloadFile('<!doctype html>\n' + page.outerHTML, 'text/html', spec.template + '-youlify-review.html');
}
