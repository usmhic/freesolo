// FreeSolo's pitch, laid out like a trip: the opening is a real mission to solve, then a road winds
// through the screens, the cities stand side by side, and the travel ranks climb.
import { cities, credit, mission, src, words } from './theme.mjs';
import { figures, list, step } from './parts.mjs';

// The travel ranks' icons, in ladder order, as the game shows them (web/lib/play.ts).
const RANK_ICONS = ['🎟️', '🥾', '🎒', '🧭', '⛰️', '🌍', '🗺️'];

export const pitch = (ctx) => {
  const { site, c, t, code, escape } = ctx;
  const m = mission.text[code];
  const game = words[code].mission;
  const ranks = Object.values(words[code].ranks);
  return `
<section class="place" data-accepted="${escape(JSON.stringify(mission.accepted))}">
<img class="scene" src="${src(mission.photo)}" alt="" width="960" height="640">
<div class="wrap">
<div class="place-text"><h1>${c.hero.title}</h1><p class="lead">${c.hero.lead}</p></div>
<form class="ticket" autocomplete="off" aria-label="${escape(m.title)}">
<p class="where"><bdi>${m.place}</bdi></p>
<div class="ask-side"><h2>${m.challenge}</h2><p>${m.hook}</p>
<label><span class="sr">${game.answerLabel}</span><input type="text" placeholder="${escape(game.placeholder)}" maxlength="60" enterkeyhint="go"></label>
<div class="ticket-actions"><button class="button accent">${game.check}</button><button type="button" class="hint">${game.needHint}</button></div>
<output data-hints="${escape(JSON.stringify(m.hints))}" data-wrong="${escape(c.hero.wrong)}"></output></div>
<div class="story-side" hidden tabindex="-1"><h2>${m.title}</h2><p>${m.story}</p><p class="won">${c.hero.won}</p><a class="button accent" href="#how">${c.hero.cta}</a></div>
</form>
</div>
<p class="credit">${c.hero.photo} ${credit(mission)}</p>
</section>

<section class="problem wrap"><h2>${c.problem.title}</h2><p>${c.problem.text}</p></section>

<section class="road" id="how"><header class="head wrap"><h2>${c.steps.title}</h2><p>${c.steps.lead}</p></header>
<ol class="wrap">${c.steps.items.map(([title, text], i) => `<li><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M25 0C25 55 75 45 75 100"/><path d="M25 0C25 55 75 45 75 100"/></svg><div class="stop">${step(ctx, i)}</div><div class="stop-text"><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ol></section>

<section class="cities"><header class="head wrap"><h2>${c.cities.title}</h2><p>${c.cities.lead}</p></header>
<ul>${cities
    .map(
      (city) =>
        `<li><img src="${src(city.photo)}" alt="" loading="lazy" decoding="async"><div><h3>${city.text[code].name}</h3><p>${city.text[code].tagline}</p><p class="count">${words[code].play.cardMissions.split('·')[0].replace('{n}', city.missions)}</p></div></li>`,
    )
    .join('')}</ul>
<p class="credit wrap">${c.hero.photos} ${cities.map((city) => `${city.text[code].name}: ${credit(city)}`).join(' · ')}</p></section>

<section class="who wrap" id="who"><h2>${c.cases.title}</h2>
<div class="stubs">${c.cases.items.map(({ who, title, points }) => `<article><h3>${who}</h3><p>${title}</p>${list(points)}</article>`).join('')}</div></section>

<section class="ranks"><div class="wrap"><header class="head"><h2>${c.ranks.title}</h2><p>${c.ranks.text}</p></header>
<ol>${ranks.map(({ name, blurb }, i) => `<li style="--i:${i}"><span aria-hidden="true">${RANK_ICONS[i] ?? ''}</span><h3>${name}</h3><p>${blurb}</p></li>`).join('')}</ol></div></section>

<section class="market wrap"><h2>${c.market.title}</h2><dl>${figures(ctx)}</dl></section>

<section class="model" id="model"><div class="wrap"><header><h2>${c.model.title}</h2><p>${c.model.text}</p></header>
<ol>${c.model.items.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol></div></section>

<section class="today wrap"><h2>${c.today.title}</h2>
${[c.today.done, c.today.next].map(([title, items]) => `<div><h3>${title}</h3>${list(items)}</div>`).join('')}</section>

<section class="ask"><div class="wrap"><h2>${c.ask.title}</h2><p>${c.ask.text}</p><a class="button accent" href="${site.contact}">${t.contact}</a></div></section>`;
};
