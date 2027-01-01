// Captures the README screenshots from a running FreeSolo stack.
//
// Run it inside the Playwright image so no browser install is needed:
//   docker run --rm --network host -v "$PWD:/work" -w /work \
//     -e BASE_URL=http://localhost:3002 -e TOKEN=<admin token> -e TRIP=<trip id> \
//     mcr.microsoft.com/playwright:v1.66.1-noble \
//     sh -c "npm i --no-save --no-package-lock playwright@1.66.1 && node scripts/take-screenshots.mjs"
//
// TOKEN is the `freesolo-token` cookie of a signed-in admin (for the admin and
// signed-in game pages). TRIP is the id of a trip to show on its own page. PNG
// files go to OUT_DIR (default: screenshots-out/); convert them to WebP for docs/images/screenshots.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:3002";
const token = process.env.TOKEN ?? "";
const trip = process.env.TRIP ?? "";
const out = process.env.OUT_DIR ?? "screenshots-out";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();

async function shot(name, path, { mobile = false, auth = false, lang, before } = {}) {
  if (auth && !token) return console.log("skip", name, "(no TOKEN)");
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: mobile ? 3 : 1.5,
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: "light",
    locale: "en-US",
    reducedMotion: "reduce",
  });
  const cookies = [];
  if (auth) cookies.push({ name: "freesolo-token", value: token, url: base });
  if (lang) cookies.push({ name: "freesolo-lang", value: lang, url: base });
  if (cookies.length) await context.addCookies(cookies);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1500);
  if (before) await before(page);
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log("saved", name);
  await context.close();
}

await shot("landing", "/");
await shot("landing-mobile", "/", { mobile: true });
await shot("landing-ar", "/", { lang: "ar" });
await shot("play", "/play");
await shot("play-city", "/play/tangier", { auth: true });
await shot("play-lesson", "/play/lessons/tangier-grand-socco", { auth: true });
await shot("play-lesson-mobile", "/play/lessons/tangier-grand-socco", { auth: true, mobile: true });
await shot("play-solved", "/play/lessons/tangier-grand-socco", {
  before: async (page) => {
    await page.locator("main input").first().fill("9 April 1947");
    await page.locator("main button[type=submit]").first().click();
    await page.waitForTimeout(2000);
  },
});
await shot("passport", "/passport", { auth: true });
await shot("passport-mobile", "/passport", { auth: true, mobile: true });
await shot("ranking", "/ranking");
await shot("trips", "/trips");
await shot("trips-mobile", "/trips", { mobile: true });
if (trip) await shot("trip", `/trips/${trip}`);
await shot("admin", "/admin", { auth: true });
await shot("admin-experiences", "/admin/experiences", { auth: true });
await shot("admin-mobile", "/admin", { auth: true, mobile: true });
await shot("help", "/docs");
await browser.close();
