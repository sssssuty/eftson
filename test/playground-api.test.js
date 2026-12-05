import assert from 'node:assert/strict';
import test from 'node:test';
import { handlePlaygroundRequest } from '../server/playground.js';
import { applyPlaygroundBrief, createPrototype } from '../src/prototype/create.js';

const origin = 'https://eftson.com';
const endpoint = 'https://playground.example/api/playground';
const permitted = { limit: async () => ({ success: true }) };
const env = {
  OPENAI_API_KEY: 'test-only',
  PLAYGROUND_ORIGINS: origin,
  PLAYGROUND_CLIENT_LIMIT: permitted,
  PLAYGROUND_SITE_LIMIT: permitted,
};

function request(message, { spec = null, history = [], site = origin, usage = 'catalog' } = {}) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { Origin: site, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, spec, usage, platform: 'rcm' }),
  });
}

function model(plan, inspect = () => {}) {
  return async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(options.body);
    assert.equal(body.store, false);
    assert.equal(body.text.format.strict, true);
    inspect(body);
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [
      { type: 'output_text', text: JSON.stringify({ brief: null, template: null, pattern: null, tab: null, warningPopup: null, ...plan }) },
    ] }] });
  };
}

test('Playground API builds Quick Info, answers questions, and changes its default tab', async () => {
  const built = await handlePlaygroundRequest(request('做一个 Quick Info'), env,
    model({ action: 'build_pattern', message: '这是 Quick Info。', pattern: 'quick-info' }));
  assert.equal(built.status, 200);
  assert.equal(built.headers.get('Access-Control-Allow-Origin'), origin);
  const { spec } = await built.json();
  assert.deepEqual(spec.nodes.map(({ type }) => type), ['heading', 'quick-info']);

  const history = [{ role: 'user', content: '做一个 Quick Info' }, { role: 'assistant', content: '这是 Quick Info。' }];
  const answer = await handlePlaygroundRequest(request('Notes 能做什么？', { history, spec }), env,
    model({ action: 'reply', message: '可以写笔记或添加附件。' }, ({ input }) => {
      assert.deepEqual(input.slice(0, 2), history);
      assert.deepEqual(JSON.parse(input.at(-1).content).currentPrototype, spec);
    }));
  assert.deepEqual(await answer.json(), { message: '可以写笔记或添加附件。', spec: null });

  const updated = await handlePlaygroundRequest(request('把 Notes 设成默认打开', { history, spec }), env,
    model({ action: 'quick_info_tab', message: '默认打开 Notes。', tab: 'Notes' }));
  assert.deepEqual((await updated.json()).spec.nodes.at(-1).props, { initialTab: 'Notes' });
  assert.deepEqual(spec.nodes.at(-1).props, {});

  const invalid = await handlePlaygroundRequest(request('修改当前原型', { spec }), env,
    model({ action: 'edit', message: 'Done.', brief: 'Build a chart.' }));
  assert.equal((await invalid.json()).spec, null);
});

test('Playground API rejects disallowed origins, missing configuration, and rate-limited requests', async () => {
  const noModel = () => assert.fail('The model was called');
  assert.equal((await handlePlaygroundRequest(request('hello', { site: 'https://other.example' }), env, noModel)).status, 403);
  assert.equal((await handlePlaygroundRequest(request('hello'), { ...env, OPENAI_API_KEY: '' }, noModel)).status, 503);
  assert.equal((await handlePlaygroundRequest(request('hello'), {
    ...env, PLAYGROUND_CLIENT_LIMIT: { limit: async () => ({ success: false }) },
  }, noModel)).status, 429);
  const preflight = await handlePlaygroundRequest(new Request(endpoint, { method: 'OPTIONS', headers: { Origin: origin } }), env, noModel);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Methods'), 'POST, OPTIONS');
});

