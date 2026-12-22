// Runs the example against a fake API, so it needs no server. CI also runs it
// against the real API container (see .github/workflows/docker.yml).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createClient, play } from './index.mjs';

// Fictional data, shaped like the API's responses.
const card = { id: 'demo-1', title: 'The old gate', place: 'Demo Square', free: true, locked: false, points: 100 };
const routes = {
  'GET /actuator/health': { status: 'UP' },
  'GET /api/play/cities': [{ id: 'demo', name: 'Demo City', country: 'Nowhere', lessons: 3, freeLessons: 1 }],
  'POST /api/play/journeys': { days: [{ day: 1, lessons: [card, { ...card, id: 'demo-2', free: false, locked: true }] }] },
  'GET /api/play/lessons/demo-1': { card, challenge: 'Count the arches.', hints: ['Look up.'] },
  'POST /api/play/lessons/demo-1/attempts': { correct: true, feedback: 'Well spotted.', story: 'It was built long ago.' },
};

function fakeFetch(calls) {
  return async (url, init) => {
    const key = `${init.method} ${url.pathname}`;
    calls.push({ key, lang: url.searchParams.get('lang'), body: init.body && JSON.parse(init.body) });
    const body = routes[key];
    return { ok: Boolean(body), status: body ? 200 : 404, json: async () => body };
  };
}

test('plays the first city and answers its first free level', async () => {
  const calls = [];
  const lines = [];
  const client = createClient('http://api.test/', { lang: 'fr', fetchImpl: fakeFetch(calls) });
  const { lesson, result } = await play(client, { days: 1, answer: 'three', log: l => lines.push(l) });

  assert.equal(lesson.challenge, 'Count the arches.');
  assert.equal(result.correct, true);
  assert.deepEqual(calls.find(c => c.key === 'POST /api/play/journeys').body, { cityId: 'demo', days: 1 });
  assert.ok(calls.filter(c => c.key.includes('/api/')).every(c => c.lang === 'fr'));
  assert.ok(lines.some(l => l.includes('Count the arches.')));
});

test('names the available cities when the chosen one does not exist', async () => {
  const client = createClient('http://api.test', { fetchImpl: fakeFetch([]) });
  await assert.rejects(play(client, { city: 'atlantis', log: () => {} }), /Try one of: demo/);
});

test('reports an API error with its status', async () => {
  const client = createClient('http://api.test', { fetchImpl: async () => ({ ok: false, status: 503 }) });
  await assert.rejects(play(client, { log: () => {} }), /GET \/actuator\/health answered 503/);
});
