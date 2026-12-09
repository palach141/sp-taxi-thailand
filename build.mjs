// Static build: node build.mjs → index.html (EN), ru/index.html, th/index.html
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const T = JSON.parse(readFileSync('src/i18n.json', 'utf8'));
const MAP = JSON.parse(readFileSync('data/map.json', 'utf8'));
const PHONE = '66988269957';
const PHONE_H = '+66 98 826 9957';
const LINE = 'https://line.me/ti/p/P3WwRhX7dP';
const FB = 'https://www.facebook.com/Sompobpromdee';
const DOMAIN = (existsSync('CNAME') ? readFileSync('CNAME', 'utf8').trim() : '');
const SITE = DOMAIN ? `https://${DOMAIN}/` : 'https://palach141.github.io/sp-taxi-thailand/';
const LANGS = [['en', ''], ['ru', 'ru/'], ['th', 'th/']];
const LABEL = { en: 'EN', ru: 'RU', th: 'ไทย' };

const wa = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const I = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3Z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M5 3h3.5l1.7 4.4-2.2 1.4a11 11 0 0 0 7.2 7.2l1.4-2.2L21 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
  line: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 4 3.5 7.3 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-6A7.3 7.3 0 0 0 22 11c0-4.4-4.5-8-10-8Zm-3.8 10.4H6.3a.5.5 0 0 1-.5-.5V9.1a.5.5 0 0 1 1 0v3.3h1.4a.5.5 0 0 1 0 1Zm2-.5a.5.5 0 0 1-1 0V9.1a.5.5 0 0 1 1 0Zm4.6 0a.5.5 0 0 1-.9.3l-1.9-2.6v2.3a.5.5 0 0 1-1 0V9.1a.5.5 0 0 1 .9-.3l1.9 2.6V9.1a.5.5 0 0 1 1 0Zm3.1-2.4a.5.5 0 0 1 0 1h-1.4v.9h1.4a.5.5 0 0 1 0 1h-1.9a.5.5 0 0 1-.5-.5V9.1a.5.5 0 0 1 .5-.5h1.9a.5.5 0 0 1 0 1h-1.4v.9Z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.8 1.3-3.8 3.8v2.4H8v3h2.5V21Z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 12h14m-5-5 5 5-5 5"/></svg>',
};

const GALLERY = [
  ['g8', 'Thai Airways plane park'], ['g4', 'Guests relaxing on a day trip'], ['g26', 'Selfie with guests'],
  ['g10', 'Take Me Home farm'], ['g2', 'Guests by the car'], ['g6', 'Group photo in the mountains'],
  ['g24', 'Visiting a temple'], ['g25', 'Airport pickup'], ['g33', 'Toyota Innova at a temple'],
];

