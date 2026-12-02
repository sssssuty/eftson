const fields = {
  title: 'Title',
  description: 'Description',
  body: 'Message',
  placeholder: 'Placeholder',
  confirmLabel: 'Confirm Button',
  cancelLabel: 'Cancel Button',
};

function observations(text) {
  const messages = [];
  if (/\b(?:guarantee(?:d|s)?|error[- ]free|100% accurate|zero errors)\b/i.test(text)) {
    messages.push('Check this claim against approved evidence. Name the capability and qualify the outcome.');
  }
  if (/\b(?:revolutionize|game[- ]changing|unlock actionable intelligence|best[- ]in[- ]class)\b/i.test(text)) {
    messages.push('Name the task or outcome in terms the reader uses.');
  }
  if (/^(?:no data|invalid input|something went wrong|success|error|process)[.!]?$/i.test(text.trim())) {
    messages.push('Name what happened or what this action affects. Give a next step where it helps.');
  }
  if (/\byou (?:entered the wrong|failed to)\b/i.test(text)) {
    messages.push('Describe the issue without assigning blame and say how to resolve it.');
  }
  return messages;
}

export function reviewPrototypeCopy(spec) {
  return spec.nodes.flatMap(({ props }) => {
    const snippets = Object.entries(fields).flatMap(([key, label]) =>
      typeof props[key] === 'string' ? [[label, props[key]]] : []);
    if (Array.isArray(props.items)) snippets.push(...props.items.map((item) => ['Checklist item', item]));
    if (Array.isArray(props.atoms)) snippets.push(...props.atoms.map(({ label }) => ['Atom label', label]));
    if (Array.isArray(props.fields) && props.variant === 'input') snippets.push(...props.fields.map(({ label }) => ['Input Field', label]));
    return snippets.flatMap(([field, text]) => observations(text).map((guidance) => ({ field, text, guidance })));
  });
}

export function formatDescription(value) {
  const clean = value.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const sentence = clean[0].toUpperCase() + clean.slice(1);
  return /[.!?。！？]$/.test(clean) ? sentence : sentence + '.';
}
