import { downloadFile } from '../lib/dom.js';
import { validateSpec } from './spec.js';

const embeddedId = 'shared-prototype';

export function readSharedSpec() {
  const embedded = document.getElementById(embeddedId);
  if (!embedded) return null;
  try {
    return validateSpec(JSON.parse(embedded.textContent));
  } catch {
    return null;
  }
}

export async function exportReview(spec) {
  let page;
  if (document.querySelector('script[type="importmap"]')) {
    page = document.documentElement.cloneNode(true);
  } else {
    const response = await fetch('./Youlify Build.html');
    if (!response.ok) throw new Error('Build the current HTML before exporting a review file.');
    page = new DOMParser().parseFromString(await response.text(), 'text/html').documentElement;
  }
  if (!page.querySelector('script[type="importmap"]')) throw new Error('The offline review files are unavailable.');
  page.querySelector('#root').replaceChildren();
  page.querySelectorAll('dialog, #' + embeddedId).forEach((node) => node.remove());
  const source = document.createElement('script');
  source.id = embeddedId;
  source.type = 'application/json';
  source.textContent = JSON.stringify(validateSpec(spec)).replaceAll('<', '\\u003c');
  page.querySelector('head').append(source);
  downloadFile('<!doctype html>\n' + page.outerHTML, 'text/html', spec.template + '-youlify-review.html');
}