const css = readFileSync('src/style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{}:;,>]) ?/g, '$1').trim();
const js = readFileSync('src/app.js', 'utf8');

function page(lang, path) {
  const t = T[lang];
  const base = path ? '../' : '';
  const book = wa(t.waText);
  const url = SITE + path;
  const places = MAP.places.map((p) => ({ id: p.id, x: p.x, y: p.y, h: p.hours, n: p.name[lang], d: p.desc[lang] }));
  const bkk = places.find((p) => p.id === 'bangkok');

  const ld = {
    '@context': 'https://schema.org', '@type': 'TaxiService', name: 'SP Taxi Thailand — Mr. Som',
    provider: { '@type': 'Person', name: 'Sompob Promdee', alternateName: 'Mr. Som' },
    telephone: '+' + PHONE, areaServed: 'Thailand', url, image: SITE + 'img/og.jpg',
    sameAs: [FB, LINE],
  };

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t.title}</title>
<meta name="description" content="${esc(t.metaDesc)}">
<meta name="theme-color" content="#0f2a23">
<link rel="canonical" href="${url}">
${LANGS.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE + p}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.metaDesc)}"><meta property="og:image" content="${SITE}img/og.jpg"><meta property="og:url" content="${url}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230f2a23'/%3E%3Ctext x='16' y='22' font-family='Georgia' font-size='18' font-weight='700' text-anchor='middle' fill='%23e3b04b'%3ES%3C/text%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="${base}img/icon-180.png">
<link rel="preload" as="image" href="${base}img/som-800.webp" imagesrcset="${base}img/som-480.webp 480w, ${base}img/som-800.webp 800w" imagesizes="(min-width:900px) 420px, 78vw" fetchpriority="high">
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="l-${lang}">
<a class="skip" href="#main">Skip</a>
<header class="top">
  <div class="wrap top__in">
    <a class="brand" href="${base}${path}" aria-label="SP Taxi Thailand"><svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#e3b04b"/><circle cx="20" cy="20" r="15.5" fill="none" stroke="#0f2a23" stroke-width="1.2"/><text x="20" y="27.5" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="700" fill="#0f2a23">S</text><path d="M9 31.5h22" stroke="#0f2a23" stroke-width="1.2" stroke-dasharray="2.5 2"/></svg><span>SP&nbsp;Taxi<small>Thailand</small></span></a>
    <nav class="nav" aria-label="Sections">${['about', 'cars', 'book', 'map', 'guests'].map((id, i) => `<a href="#${id}">${id === 'book' ? t.form.kicker : t.nav[i]}</a>`).join('')}</nav>
    <div class="langs" role="navigation" aria-label="Language">${LANGS.map(([l, p]) => `<a href="${base}${p}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${LABEL[l]}</a>`).join('')}</div>
    <a class="btn btn--wa btn--sm top__cta" href="${book}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a>
  </div>
</header>

<main id="main">
<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="kicker">${t.heroKicker}</p>
      <h1>${t.heroTitle}</h1>
      <p class="lead">${t.heroLead}</p>
      <div class="cta-row">
        <a class="btn btn--wa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>${t.book}</span></a>
        <a class="btn btn--ghost" href="tel:+${PHONE}">${I.phone}<span>${PHONE_H}</span></a>
      </div>
      <p class="note"><i class="dot"></i>${t.heroNote}</p>
    </div>
    <figure class="hero__photo">
      <img src="${base}img/som-800.webp" srcset="${base}img/som-480.webp 480w, ${base}img/som-800.webp 800w" sizes="(min-width:900px) 420px, 78vw" width="800" height="808" alt="Sompob Promdee (Mr. Som)" fetchpriority="high" decoding="async">
      <figcaption><b>Mr. Som</b><span>Sompob Promdee</span></figcaption>
      <span class="plate" aria-hidden="true">SP · 24/7</span>
    </figure>
  </div>
  <div class="wrap"><ul class="chips">${t.chips.map((c) => `<li>${c}</li>`).join('')}</ul></div>
</section>

