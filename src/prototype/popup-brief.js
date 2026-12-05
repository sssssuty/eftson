import { formatDescription } from './copy-review.js';

const popupRequest = /^(?:(?:please|(?:can|could|would) you|help me|I (?:need|want|would like) you to|I'd like you to)\s+)*(?:(?:build|create|design|make|show|generate|give me|prototype)\s+(?:me\s+)?)?(?:a\s+prototype\s+(?:of|for)\s+)?(?:an?\s+)?(?:(?:(?:loading|warning|confirmation|input|form|progress)\s+)?(?:pop[ -]?up(?:\s+window)?|modal(?:\s+dialog)?|dialog)|(?:warning|confirmation)\s+message)\b|^(?:请)?(?:帮我)?(?:创建|生成|制作|设计|显示|做)?(?:一个)?(?:加载|警告|确认|输入|表单)?弹窗/i;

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

function suppliedCopy(text, { inferLineTitle, inferSentenceTitle }) {
  const match = /(?:\bwith\s+(?:the\s+)?(?:text|copy|message)(?:\s+(?:below|following|and\s+(?:CTAs?|actions?|buttons?)))?|\bwith\s+(?:the\s+)?following\s+(?:text|copy|message)|(?:^|\n)\s*(?:text|copy)|文案如下)[ \t]*(?:[:：]|\r?\n)/i.exec(text)
    || /^\s*with\s+(?:the\s+)?(?:text|copy|message)\s+and\s+(?:CTAs?|actions?|buttons?)\b(?=\s)/i.exec(text);
  if (!match) return null;
  let body = text.slice(match.index + match[0].length).replace(/&(?:#x20|#32|nbsp);/gi, ' ').trim();
  const pair = /(?:^|\n)\s*(?:buttons?|actions?|CTAs?|按钮)\s*[:：]\s*([^/\n]+?)\s*\/\s*([^/\n]+)\s*$/i.exec(body)
    || /\r?\n[ \t]*(Back|Cancel|Go Back|Close|No|返回|取消|关闭)[ \t]*(?:\r?\n[ \t]*)+(Confirm|Continue|Submit|OK|Save|Yes|确认|继续|提交|保存)[ \t]*$/i.exec(body)
    || /(?:^|\s)(Back|Cancel|Go Back|Close|No|返回|取消|关闭)\s*\/\s*(Confirm|Continue|Submit|OK|Save|Yes|确认|继续|提交|保存)\s*$/i.exec(body)
    || /(?:^|\n|[ \t]{2,})[ \t]*([\p{L}\p{N}&'’-]+(?: [\p{L}\p{N}&'’-]+){0,7})[ \t]*\/[ \t]*([\p{L}\p{N}&'’-]+(?: [\p{L}\p{N}&'’-]+){0,7})\s*$/u.exec(body);
  const single = !pair && /(?:^|\r?\n)[ \t]*(?:CTA|button|action|按钮)[ \t]*[:：][ \t]*([^/\r\n]+)$/i.exec(body);
  const actions = pair || single;
  if (actions) body = body.slice(0, actions.index).trimEnd();
  const heading = /^\*\*(.+?)\*\*(?:\s|$)/s.exec(body)
    || (inferLineTitle ? /^([^\r\n]{1,180})\r?\n(?=\s*\S)/.exec(body) : null)
    || (inferSentenceTitle ? /^([^\r\n]{1,179}?[.!?])(?=\s+\S)/.exec(body) : null);
  return {
    title: heading?.[1].trim(),
    description: heading ? body.slice(heading[0].length).trim() : body,
    cancelLabel: pair?.[1].trim(),
    confirmLabel: pair?.[2].trim() || (single ? single[1].trim() : undefined),
  };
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

export function popupFromBrief(text, { requireSuppliedCopy = false, suppliedWarningOnly = false } = {}) {
  const request = text.match(popupRequest);
  if (!request) return null;
  const remainder = text.slice(request[0].length);
  const titleField = labeledValue(remainder, 'title|标题');
  const copy = suppliedCopy(remainder, {
    inferLineTitle: !titleField && /\b(?:warning|confirmation)\b/i.test(request[0]),
    inferSentenceTitle: !titleField && /(?:warning|confirmation)\s+message$/i.test(request[0]),
  });
  const labeledDescription = labeledValue(remainder, 'message|description|purpose|正文|说明');
  const quotedDescription = remainder.match(/\b(?:that says|with (?:the )?(?:message|text))\s+["“]([^"”]+)["”]/i)?.[1]?.trim();
  const fields = popupFields(remainder);
  const variant = /loading|progress|加载/i.test(request[0]) ? 'loading'
    : /warning|confirmation|警告|确认/i.test(request[0]) ? 'warning'
    : /input|form|输入|表单/i.test(request[0]) ? 'input'
    : /^\s*while\b|正在|请等待/i.test(remainder) ? 'loading'
    : fields.length ? 'input' : 'warning';
  const title = copy?.title || titleField
    || remainder.match(/\b(?:called|titled|named)\s+["“]([^"”]+)["”]/i)?.[1]?.trim();
  const purpose = remainder.match(/^\s*(?:(?:to|while|that)\s+|用于)([^.!?。;；\n]+)/i)?.[1];
  const description = copy ? copy.description : labeledDescription || quotedDescription
    || (variant !== 'input' && purpose && formatDescription(purpose));
  const confirmLabel = variant !== 'loading' && (copy?.confirmLabel || actionLabel(remainder, 'confirm'));
  const cancelLabel = variant !== 'loading' && (copy?.cancelLabel || actionLabel(remainder, 'cancel'));
  if (variant === 'warning' && suppliedWarningOnly) {
    const suppliedBody = labeledValue(remainder, 'message|description|body|正文|说明') || copy?.description || quotedDescription;
    if (!(copy || title || suppliedBody || cancelLabel || confirmLabel)) return null;
    return {
      variant, ...(title && { title }), ...(suppliedBody && { description: suppliedBody }),
      ...(cancelLabel && { cancelLabel }), ...(confirmLabel && { confirmLabel }),
    };
  }
  if (requireSuppliedCopy && !copy?.title && !copy?.description && !labeledDescription && !quotedDescription) return null;
  const body = copy && variant !== 'warning' ? description : description || defaults[variant].description;
  return {
    variant,
    title: title || defaults[variant].title,
    ...(body && { description: body }),
    ...(variant === 'input' && { fields: fields.length ? fields : [{ label: 'Details', kind: 'text' }] }),
    ...(confirmLabel && { confirmLabel }),
    ...(cancelLabel && { cancelLabel }),
  };
}
