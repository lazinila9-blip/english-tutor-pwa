import test from 'node:test';
import assert from 'node:assert/strict';
import { translateWithMistral } from '../server.js';

test('translateWithMistral sends the text and returns the translation', async () => {
  let request;
  const fetchImpl = async (url, options) => {
    request = { url, options };
    return new Response(
      JSON.stringify({ choices: [{ message: { content: 'Инфляция растёт.' } }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };
  const translation = await translateWithMistral('Inflation rises', {
    apiKey: 'test-key',
    model: 'test-model',
    fetchImpl
  });
  assert.equal(translation, 'Инфляция растёт.');
  assert.equal(request.url, 'https://api.mistral.ai/v1/chat/completions');
  assert.equal(request.options.headers.Authorization, 'Bearer test-key');
  const body = JSON.parse(request.options.body);
  assert.equal(body.model, 'test-model');
  assert.equal(body.messages[1].content, 'Inflation rises');
});

test('translateWithMistral requires configuration', async () => {
  await assert.rejects(
    translateWithMistral('Text', { apiKey: '', model: '', fetchImpl: async () => {} }),
    (error) => error.code === 'AI_NOT_CONFIGURED'
  );
});

test('translateWithMistral rejects empty text', async () => {
  await assert.rejects(
    translateWithMistral(' ', { apiKey: 'test-key', model: 'test-model', fetchImpl: async () => {} }),
    (error) => error.code === 'INVALID_TEXT'
  );
});

test('translateWithMistral rejects text over the limit', async () => {
  await assert.rejects(
    translateWithMistral('x'.repeat(20001), {
      apiKey: 'test-key',
      model: 'test-model',
      fetchImpl: async () => {}
    }),
    (error) => error.code === 'TEXT_TOO_LONG'
  );
});