<section id="about" class="sec about rv">
  <div class="wrap about__in">
    <figure class="about__photo"><img src="${base}img/car-innova-520.webp" srcset="${base}img/car-innova-520.webp 520w, ${base}img/car-innova-900.webp 900w" sizes="(min-width:900px) 460px, 92vw" width="520" height="514" alt="Mr. Som with his Toyota" loading="lazy" decoding="async"></figure>
    <div>
      <p class="kicker">${t.aboutKicker}</p>
      <h2>${t.aboutTitle}</h2>
      ${t.aboutP.map((p) => `<p>${p}</p>`).join('')}
      <dl class="facts">${t.aboutFacts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <blockquote>${t.aboutQuote}</blockquote>
    </div>
  </div>
</section>

<section id="cars" class="sec rv">
  <div class="wrap">
    <p class="kicker">${t.fleetKicker}</p>
    <h2>${t.fleetTitle}</h2>
    <ul class="fleet">${t.fleet.map((f) => `<li class="car"><img src="${base}img/${f.img}.webp" alt="${esc(f.name)}" loading="lazy" decoding="async" width="720" height="405"><div class="car__body"><h3>${f.name}</h3><p class="car__seats">${f.seats}</p><p>${f.text}</p></div></li>`).join('')}</ul>
  </div>
</section>

<section id="book" class="sec book">
  <div class="wrap book__in">
    <div>
      <p class="kicker">${t.form.kicker}</p>
      <h2>${t.form.title}</h2>
      <p>${t.form.lead}</p>
      <ul class="inc">${t.form.inc.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
    <form class="form" id="bf" autocomplete="on">
      <label class="f2">${t.form.from}<select name="from">${t.form.pick.map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></label>
      <label class="f2">${t.form.to}<select name="to">${['pattaya', 'huahin', 'khaoyai'].map((id) => places.find((p) => p.id === id)).concat(places.filter((p) => !['bangkok', 'suvarnabhumi', 'pattaya', 'huahin', 'khaoyai'].includes(p.id))).map((p) => `<option value="${p.id}">${p.n}</option>`).join('')}<option value="bkk">${t.form.pick[2]}</option><option value="air">${t.form.pick[0]}</option><option value="other">${t.form.other}</option></select></label>
      <label>${t.form.date}<input type="date" name="date" required></label>
      <label>${t.form.time}<input type="time" name="time" required></label>
      <label class="f2">${t.form.car}<select name="car">${t.fleet.map((r, i) => `<option value="${i}">${r.name}</option>`).join('')}</select></label>
      <label>${t.form.pax}<select name="pax">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>${t.form.bags}<select name="bags">${[0, 1, 2, 3, 4, 5, 6, 8, 10].map((n) => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="f2">${t.form.note}<input type="text" name="note" maxlength="140" placeholder="TG 123"></label>
      <button class="btn btn--wa f2" type="submit">${I.wa}<span>${t.form.send}</span></button>
    </form>
  </div>
</section>

<section id="map" class="sec map">
  <div class="wrap map__in">
    <div class="map__head">
      <p class="kicker">${t.mapKicker}</p>
      <h2>${t.mapTitle}</h2>
      <p>${t.mapLead}</p>
    </div>
    <div class="map__side">
      <div class="place" id="place" aria-live="polite">
        <h3 id="pn"></h3><p id="pd"></p><p class="place__h" id="ph"></p>
        <a class="btn btn--wa btn--sm" id="pa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>${t.mapAsk}</span></a>
      </div>
      <ul class="plist">${places.filter((p) => p.id !== 'suvarnabhumi').map((p) => `<li><button type="button" data-id="${p.id}">${p.n}</button></li>`).join('')}</ul>
    </div>
    <svg class="map__svg" viewBox="${MAP.viewBox}" role="img" aria-label="${esc(t.mapTitle)}">
      <path class="land" d="${MAP.path}"/>
      <g class="routes">${places.filter((p) => p.id !== 'bangkok' && p.id !== 'suvarnabhumi').map((p) => `<path pathLength="100" data-r="${p.id}" d="M${bkk.x} ${bkk.y}Q${((bkk.x + p.x) / 2 + (p.y - bkk.y) * 0.18).toFixed(1)} ${((bkk.y + p.y) / 2 - (p.x - bkk.x) * 0.18).toFixed(1)} ${p.x} ${p.y}"/>`).join('')}</g>
      <g class="pins">${places.map((p) => `<g class="pin${p.id === 'bangkok' ? ' pin--home' : ''}" data-id="${p.id}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${esc(p.n)}"><circle r="22" class="hit"/><circle r="${p.id === 'bangkok' ? 9 : 6.5}" class="dot"/></g>`).join('')}</g>
    </svg>
  </div>
</section>

<section class="sec steps rv">
  <div class="wrap">
    <p class="kicker">${t.stepsKicker}</p>
    <h2>${t.stepsTitle}</h2>
    <ol class="steps__list">${t.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
  </div>
</section>

<section id="guests" class="sec guests rv">
  <div class="wrap">
    <p class="kicker">${t.revKicker}</p>
    <h2>${t.revTitle}</h2>
    <p>${t.revLead}</p>
    ${t.reviews.length ? `<ul class="reviews">${t.reviews.map((r) => `<li><blockquote>${r.text}</blockquote><p class="who">${r.name}${r.from ? ` · ${r.from}` : ''}</p></li>`).join('')}</ul>` : ''}
    <ul class="wall">${GALLERY.map(([f, a], i) => `<li${i === 0 ? ' class="big"' : ''}><img src="${base}img/${f}.webp" alt="${a}" loading="lazy" decoding="async" width="414" height="414"></li>`).join('')}</ul>
    <div class="cta-row">
      <a class="btn btn--ghost" href="${FB}" target="_blank" rel="noopener">${I.fb}<span>${t.revFb}</span></a>
    </div>
  </div>
</section>

<section class="sec faq">
  <div class="wrap faq__in">
    <h2>${t.faqTitle}</h2>
    <div>${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

<section class="final">
  <div class="wrap final__in">
    <h2>${t.ctaTitle}</h2>
    <p>${t.ctaLead}</p>
    <div class="cta-row">
      <a class="btn btn--wa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>${t.book}</span></a>
      <a class="btn btn--ghost btn--light" href="${LINE}" target="_blank" rel="noopener">${I.line}<span>${t.lineLabel}</span></a>
      <a class="btn btn--ghost btn--light" href="tel:+${PHONE}">${I.phone}<span>${t.call}</span></a>
    </div>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot__in">
    <p>${t.footer}</p>
    <p><a href="tel:+${PHONE}">${PHONE_H}</a> · <a href="${LINE}" target="_blank" rel="noopener">LINE</a> · <a href="${FB}" target="_blank" rel="noopener">${t.fbLabel}</a></p>
    <p class="credits">${t.credits}: <a href="https://commons.wikimedia.org/wiki/File:Toyota_Fortuner_GUN156_Legender_2.8_LTD_4x4_Platinum_White_Pearl_Mica_with_Attitude_Black_Mica_roof_01.jpg" rel="noopener nofollow">Ethan Llamas</a>, <a href="https://commons.wikimedia.org/wiki/File:2022_Toyota_Camry_2.5_Premium_60th_Anniversary.png" rel="noopener nofollow">Chanokchon</a> (<a href="https://commons.wikimedia.org/wiki/File:2019_Toyota_Corolla_Altis_Hybrid_High.jpg" rel="noopener nofollow">2</a>), <a href="https://commons.wikimedia.org/wiki/File:Toyota_Innova_Crysta_2.4_Z_front_right.jpg" rel="noopener nofollow">Premnath Kudva</a>, <a href="https://commons.wikimedia.org/wiki/File:TOYOTA_GRANVIA_(H300)_China.jpg" rel="noopener nofollow">Dinkun Chen</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener nofollow license">CC BY-SA 4.0</a>, cropped</p>
  </div>
</footer>

<nav class="dock" aria-label="Quick contact">
  <a class="btn btn--wa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>${t.book}</span></a>
  <a class="dock__call" href="tel:+${PHONE}" aria-label="${t.call}">${I.phone}</a>
</nav>
<script>window.P=${JSON.stringify({ places, hours: t.mapHours, wa: `https://wa.me/${PHONE}?text=`, waText: t.waText, f: { ...t.form, inc: undefined, fixed: undefined, onReq: undefined, perCar: undefined, msgPrice: undefined, pick: undefined, title: undefined, lead: undefined } })};${js}</script>
</body>
</html>`;
}

for (const [lang, path] of LANGS) {
  if (path) mkdirSync(path, { recursive: true });
  const html = page(lang, path);
  writeFileSync(path + 'index.html', html);
  console.log(lang, (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB');
}
