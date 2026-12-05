import assert from 'node:assert/strict';
import test from 'node:test';
import { handlePlaygroundRequest } from '../server/playground.js';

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

test('Playground API handles upstream failures without returning a prototype or provider details', async () => {
  const failed = await handlePlaygroundRequest(request('hello'), env, async () => new Response('Private upstream details', { status: 401 }));
  assert.equal(failed.status, 502);
  assert.deepEqual(await failed.json(), { error: 'The Playground AI service could not respond. Please try again.' });
});
