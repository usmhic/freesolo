// What the pitch borrows from the game itself: a mission, the cities and the travel ranks. They are
// read from the app's own files, so the site never promises a place the game doesn't have.
import { readFileSync, readdirSync } from 'node:fs';
import { cp, mkdir } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const play = new URL('api/src/main/resources/play/cities/', root);
const json = (path) => JSON.parse(readFileSync(new URL(path, play), 'utf8'));

export const mission = json('tangier/missions/01-grand-socco.json');
export const cities = readdirSync(play)
  .filter((name) => !name.includes('.'))
  .map((id) => ({
    ...json(`${id}/city.json`),
    missions: readdirSync(new URL(`${id}/missions/`, play)).length,
  }))
  // Hidden cities are still being tested in the game, so the site doesn't show them yet.
  .filter((city) => !city.hidden)
  .sort((a, b) => a.order - b.order);

export const words = {};
for (const lang of ['fr', 'en', 'ar', 'es'])
  words[lang] = (await import(new URL(`web/lib/i18n/dictionaries/${lang}.ts`, root))).default;

/** Copies the photos the page uses next to the screenshots, and returns their address. */
const photos = new URL('shots/photos/', import.meta.url);
await mkdir(photos, { recursive: true });
for (const { photo } of [mission, ...cities])
  await cp(new URL(`web/public${photo.url}`, root), new URL(photo.url.split('/').pop(), photos));
export const src = (photo) => `{assets}/shots/photos/${photo.url.split('/').pop()}`;

export const credit = ({ photo }) =>
  `<a href="${photo.page}">${photo.author}, ${photo.license}</a>`;
