import { conversationReply, conversationTextBlurb, conversationThread } from '../components/ui/conversation.js';
import { icon } from '../components/ui/icon.js';
import { popupPreview } from '../components/ui/popup-preview.js';
import { response } from '../components/ui/input-feedback.js';
import { selectionInput, textAreaInput } from '../components/ui/input-elements.js';
import { askAIConversation } from '../data/patterns.js';
import { templates } from '../data/templates.js';
import { uxWritingExamples, writingStyleHref } from '../data/writing-style.js';
import { button, el, field } from '../lib/dom.js';
import { applyPlaygroundBrief } from '../prototype/create.js';
import { makePatternSpec } from '../prototype/patterns.js';
import { makeRuntime, renderPrototype } from '../prototype/render.js';
import { exportReview } from '../prototype/share.js';
import { componentUsageOptions, makeSpec, prototypePlatformOptions, validatePlaygroundSpec } from '../prototype/spec.js';

export function playground(params) {
  const writingExample = uxWritingExamples.find(({ id }) => id === params.get('writing'));
  let showWritingExample = Boolean(writingExample);
  let spec = null;
  let runtime = makeRuntime();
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
  platform.addEventListener('change', () => {
    if (spec) commit({ ...spec, platform: platform.value });
  });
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
  const composer = el('form', { class: 'playground-composer', autocomplete: 'off',
    onSubmit: (event) => {
      event.preventDefault();
      if (submitPrompt(brief.value)) {
        brief.value = '';
        reply.focus();
      } else {
        brief.focus();
      }
    } },
    field('Feature Details', briefInput),
    button([icon('Send', { size: 16 }), 'Build Prototype'], { tone: 'solid', type: 'submit' }));
  const followUp = textAreaInput({
    label: 'Follow-Up', composer: true, allowAttachments: false, onSend: submitPrompt,
    textareaAttributes: {
      maxLength: 600, placeholder: 'Describe what you’d like to change.',
      'aria-describedby': 'playground-feedback',
    },
  });
  const prompt = el('div', { class: 'playground-prompt', hidden: true }, followUp);

  const artifact = el('div', { class: 'playground-artifact' });
  const example = writingExample && el('aside', { class: 'playground-writing-example', 'aria-label': 'Writing Style Example' },
    el('div', null, el('h3', null, writingExample.name),
      el('p', null, writingExample.after), el('p', null, writingExample.try)),
    button('Back to Writing Style', { href: writingStyleHref, size: 'sm' }));
  const reply = conversationReply(example, artifact);
  reply.tabIndex = -1;
  const userTurn = el('div', { class: 'playground-user-turn', hidden: true });
  const intro = el('header', { class: 'playground-intro' }, el('h1', null, 'What do you want to build?'),
    el('p', { id: 'playground-guidance' }, 'Describe the screen, who uses it, and what they need to do. For a new composition, name the Youlify atoms you want to use.'),
    settings, composer, feedback);
  const conversation = conversationThread(userTurn, reply);
  conversation.hidden = true;

  function submitPrompt(prompt) {
    try {
      const draft = applyPlaygroundBrief(prompt, spec, componentUsage.value);
      commit({ ...draft.spec, platform: platform.value }, { newScreen: draft.newScreen });
      showPrompt(prompt);
      tell('');
      return true;
    } catch (error) {
      tell(error.message, 'error');
      return false;
    }
  }

  function showPrompt(prompt) {
    userTurn.replaceChildren(conversationTextBlurb(prompt));
    userTurn.hidden = false;
  }

  function setSpec(next) {
    if (spec?.template !== next.template) runtime = makeRuntime();
    spec = { ...next, platform: next.platform ?? 'rcm' };
    platform.value = spec.platform;
    componentUsage.value = spec.componentUsage ?? 'catalog';
    if (example) example.hidden = !showWritingExample;
    const popupAction = spec.template === 'popup-window' && button('Download HTML', {
      onClick: async () => {
        try {
          await exportReview(spec);
          tell('');
        } catch {
          tell('The HTML download is unavailable. Please try again.', 'error');
        }
      },
    });
    artifact.replaceChildren(renderPrototype(spec, runtime, { embedded: true,
      renderPopup: (props) => popupPreview(props, { action: popupAction }),
    }));
    intro.hidden = true;
    conversation.hidden = false;
    prompt.prepend(feedback);
    prompt.hidden = false;
  }

  function commit(next, { newScreen = false } = {}) {
    if (JSON.stringify(spec) === JSON.stringify(next)) return;
    if (newScreen) showWritingExample = false;
    if (newScreen) runtime = makeRuntime();
    setSpec(next);
  }

  try {
    const template = params.get('template');
    const initial = makePatternSpec(writingExample?.pattern || params.get('pattern'))
      || (templates.some(({ id }) => id === template) ? makeSpec(template, { claim: params.get('claim') }) : null);
    if (initial) {
      setSpec(validatePlaygroundSpec(initial));
      if (params.get('pattern') === askAIConversation.id) showPrompt(askAIConversation.examplePrompt);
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
