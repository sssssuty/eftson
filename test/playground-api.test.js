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

function request(message, { spec = null, history = [], site = origin } = {}) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { Origin: site, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, spec, usage: 'catalog', platform: 'rcm' }),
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
      { type: 'output_text', text: JSON.stringify({ brief: null, pattern: null, tab: null, ...plan }) },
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