test('explicit Warning Popup copy and multi-field edits survive the full Playground API path', async () => {
  const title = 'This claim will be moved to the Claim Review Work Queue.';
  const description = 'If it passes all claim checks, it will be queued for submission. Otherwise, it will remain in Claim Review for your review.';
  const brief = `generate a prototype of a warning popup with text below\n${title}\n${description}\n\nCTA: Back / Confirm`;
  const edit = `I want you to change the "Confirm Action" to "${title}"\n\nchange "Review this action before continuing." to "${description}"`;
  const expected = { variant: 'warning', title, description, cancelLabel: 'Back', confirmLabel: 'Confirm' };
  const popup = (spec) => spec.nodes.find(({ type }) => type === 'popup').props;
  let upstreamCalls = 0;
  const noModel = async () => { upstreamCalls += 1; throw new Error('Unexpected model call'); };

  const built = await handlePlaygroundRequest(request(brief), env, noModel);
  assert.equal(built.status, 200);
  const { spec } = await built.json();
  assert.deepEqual(popup(spec), expected);
  assert.deepEqual(popup(createPrototype(brief)), expected);
  for (const separator of [':\n', '：\n', ' \r\n']) {
    const formatted = brief.replace('below\n', 'below' + separator);
    const result = await handlePlaygroundRequest(request(formatted), env, noModel);
    assert.equal(result.status, 200);
    assert.deepEqual(popup((await result.json()).spec), expected);
  }

  const original = createPrototype('Build a Warning Popup.\nCancel: Back\nConfirm: Confirm');
  const updated = await handlePlaygroundRequest(request(edit, { spec: original }), env, noModel);
  assert.equal(updated.status, 200);
  assert.deepEqual(popup((await updated.json()).spec), expected);
  assert.equal(popup(original).title, 'Confirm Action');
  assert.deepEqual(popup(applyPlaygroundBrief(edit, original).spec), expected);

  const repeated = await handlePlaygroundRequest(request(edit, { spec }), env, noModel);
  assert.deepEqual(await repeated.json(), { message: 'The current popup already uses that copy.', spec: null });

  const rejected = await handlePlaygroundRequest(request('Change the popup title to "New Title"\nChange "Unknown text" to "New body"', { spec }), env, noModel);
  assert.equal((await rejected.json()).spec, null);
  assert.equal(popup(spec).title, title);
  assert.equal(upstreamCalls, 0);

  const interpreted = await handlePlaygroundRequest(request('Can you shorten both messages?', { spec }), env,
    model({ action: 'edit', message: 'Updated the title and body.', brief: 'Change the popup title to "Move Claim"\nChange the popup body to "Confirm to send the claim to review."' }));
  assert.deepEqual(popup((await interpreted.json()).spec), { ...expected, title: 'Move Claim', description: 'Confirm to send the claim to review.' });
});

test('Playground API handles upstream failures without returning a prototype or provider details', async () => {
  const failed = await handlePlaygroundRequest(request('hello'), env, async () => new Response('Private upstream details', { status: 401 }));
  assert.equal(failed.status, 502);
  assert.deepEqual(await failed.json(), { error: 'The Playground AI service could not respond. Please try again.' });
});

