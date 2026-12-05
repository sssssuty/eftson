import { makePopupSpec } from './create.js';
import { validatePlaygroundSpec, withComponentUsage } from './spec.js';

export const warningFields = {
  title: ['title', '标题'], description: ['body text', '正文'],
  cancelLabel: ['secondary button label', '次要按钮文案'], confirmLabel: ['primary button label', '主要按钮文案'],
};

export function finishWarningPopup(copy, { message, usage, platform }) {
  const chinese = /[\p{Script=Han}]/u.test(message);
  const missing = ['title', 'description'].filter((key) => !copy[key]).map((key) => warningFields[key][chinese ? 1 : 0]);
  if (!copy.cancelLabel && !copy.confirmLabel) missing.push(chinese ? '至少一个按钮的文案' : 'at least one button label');
  if (missing.length) {
    return {
      message: chinese ? `还差${missing.join('、')}。你希望显示什么？` : `Please provide the ${missing.join(', ')} for this popup.`,
      spec: null,
      popupDraft: copy,
    };
  }

  const popup = { variant: 'warning', ...copy, ...(!(copy.cancelLabel && copy.confirmLabel) && { suppliedActionsOnly: true }) };
  try {
    const spec = validatePlaygroundSpec(withComponentUsage({ ...makePopupSpec(popup, usage), platform }, usage));
    return { message: chinese ? '已用你提供的文案生成警告弹窗。' : 'Built the Warning Popup with your supplied copy.', spec };
  } catch {
    return {
      message: chinese ? '这次没能生成有效的警告弹窗。请检查文案长度和格式。'
        : 'The Warning Popup could not be built with those fields. Check the copy length and formatting.',
      spec: null,
    };
  }
}
