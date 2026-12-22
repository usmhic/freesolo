#!/usr/bin/env node
// Plays a FreeSolo city through the public API: checks the API is up, lists the
// cities, plans a short journey and opens the first free level. Uses only the
// endpoints that need no account, and Node's built-in fetch.
//
//   node index.mjs                          # http://localhost:8080, English
//   node index.mjs --api https://api.example.org --lang fr --city porto --days 2
//   node index.mjs --answer "your answer"   # also try an answer on that level

import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

export function createClient(baseUrl, { lang = 'en', fetchImpl = fetch } = {}) {
  const root = baseUrl.replace(/\/+$/, '');
  async function call(method, path, body) {
    const url = new URL(root + path);
    if (path.startsWith('/api/')) url.searchParams.set('lang', lang);
    const res = await fetchImpl(url, {
      method,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`${method} ${path} answered ${res.status}`);
    return res.json();
  }
  return {
    health: () => call('GET', '/actuator/health'),
    cities: () => call('GET', '/api/play/cities'),
    city: id => call('GET', `/api/play/cities/${encodeURIComponent(id)}`),
    journey: (cityId, days) => call('POST', '/api/play/journeys', { cityId, days }),
    lesson: id => call('GET', `/api/play/lessons/${encodeURIComponent(id)}`),
    attempt: (id, answer) => call('POST', `/api/play/lessons/${encodeURIComponent(id)}/attempts`, { answer, hintsUsed: 0 }),
  };
}

export async function play(client, { city, days = 1, answer, log = console.log } = {}) {
  const health = await client.health();
  if (health.status !== 'UP') throw new Error(`API health is ${health.status}`);
  log(`API is up.`);

  const cities = await client.cities();
  if (!cities.length) throw new Error('The API has no cities to play');
  log(`\n${cities.length} cities:`);
  for (const c of cities) log(`  ${c.emoji ?? ''} ${c.name}, ${c.country}: ${c.lessons} levels, ${c.freeLessons} free (${c.id})`);

  const chosen = city ? cities.find(c => c.id === city) : cities[0];
  if (!chosen) throw new Error(`No city with id "${city}". Try one of: ${cities.map(c => c.id).join(', ')}`);

  const journey = await client.journey(chosen.id, days);
  log(`\nA ${days}-day journey in ${chosen.name}:`);
  for (const day of journey.days) {
    log(`  Day ${day.day}`);
    for (const l of day.lessons) log(`    ${l.free ? 'free  ' : 'locked'} ${l.title} at ${l.place} (${l.points} points)`);
  }

  const first = journey.days.flatMap(d => d.lessons).find(l => l.free && !l.locked);
  if (!first) {
    log('\nNo free level to open.');
    return { city: chosen, journey, lesson: null, result: null };
  }
  const lesson = await client.lesson(first.id);
  log(`\nFirst level: ${lesson.card.title}`);
  log(`  ${lesson.challenge}`);
  if (lesson.hints?.length) log(`  Hint: ${lesson.hints[0]}`);

  let result = null;
  if (answer) {
    result = await client.attempt(first.id, answer);
    log('');
    log(`You answered "${answer}": ${result.correct ? 'correct' : 'not yet'}. ${result.feedback ?? ''}`.trim());
    if (result.correct && result.story) log(`\n${result.story}`);
  }
  return { city: chosen, journey, lesson, result };
}

async function main() {
  const { values } = parseArgs({
    options: {
      api: { type: 'string', default: process.env.API_URL || 'http://localhost:8080' },
      lang: { type: 'string', default: 'en' },
      city: { type: 'string' },
      days: { type: 'string', default: '1' },
      answer: { type: 'string' },
    },
  });
  const days = Number(values.days);
  if (!Number.isInteger(days) || days < 1 || days > 14) throw new Error('--days must be a whole number from 1 to 14');
  await play(createClient(values.api, { lang: values.lang }), { city: values.city, days, answer: values.answer });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch(error => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}