test('structured Warning Popup requests keep supplied copy across natural-language variations', async () => {
  const title = 'This claim will be moved to the Claim Review Work Queue.';
  const description = 'If it passes all claim checks, it will be queued for submission. Otherwise, it will remain in Claim Review for your review.';
  const popup = { variant: 'warning', title, description, cancelLabel: 'Back', confirmLabel: 'Confirm' };
  const literal = (text) => ({ text, source: 'verbatim' });
  const warningPopup = { title: literal(title), description: literal(description), cancelLabel: literal('Back'), confirmLabel: literal('Confirm') };
  for (const message of [
    `Can we show a warning before moving a claim? Say "${title}" and then "${description}". Buttons are Back and Confirm.`,
    `请用 Back 和 Confirm 做按钮。做一个 warning popup，标题用“${title}” 正文用“${description}”`,
    `Start with Back and Confirm as the actions for a warning popup. The title should read "${title}". The body should say "${description}"`,
  ]) {
    const result = await handlePlaygroundRequest(request(message), env,
      model({ action: 'build_warning_popup', message: 'Model status should not be used.', warningPopup }, ({ input, text }) => {
        assert.equal(JSON.parse(input.at(-1).content).message, message);
        assert.ok(text.format.schema.properties.warningPopup);
      }));
    assert.equal(result.status, 200);
    const response = await result.json();
    assert.deepEqual(response.spec?.nodes.map(({ type }) => type), ['heading', 'popup']);
    assert.deepEqual(response.spec.nodes[1].props, popup);
    assert.equal(response.message, message.includes('请') ? '已生成警告弹窗。' : 'Built the Warning Popup.');
  }

  const incomplete = await handlePlaygroundRequest(request(`I need a warning popup about reviewing the claim. The title should read "${title}".\nCTA: Back / Confirm`), env,
    model({ action: 'build_warning_popup', message: 'Done.', warningPopup: { title: null, description: null, cancelLabel: null, confirmLabel: null } }));
  assert.deepEqual(await incomplete.json(), { message: 'I couldn’t confirm the warning popup’s body. What should it say?', spec: null });

  const changed = await handlePlaygroundRequest(request(`Show a warning popup that says "${title}" and then "${description}". Use Back and Confirm.`), env,
    model({ action: 'build_warning_popup', message: 'Done.', warningPopup: { ...warningPopup, description: literal('Edited by the model.') } }));
  assert.deepEqual(await changed.json(), { message: 'I couldn’t confirm the warning popup’s body. What should it say?', spec: null });

  const intent = 'Before submitting the claim, show a warning popup about sending the claim for review.';
  const drafted = { ...warningPopup, title: { text: 'Send Claim for Review', source: 'draft' },
    description: { text: 'This sends the claim to the review queue.', source: 'draft' }, cancelLabel: null, confirmLabel: null };
  const foundations = await handlePlaygroundRequest(request(intent, { usage: 'foundations' }), env,
    model({ action: 'build_warning_popup', message: 'Done.', warningPopup: drafted }));
  const { spec } = await foundations.json();
  assert.equal(spec.componentUsage, 'foundations');
  assert.deepEqual(spec.nodes[0].props, { title: drafted.title.text, description: drafted.description.text });
  assert.deepEqual(spec.nodes[1].props.atoms.map(({ label }) => label), ['Cancel', 'Confirm']);

  const fallback = await handlePlaygroundRequest(request(intent), env,
    model({ action: 'build', message: 'Built with the requested copy.', brief: 'Build a Warning Popup.' }));
  assert.equal((await fallback.json()).spec, null);
});

test('the Playground prefers template matches, then patterns, then catalog components', async () => {
  const named = await handlePlaygroundRequest(request('Build Payment Analysis'), env, () => assert.fail('A named recipe should be resolved directly'));
  assert.equal((await named.json()).spec.template, 'payment-analysis');

  const both = await handlePlaygroundRequest(request('Build a claim-review workspace for charting submissions.'), env,
    model({ action: 'build_pattern', message: 'Done.', template: 'claim-review-dashboard', pattern: 'analytics-dashboard' }, ({ input }) => {
      const { designIndex } = JSON.parse(input.at(-1).content);
      assert.ok(designIndex.templates.some(({ id }) => id === 'claim-review-dashboard'));
      assert.ok(designIndex.patterns.some(({ id }) => id === 'analytics-dashboard'));
      assert.ok(designIndex.catalog.Foundations.some(({ id }) => id === 'typography'));
      assert.ok(designIndex.catalog.Atoms.some(({ id }) => id === 'button/icon-only-button'));
    }));
  assert.equal((await both.json()).spec.template, 'claim-review-dashboard');

  const pattern = await handlePlaygroundRequest(request('Show procedure codes and modifiers in a small editable list.'), env,
    model({ action: 'build', message: 'Done.', pattern: 'charges', brief: 'Build a Primary Table.' }));
  assert.ok((await pattern.json()).spec.nodes.some(({ type }) => type === 'charges'));

  const component = await handlePlaygroundRequest(request('Give me a calendar to pick a date.'), env,
    model({ action: 'build', message: 'Done.', brief: 'Build a Date Picker.' }));
  assert.ok((await component.json()).spec.nodes.some(({ props }) => props.page === 'Date Picker'));
});
