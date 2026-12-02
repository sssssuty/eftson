import { formatDescription } from './copy-review.js';

const popupRequest = /^(?:please\s+)?(?:(?:build|create|design|make|show|generate|give me)\s+(?:me\s+)?(?:an?\s+)?)?(?:(?:loading|warning|confirmation|input|form|progress)\s+)?(?:popup(?:\s+window)?|pop-up(?:\s+window)?|modal(?:\s+dialog)?|dialog)\b|^(?:请)?(?:创建|生成|制作|设计|显示|做)?(?:一个)?(?:加载|警告|确认|输入|表单)?弹窗/i;

const defaults = {
  loading: { title: 'Loading…', description: 'Please wait while the operation finishes.' },
  warning: { title: 'Confirm Action', description: 'Review this action before continuing.' },
  input: { title: 'Enter Details' },
};

function labeledValue(text, label) {
  return text.match(new RegExp('(?:^|[\\n;；])\\s*(?:' + label + ')\\s*[:：]\\s*([^\\n;；]+)', 'i'))?.[1]?.trim();
}

function actionLabel(text, type) {
  const pattern = type === 'confirm'
    ? /\b(?:confirm|primary|submit)(?:\s+button)?\s+(?:labeled|labelled|called|named)\s+["“]([^"”]+)["”]/i
    : /\bcancel(?:\s+button)?\s+(?:labeled|labelled|called|named)\s+["“]([^"”]+)["”]/i;
  return labeledValue(text, type + (type === 'confirm' ? '|确认按钮' : '|取消按钮')) || text.match(pattern)?.[1]?.trim();
}

function popupFields(text) {
  const requested = labeledValue(text, 'fields?|字段')
    || text.match(/\b(?:asks? (?:the user )?(?:to enter|for)|(?:let|lets) (?:users?|people) enter|collects?|enter|(?:with (?:the following )?)?fields?(?: named| for)?)\s+([^.!?;\n]+)/i)?.[1]
    || text.match(/(?:填写|输入|收集)([^。；\n]+)/)?.[1];
  const labels = requested?.split(/\s*(?:,|，|、|\band\b|以及|和)\s*/i)
    .map((label) => label.replace(/^\s*(?:an?\s+|the\s+)?["“]?|["”]?\s+(?:and\s+)?(?:a\s+)?(?:confirm|cancel|submit|save)\s+button.*$|\s+fields?\s*$|["”]\s*$/gi, '').trim())
    .filter(Boolean) || [];
  const titleCase = (label) => label.replace(/[\p{L}\p{N}]+/gu, (word, offset) =>
    offset > 0 && /^(?:a|an|and|for|in|of|on|or|the|to)$/i.test(word) ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1));
  return [...new Set(labels.map(titleCase))].slice(0, 8).map((label) => ({
    label: label.slice(0, 180),
    kind: /\bdate\b|日期/i.test(label) ? 'date' : /\b(?:amount|price|quantity)\b|金额|价格|数量/i.test(label) ? 'number' : 'text',
  }));
}

export function popupFromBrief(text) {
  const request = text.match(popupRequest);
  if (!request) return null;
  const remainder = text.slice(request[0].length);
  const fields = popupFields(remainder);
  const variant = /loading|progress|加载/i.test(request[0]) ? 'loading'
    : /warning|confirmation|警告|确认/i.test(request[0]) ? 'warning'
    : /input|form|输入|表单/i.test(request[0]) ? 'input'
    : /^\s*while\b|正在|请等待/i.test(remainder) ? 'loading'
    : fields.length ? 'input' : 'warning';
  const title = labeledValue(remainder, 'title|标题')
    || remainder.match(/\b(?:called|titled|named)\s+["“]([^"”]+)["”]/i)?.[1]?.trim();
  const purpose = remainder.match(/^\s*(?:(?:to|while|that)\s+|用于)([^.!?。;；\n]+)/i)?.[1];
  const description = labeledValue(remainder, 'message|description|purpose|正文|说明')
    || remainder.match(/\b(?:that says|with (?:the )?(?:message|text))\s+["“]([^"”]+)["”]/i)?.[1]?.trim()
    || (variant !== 'input' && purpose && formatDescription(purpose));
  const confirmLabel = variant !== 'loading' && actionLabel(remainder, 'confirm');
  const cancelLabel = variant !== 'loading' && actionLabel(remainder, 'cancel');
  return {
    variant,
    title: title || defaults[variant].title,
    ...((description || defaults[variant].description) && { description: description || defaults[variant].description }),
    ...(variant === 'input' && { fields: fields.length ? fields : [{ label: 'Details', kind: 'text' }] }),
    ...(confirmLabel && { confirmLabel }),
    ...(cancelLabel && { cancelLabel }),
  };
}
