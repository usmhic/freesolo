// The scenes for screenshots.mjs. Start the API and the web app first, as docs/development.md says.
// They need no account and no demo data: the missions ship with the API.
const base = process.env.APP_URL ?? 'http://localhost:3002';
const mission = '/play/lessons/tangier-grand-socco';

const solve = async (page) => {
  await page.locator('main input').first().fill('9 April 1947');
  await page.locator('main button[type=submit]').first().click();
  await page.waitForTimeout(1500);
};

export default {
  base,
  ids: () => ({}),
  cookies: (lang) => [{ name: 'freesolo-lang', value: lang, url: base }],
  shots: [
    { name: 'phone-play', device: 'phone', path: () => '/play' },
    { name: 'phone-city', device: 'phone', path: () => '/play/tangier' },
    { name: 'phone-mission', device: 'phone', path: () => mission },
    {
      name: 'phone-story',
      device: 'phone',
      path: () => mission,
      before: async (page) => {
        await solve(page);
        await page.evaluate(() => scrollTo({ top: 420, behavior: 'instant' }));
        await page.waitForTimeout(500);
      },
    },
    { name: 'phone-passport', device: 'phone', path: () => '/passport' },
  ],
};
