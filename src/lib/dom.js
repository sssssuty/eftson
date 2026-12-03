export function el(tag, attributes, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes || {})) {
    if (value == null) continue;
    if (name === 'class') node.className = value;
    else if (name === 'style') {
      for (const [property, setting] of Object.entries(value)) node.style.setProperty(property, setting);
    } else if (name.startsWith('on') && typeof value === 'function') {
      node.addEventListener(name.slice(2).toLowerCase(), value);
    } else if (name.startsWith('aria-')) node.setAttribute(name, String(value));
    else if (name in node && name !== 'role') node[name] = value;
    else if (value !== false) node.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child != null && child !== false) node.append(child instanceof Node ? child : String(child));
  }
  return node;
}

export function button(label, { tone = 'outline', size = 'md', class: extra = '', ...attributes } = {}) {
  const tag = attributes.href ? 'a' : 'button';
  return el(tag, {
    ...(tag === 'button' ? { type: 'button' } : {}),
    ...attributes,
    class: 'youlify-btn is-' + tone + ' is-' + size + (extra ? ' ' + extra : ''),
  }, label);
}

export function inputLabel(label, attributes) {
  return el('label', { class: 'youlify-input-label', ...attributes }, label);
}

let nextFieldId = 0;

export function field(label, control, hint) {
  const target = control.querySelector('[role="combobox"], .youlify-multi-input button[aria-haspopup="listbox"], textarea') || control;
  if (!target.id) target.id = 'youlify-field-' + ++nextFieldId;
  const hintId = target.id + '-hint';
  if (hint) target.setAttribute('aria-describedby', [hintId, target.getAttribute('aria-describedby')].filter(Boolean).join(' '));
  return el('div', { class: 'native-field' }, inputLabel(label, { htmlFor: target.id }),
    control, hint && el('small', { id: hintId }, hint));
}

export function input({ class: extra = '', ...attributes } = {}) {
  return el('input', { class: 'native-control youlify-input' + (extra ? ' ' + extra : ''), ...attributes });
}

export function downloadFile(content, type, name) {
  downloadBlob(new Blob([content], { type }), name);
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = el('a', { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJSON(data, name) {
  downloadFile(JSON.stringify(data, null, 2) + '\n', 'application/json', name);
}

export async function copyText(value) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // The selection fallback also works when the standalone file is opened locally.
    }
  }
  const scratch = el('textarea', { value, style: { position: 'fixed', opacity: '0' } });
  const previous = document.activeElement;
  (document.querySelector('dialog[open]') || document.body).append(scratch);
  scratch.select();
  const copied = document.execCommand('copy');
  scratch.remove();
  previous?.focus();
  return copied;
}
