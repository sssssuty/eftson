import { conversationReply, conversationTextBlurb, conversationThread } from '../components/ui/conversation.js';
import { icon } from '../components/ui/icon.js';
import { popupPreview, popupSnapshot } from '../components/ui/popup-preview.js';
import { response } from '../components/ui/input-feedback.js';
import { selectionInput, textAreaInput } from '../components/ui/input-elements.js';
import { messageBox } from '../components/ui/message-box.js';
import { askAIConversation } from '../data/patterns.js';
import { templates } from '../data/templates.js';
import { uxWritingExamples, writingStyleHref } from '../data/writing-style.js';
import { button, el, field } from '../lib/dom.js';
import { applyPlaygroundBrief } from '../prototype/create.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { popupFromBrief } from '../prototype/popup-brief.js';
import { makeRuntime, renderPrototype } from '../prototype/render.js';
import { exportReview } from '../prototype/share.js';
import { componentUsageOptions, makeSpec, prototypePlatformOptions, validatePlaygroundSpec } from '../prototype/spec.js';
import { finishWarningPopup } from '../prototype/warning-popup.js';

export function playground(params) {
  const writingExample = uxWritingExamples.find(({ id }) => id === params.get('writing'));
  const endpoint = location.protocol === 'file:' ? null : document.querySelector('meta[name="youlify-playground-api"]')?.content;
  const history = [];
  let spec = null;
  let popupDraft = null;
  try {
    localStorage.removeItem('youlify-build.prototype.v1');
  } catch {
    // The composer also works with browser storage disabled.
  }

  const feedback = el('div', { class: 'playground-feedback', id: 'playground-feedback', role: 'status', hidden: true });
  function tell(text, tone = 'success') {
    feedback.replaceChildren(text ? response(text, tone) : null);
    feedback.hidden = !text;
  }
  const writingGuideline = 'Strictly follows Youlify guideline';
  const writingStyle = selectionInput([writingGuideline], { label: 'UX Writing Style', value: writingGuideline });
  const componentUsage = selectionInput(componentUsageOptions, { label: 'Component Usage', value: 'catalog' });
  const platformLabel = 'Which platform are you prototyping for?';
  const platform = selectionInput(prototypePlatformOptions, { label: platformLabel, value: 'rcm' });
  const settings = el('div', { class: 'playground-settings' },
    field('UX Writing Style', writingStyle),
    field('Component Usage', componentUsage),
    field(platformLabel, platform));
  const briefInput = textAreaInput({
    textareaAttributes: {
      id: 'playground-brief', rows: 3, required: true, maxLength: 600,
      'aria-describedby': 'playground-guidance playground-feedback',
      placeholder: 'Create an input popup that asks for the Claim ID and Date of Service.',
      onKeyDown: (event) => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.isComposing) {
          event.preventDefault();
          composer.requestSubmit();
        }
      },
    },
  });
  const brief = briefInput.querySelector('textarea');
  const submit = button([icon('Send', { size: 16 }), endpoint ? 'Send Message' : 'Build Prototype'], { tone: 'solid', type: 'submit' });
  const composer = el('form', { class: 'playground-composer', autocomplete: 'off',
    onSubmit: async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      brief.readOnly = true;
      try {
        if (await submitPrompt(brief.value)) {
          brief.value = '';
          followUp.querySelector('textarea').focus({ preventScroll: true });
        } else if (brief.isConnected) brief.focus();
      } finally {
        submit.disabled = false;
        brief.readOnly = false;
      }
    } },
    field('Feature Details', briefInput),
    submit);
  const followUp = messageBox({
    label: 'Follow-Up', allowAttachments: false, onSend: submitPrompt,
    textareaAttributes: {
      maxLength: 600, placeholder: endpoint ? 'Ask a question or describe a change.' : 'Describe what you’d like to change.',
      'aria-describedby': 'playground-feedback',
    },
  });
  const prompt = el('div', { class: 'playground-prompt', hidden: true }, followUp);

  const example = writingExample && el('aside', { class: 'playground-writing-example', 'aria-label': 'Writing Style Example' },
    el('div', null, el('h3', null, writingExample.name),
      el('p', null, writingExample.after), el('p', null, writingExample.try)),
    button('Back to Writing Style', { href: writingStyleHref, size: 'sm' }));
  const intro = el('header', { class: 'playground-intro' }, el('h1', { class: 'youlify-type-h6' }, 'What do you want to build?'),
    el('p', { id: 'playground-guidance' }, endpoint
      ? 'Ask a question about Youlify or describe a screen to build. Use sample data only.'
      : 'Describe the screen, who uses it, and what they need to do. Include any fields, columns, or actions you want to see.'),
    settings, composer, feedback);
  const conversation = conversationThread();
  conversation.hidden = true;

  async function submitPrompt(message) {
    if (!message.trim()) return false;
    try {
      if (endpoint) {
        tell('Waiting for a reply…', 'loading');
        const result = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(45_000),
          body: JSON.stringify({ message, history: history.slice(-12), spec, popupDraft, usage: componentUsage.value, platform: platform.value }),
        });
        const data = await result.json().catch(() => null);
        if (!result.ok) throw new Error(data?.error || 'The Playground AI service is unavailable.');
        if (typeof data?.message !== 'string' || !data.message.trim()) throw new Error('The Playground AI service returned an empty reply.');
        if (!conversation.isConnected) return false;
        appendTurn(data.spec && validatePlaygroundSpec(data.spec), message, el('p', { class: 'playground-agent-message' }, data.message), data.popupDraft);
        history.push({ role: 'user', content: message }, { role: 'assistant', content: data.message });
        if (history.length > 12) history.splice(0, 2);
      } else {
        const direct = popupFromBrief(message, { suppliedWarningOnly: true });
        const continuation = popupDraft && !direct && popupFromBrief('Warning Popup\n' + message, { suppliedWarningOnly: true });
        if (direct?.variant === 'warning' || continuation?.variant === 'warning' || popupFromBrief(message)?.variant === 'warning') {
          const { variant, ...copy } = direct || continuation || {};
          const result = finishWarningPopup({ ...(continuation ? popupDraft : null), ...copy }, { message, usage: componentUsage.value, platform: platform.value });
          appendTurn(result.spec, message, el('p', { class: 'playground-agent-message' }, result.message), result.popupDraft);
        } else {
          const draft = applyPlaygroundBrief(message, spec, componentUsage.value);
          appendTurn({ ...draft.spec, platform: platform.value }, message);
        }
      }
      tell('');
      return true;
    } catch (error) {
      if (conversation.isConnected) tell(error.name === 'TimeoutError' ? 'The reply timed out. Try again.'
        : error instanceof TypeError ? 'Could not reach the Playground AI service. Try again.' : error.message, 'error');
      return false;
    }
  }

  function appendTurn(next, brief, introduction, draft) {
    const snapshot = next && { ...next, platform: next.platform ?? 'rcm' };
    const popupAction = snapshot?.template === 'popup-window' && button('Download HTML', {
      onClick: async () => {
        try {
          await exportReview(snapshot);
          tell('');
        } catch {
          tell('The HTML download is unavailable. Please try again.', 'error');
        }
      },
    });
    const artifact = snapshot && el('div', { class: 'playground-artifact' }, renderPrototype(snapshot, makeRuntime(), { embedded: true,
      renderPopup: (props) => popupPreview(props, { action: popupAction }),
    }));
    const draftPreview = draft && Object.keys(draft).length > 0 && el('div', { class: 'playground-artifact' },
      popupSnapshot({ ...draft, variant: 'warning', suppliedActionsOnly: true }));
    const reply = draftPreview ? conversationReply(draftPreview, introduction) : conversationReply(introduction, artifact);
    const userTurn = brief && el('div', { class: 'playground-user-turn' }, conversationTextBlurb(brief));
    if (userTurn) conversation.append(userTurn);
    conversation.append(reply);
    if (snapshot) spec = snapshot;
    if (snapshot || draft) popupDraft = draft ?? null;
    intro.hidden = true;
    conversation.hidden = false;
    prompt.prepend(feedback);
    prompt.hidden = false;
    if (userTurn) requestAnimationFrame(() => userTurn.scrollIntoView({ block: 'start' }));
  }

  try {
    const template = params.get('template');
    const initial = templates.some(({ id }) => id === template) ? makeSpec(template, { claim: params.get('claim') })
      : makePatternSpec(writingExample?.pattern || params.get('pattern'));
    if (initial) {
      platform.value = initial.platform ?? 'rcm';
      componentUsage.value = initial.componentUsage ?? 'catalog';
      appendTurn(validatePlaygroundSpec(initial),
        !template && params.get('pattern') === askAIConversation.id ? askAIConversation.examplePrompt : null, example);
    }
  } catch (error) {
    tell(error.message, 'error');
  }

  const page = el('article', { class: 'playground-page' }, intro, conversation, prompt);
  const promptObserver = new ResizeObserver(() => {
    if (!page.isConnected) {
      promptObserver.disconnect();
      return;
    }
    page.style.setProperty('--playground-prompt-height', prompt.offsetHeight + 'px');
  });
  promptObserver.observe(prompt);
  return page;
}
