// Static build: node build.mjs → home pages (EN / RU / TH), route pages, 404, llms.txt, robots.txt, sitemap.xml
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';

const T = JSON.parse(readFileSync('src/i18n.json', 'utf8'));
const MAP = JSON.parse(readFileSync('data/map.json', 'utf8'));
const ROUTES = existsSync('data/routes.json') ? JSON.parse(readFileSync('data/routes.json', 'utf8')).routes : [];
const PHONE = '66988269957';
const PHONE_H = '+66 98 826 9957';
const LINE = 'https://line.me/ti/p/P3WwRhX7dP';
const FB = 'https://www.facebook.com/Sompobpromdee';
const EMAIL = 'sompob2108@gmail.com';
// Review links. Leave a link empty until the profile really exists (an empty link hides its button).
// Trustpilot, once the business profile is created: tp: 'https://www.trustpilot.com/evaluate/somwangontour.vip'
const REVIEW = { tp: 'https://www.trustpilot.com/evaluate/somwangontour.vip', g: '', ta: '' };
// Trustpilot business unit id, for a TrustBox widget once there are reviews to show
const TP_UNIT = '6b28c49c89ba15a480002ab0';
const TP_PAGE = REVIEW.tp ? 'https://www.trustpilot.com/review/somwangontour.vip' : '';
// Real guest reviews copied unaltered from the public Trustpilot page (data/trustpilot.json), each linked to its source
const TPR = JSON.parse(readFileSync('data/trustpilot.json', 'utf8'));
const TP_LOC = { en: 'en-US', ru: 'ru-RU', th: 'th-TH-u-ca-gregory' };
const trustBox = (t, lang) => !TPR.reviews.length ? '' : `<div class="tpbox">
      <h3>${t.rvw.tpTitle}</h3>
      <ul class="tpr">${TPR.reviews.map((r) => `<li>
        <p class="tpr__stars" role="img" aria-label="${r.stars} / 5">${'★'.repeat(r.stars)}</p>
        ${r.title ? `<h4>${esc(r.title)}</h4>` : ''}
        <blockquote>${esc(r.text)}</blockquote>
        <p class="tpr__who"><b>${esc(r.name)}</b> · ${r.cc}</p>
        <p class="tpr__meta">${t.rvw.tpExp}: ${new Date(r.exp).toLocaleDateString(TP_LOC[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' })} · <a href="https://www.trustpilot.com/reviews/${r.id}" target="_blank" rel="noopener">${t.rvw.tpRead}</a></p>
      </li>`).join('')}</ul>
      <p class="tpbox__all">${t.rvw.tpNote} <a href="${TP_PAGE}" target="_blank" rel="noopener">${t.rvw.tpAll} →</a></p>
    </div>`;
const DOMAIN = (existsSync('CNAME') ? readFileSync('CNAME', 'utf8').trim() : '');
const SITE = DOMAIN ? `https://${DOMAIN}/` : 'https://palach141.github.io/sp-taxi-thailand/';
const LANGS = [['en', ''], ['ru', 'ru/'], ['th', 'th/']];
const LABEL = { en: 'EN', ru: 'RU', th: 'ไทย' };
const RPHOTO = existsSync('data/route-photos.json') ? JSON.parse(readFileSync('data/route-photos.json', 'utf8')) : {};
const BIZ = SITE + '#business', SOM = SITE + '#mr-som';

const wa = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const hrs = (h, lang) => String(h).replace('.', lang === 'en' ? '.' : ',');
const place = (id) => MAP.places.find((p) => p.id === id);
const routeFor = (id) => ROUTES.find((r) => r.id === id);
// airport and return routes: facts live here, texts in data/routes-extra.json
const EXTRA_META = {
  'suvarnabhumi-airport-to-pattaya': { from: 'suvarnabhumi', to: 'pattaya', km: 120, hours: 1.5, photo: 'pattaya', formFrom: 0, formTo: 'pattaya' },
  'suvarnabhumi-airport-to-hua-hin': { from: 'suvarnabhumi', to: 'huahin', km: 220, hours: 3, photo: 'huahin', formFrom: 0, formTo: 'huahin' },
  'suvarnabhumi-airport-to-bangkok': { from: 'suvarnabhumi', to: 'bkkcity', km: 30, hours: 0.75, photo: 'bangkok', formFrom: 0, formTo: 'bkk' },
  'don-mueang-airport-to-pattaya': { from: 'dmk', to: 'pattaya', km: 160, hours: 2.5, photo: 'pattaya', formFrom: 1, formTo: 'pattaya' },
  'pattaya-to-suvarnabhumi-airport': { from: 'pattaya', to: 'suvarnabhumi', km: 120, hours: 1.5, photo: 'pattaya', formFrom: 3, formTo: 'air' },
  'hua-hin-to-bangkok': { from: 'huahin', to: 'bkkcity', km: 200, hours: 3, photo: 'huahin', formFrom: 4, formTo: 'bkk' },
  'suvarnabhumi-airport-to-sukhumvit': { from: 'suvarnabhumi', to: 'sukhumvit', km: 35, hours: 1, photo: 'bangkok', formFrom: 0, formTo: 'bkk' },
  'suvarnabhumi-airport-to-silom-sathorn': { from: 'suvarnabhumi', to: 'silom', km: 40, hours: 1, photo: 'night', formFrom: 0, formTo: 'bkk' },
  'suvarnabhumi-airport-to-siam-pratunam': { from: 'suvarnabhumi', to: 'siam', km: 35, hours: 1, photo: 'bangkok', formFrom: 0, formTo: 'bkk' },
  'suvarnabhumi-airport-to-khao-san-old-city': { from: 'suvarnabhumi', to: 'khaosan', km: 40, hours: 1, photo: 'palace', formFrom: 0, formTo: 'bkk' },
  'suvarnabhumi-airport-to-chao-phraya-riverside': { from: 'suvarnabhumi', to: 'riverside', km: 40, hours: 1, photo: 'night', formFrom: 0, formTo: 'bkk' },
  'don-mueang-airport-to-bangkok': { from: 'dmk', to: 'bkkcity', km: 30, hours: 1, photo: 'bangkok', formFrom: 1, formTo: 'bkk' },
  'bangkok-to-suvarnabhumi-airport': { from: 'bkkcity', to: 'suvarnabhumi', km: 30, hours: 0.75, photo: 'airport', formFrom: 2, formTo: 'air' },
  'u-tapao-airport-to-pattaya': { from: 'utapao', to: 'pattaya', km: 45, hours: 0.75, photo: 'pattaya', formFrom: 5, formTo: 'pattaya' },
  'u-tapao-airport-to-bangkok': { from: 'utapao', to: 'bkkcity', km: 190, hours: 2.5, photo: 'bangkok', formFrom: 5, formTo: 'bkk' },
  'suvarnabhumi-airport-to-ayutthaya': { from: 'suvarnabhumi', to: 'ayutthaya', km: 90, hours: 1.5, photo: 'ayutthaya', formFrom: 0, formTo: 'ayutthaya' },
  'bangkok-to-damnoen-saduak': { from: 'bkkcity', to: 'damnoen', km: 100, hours: 1.5, photo: 'damnoen', formFrom: 2, formTo: 'damnoen' },
  'bangkok-to-chiang-mai': { from: 'bkkcity', to: 'chiangmai', km: 700, hours: 9, photo: 'khaoyai', formFrom: 2, formTo: 'chiangmai' },
  'bangkok-to-lopburi': { from: 'bkkcity', to: 'lopburi', km: 150, hours: 2.5, photo: 'ayutthaya', formFrom: 2, formTo: 'other' },
  'don-mueang-airport-to-sukhumvit': { from: 'dmk', to: 'sukhumvit', km: 30, hours: 1, photo: 'bangkok', formFrom: 1, formTo: 'bkk' },
  'don-mueang-airport-to-silom-sathorn': { from: 'dmk', to: 'silom', km: 30, hours: 1, photo: 'night', formFrom: 1, formTo: 'bkk' },
  'don-mueang-airport-to-siam-pratunam': { from: 'dmk', to: 'siam', km: 25, hours: 1, photo: 'bangkok', formFrom: 1, formTo: 'bkk' },
  'pattaya-to-don-mueang-airport': { from: 'pattaya', to: 'dmk', km: 160, hours: 2.5, photo: 'pattaya', formFrom: 3, formTo: 'air' },
};
const EXTRA = ['data/routes-extra.json', 'data/routes-extra-2.json', 'data/routes-extra-3.json'].flatMap((f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).routes : [])).filter((r) => EXTRA_META[r.slug]);
const ALLR = [...ROUTES, ...EXTRA];
// car pages: data/cars.json = { cars:[{slug, idx (index in t.fleet), en, ru, th}], hub:{en,ru,th} }
const CARS = existsSync('data/cars.json') ? JSON.parse(readFileSync('data/cars.json', 'utf8')) : { cars: [], hub: {} };
const CAR_SEATS = [7, 4, 4, 7, 10], CAR_BODY = ['Sedan or MPV', 'Sedan', 'Sedan', 'SUV', 'Van'];
const CAR_ROUTES = {
  'private-taxi': ['suvarnabhumi-airport-to-bangkok', 'suvarnabhumi-airport-to-pattaya', 'don-mueang-airport-to-bangkok', 'bangkok-to-ayutthaya', 'bangkok-to-kanchanaburi', 'u-tapao-airport-to-pattaya'],
  'toyota-altis': ['suvarnabhumi-airport-to-sukhumvit', 'suvarnabhumi-airport-to-silom-sathorn', 'suvarnabhumi-airport-to-siam-pratunam', 'bangkok-to-suvarnabhumi-airport', 'bangkok-to-ayutthaya', 'don-mueang-airport-to-sukhumvit'],
  'toyota-camry': ['bangkok-to-hua-hin', 'bangkok-to-pattaya', 'bangkok-to-khao-yai', 'suvarnabhumi-airport-to-hua-hin', 'bangkok-to-lopburi', 'bangkok-to-chiang-mai'],
  'toyota-fortuner': ['bangkok-to-khao-yai', 'bangkok-to-kanchanaburi', 'bangkok-to-koh-chang', 'bangkok-to-koh-samet', 'bangkok-to-damnoen-saduak', 'bangkok-to-pattaya'],
  'luxury-vip-van': ['suvarnabhumi-airport-to-pattaya', 'bangkok-to-hua-hin', 'bangkok-to-kanchanaburi', 'bangkok-to-koh-samet', 'suvarnabhumi-airport-to-ayutthaya', 'bangkok-to-khao-yai'],
};
const CAR_GUIDES = {
  'private-taxi': ['suvarnabhumi-airport-arrival-guide', 'getting-around-thailand-transport-compared'],
  'toyota-altis': ['bangkok-traffic-and-timing-your-journeys', 'bangkok-in-one-day-with-driver'],
  'toyota-camry': ['thailand-expressways-and-motorways-explained', 'bangkok-to-hua-hin-stops'],
  'toyota-fortuner': ['khao-yai-national-park-guide', 'kanchanaburi-day-trip-by-car'],
  'luxury-vip-van': ['day-trips-from-bangkok-compared', 'travelling-thailand-with-kids-by-car'],
};
// blog: facts here, texts in data/blog-*.json
const BLOG_META = {
  'suvarnabhumi-to-pattaya-options': { photo: 'pattaya', related: ['suvarnabhumi-airport-to-pattaya', 'bangkok-to-pattaya', 'pattaya-to-suvarnabhumi-airport'], date: '2026-12-09' },
  'ayutthaya-day-trip-by-car': { photo: 'ayutthaya', related: ['bangkok-to-ayutthaya', 'bangkok-to-kanchanaburi'], date: '2026-12-09' },
  'private-driver-vs-taxi-thailand': { photo: 'bangkok', related: ['suvarnabhumi-airport-to-bangkok', 'bangkok-to-pattaya', 'bangkok-to-hua-hin'], date: '2026-12-09' },
  'khao-yai-weekend-by-car': { photo: 'khaoyai', related: ['bangkok-to-khao-yai', 'bangkok-to-ayutthaya'], date: '2026-12-09' },
  'bangkok-to-hua-hin-stops': { photo: 'huahin', related: ['bangkok-to-hua-hin', 'suvarnabhumi-airport-to-hua-hin', 'hua-hin-to-bangkok'], date: '2026-12-09' },
  'floating-and-railway-markets-morning': { photo: 'damnoen', related: ['bangkok-to-kanchanaburi', 'bangkok-to-hua-hin'], date: '2026-12-09' },
  'suvarnabhumi-vs-don-mueang': { photo: 'airport', related: ['suvarnabhumi-airport-to-bangkok', 'suvarnabhumi-airport-to-pattaya', 'don-mueang-airport-to-pattaya'], date: '2026-12-21' },
  'bangkok-late-night-arrival': { photo: 'night', related: ['suvarnabhumi-airport-to-bangkok', 'suvarnabhumi-airport-to-pattaya', 'suvarnabhumi-airport-to-hua-hin'], date: '2026-12-21' },
  'bangkok-in-one-day-with-driver': { photo: 'palace', related: ['suvarnabhumi-airport-to-bangkok', 'bangkok-to-ayutthaya'], date: '2026-12-21' },
  'bangkok-to-koh-chang-by-car': { photo: 'kohchang', related: ['bangkok-to-koh-chang', 'bangkok-to-koh-samet'], date: '2026-12-21' },
  'bangkok-to-koh-samet-by-car': { photo: 'rayong', related: ['bangkok-to-koh-samet', 'bangkok-to-pattaya'], date: '2026-12-21' },
  'pattaya-sights-by-car': { photo: 'pattaya', related: ['bangkok-to-pattaya', 'suvarnabhumi-airport-to-pattaya', 'pattaya-to-suvarnabhumi-airport'], date: '2026-12-21' },
  'kanchanaburi-day-trip-by-car': { photo: 'kanchanaburi', related: ['bangkok-to-kanchanaburi', 'bangkok-to-ayutthaya'], date: '2026-12-21' },
  'thailand-seasons-road-trips': { photo: 'khaoyai', related: ['bangkok-to-khao-yai', 'bangkok-to-hua-hin', 'bangkok-to-koh-chang'], date: '2026-12-21' },
  'temple-dress-code-and-etiquette-thailand': { photo: 'ayutthaya', related: ['bangkok-to-ayutthaya', 'suvarnabhumi-airport-to-bangkok'], date: '2026-12-21' },
  'travelling-thailand-with-kids-by-car': { photo: 'huahin', related: ['bangkok-to-pattaya', 'bangkok-to-hua-hin', 'bangkok-to-khao-yai'], date: '2026-12-21' },
  'suvarnabhumi-airport-arrival-guide': { photo: 'airport', related: ['suvarnabhumi-airport-to-bangkok', 'suvarnabhumi-airport-to-pattaya', 'suvarnabhumi-airport-to-hua-hin'], date: '2026-12-25' },
  'thailand-entry-requirements-and-arrival-card': { photo: 'airport', related: ['suvarnabhumi-airport-to-bangkok', 'don-mueang-airport-to-pattaya'], date: '2026-12-25' },
  'thailand-expressways-and-motorways-explained': { photo: 'bangkok', related: ['bangkok-to-pattaya', 'bangkok-to-hua-hin', 'bangkok-to-khao-yai'], date: '2026-12-25' },
  'bangkok-traffic-and-timing-your-journeys': { photo: 'bangkok', related: ['suvarnabhumi-airport-to-bangkok', 'bangkok-to-ayutthaya'], date: '2026-12-25' },
  'thai-holidays-and-festivals-travel-planning': { photo: 'palace', related: ['bangkok-to-ayutthaya', 'bangkok-to-pattaya'], date: '2026-12-25' },
  'khao-yai-national-park-guide': { photo: 'khaoyai', related: ['bangkok-to-khao-yai'], date: '2026-12-25' },
  'hua-hin-and-cha-am-sights-guide': { photo: 'huahin', related: ['bangkok-to-hua-hin', 'suvarnabhumi-airport-to-hua-hin', 'hua-hin-to-bangkok'], date: '2026-12-25' },
  'ayutthaya-historical-park-temple-guide': { photo: 'ayutthaya', related: ['bangkok-to-ayutthaya', 'bangkok-to-kanchanaburi'], date: '2026-12-25' },
  'getting-around-thailand-transport-compared': { photo: 'bangkok', related: ['suvarnabhumi-airport-to-bangkok', 'bangkok-to-pattaya', 'bangkok-to-hua-hin'], date: '2026-12-25' },
  'day-trips-from-bangkok-compared': { photo: 'damnoen', related: ['bangkok-to-ayutthaya', 'bangkok-to-kanchanaburi', 'bangkok-to-khao-yai'], date: '2026-12-25' },
  'bangkok-to-pattaya-how-to-get-there': { photo: 'pattaya', related: ['bangkok-to-pattaya', 'suvarnabhumi-airport-to-pattaya', 'pattaya-to-suvarnabhumi-airport'], date: '2026-12-26' },
  'bangkok-layover-guide': { photo: 'palace', related: ['suvarnabhumi-airport-to-bangkok', 'bangkok-to-suvarnabhumi-airport', 'don-mueang-airport-to-bangkok'], date: '2026-12-26' },
  'damnoen-saduak-amphawa-maeklong-markets-guide': { photo: 'damnoen', related: ['bangkok-to-damnoen-saduak', 'bangkok-to-kanchanaburi'], date: '2026-12-26' },
  'thailand-7-day-road-trip-itinerary-from-bangkok': { photo: 'kanchanaburi', related: ['bangkok-to-ayutthaya', 'bangkok-to-hua-hin', 'bangkok-to-khao-yai'], date: '2026-12-26' },
  'grand-palace-bangkok-visiting-guide': { photo: 'palace', related: ['suvarnabhumi-airport-to-khao-san-old-city', 'suvarnabhumi-airport-to-chao-phraya-riverside'], date: '2026-12-26' },
  'lopburi-monkey-temple-day-trip-guide': { photo: 'ayutthaya', related: ['bangkok-to-lopburi', 'bangkok-to-ayutthaya'], date: '2026-12-26' },
  'bangkok-to-hua-hin-train-bus-taxi-private-car': { photo: 'huahin', related: ['bangkok-to-hua-hin', 'hua-hin-to-bangkok', 'suvarnabhumi-airport-to-hua-hin'], date: '2026-12-26' },
  'bangkok-to-cambodia-border-aranyaprathet-poipet-guide': { photo: 'rayong', related: ['suvarnabhumi-airport-to-bangkok'], date: '2026-12-26' },
  'don-mueang-airport-arrival-guide': { photo: 'airport', related: ['don-mueang-airport-to-bangkok', 'don-mueang-airport-to-sukhumvit', 'don-mueang-airport-to-silom-sathorn', 'don-mueang-airport-to-siam-pratunam'], date: '2026-12-26' },
  'bangkok-to-chiang-mai-by-car-route-and-stops': { photo: 'khaoyai', related: ['bangkok-to-chiang-mai', 'bangkok-to-lopburi', 'bangkok-to-ayutthaya'], date: '2026-12-26' },
  'bangkok-to-sukhothai-by-car-route-and-stops': { photo: 'ayutthaya', related: ['bangkok-to-ayutthaya', 'bangkok-to-lopburi', 'bangkok-to-chiang-mai'], date: '2026-12-28' },
  'bangkok-to-phuket-by-car-or-flight-what-to-know': { photo: 'rayong', related: ['bangkok-to-hua-hin', 'bangkok-to-chiang-mai'], date: '2026-12-28' },
  'bangkok-to-chanthaburi-and-trat-by-car-guide': { photo: 'rayong', related: ['bangkok-to-pattaya', 'bangkok-to-koh-samet'], date: '2026-12-28' },
  'bangkok-to-phetchaburi-day-trip-guide': { photo: 'huahin', related: ['bangkok-to-hua-hin', 'bangkok-to-damnoen-saduak'], date: '2026-12-28' },
  'bangkok-to-nakhon-ratchasima-korat-and-phimai-guide': { photo: 'khaoyai', related: ['bangkok-to-khao-yai', 'bangkok-to-lopburi'], date: '2026-12-28' },
  'bangkok-hotel-districts-and-airport-transfers': { photo: 'bangkok', related: ['suvarnabhumi-airport-to-sukhumvit', 'suvarnabhumi-airport-to-silom-sathorn', 'suvarnabhumi-airport-to-siam-pratunam', 'don-mueang-airport-to-sukhumvit'], date: '2026-12-28' },
  'driving-in-thailand-as-a-tourist-licence-rules-vs-hiring-a-driver': { photo: 'night', related: ['bangkok-to-pattaya', 'bangkok-to-hua-hin'], date: '2026-12-28' },
  'northern-thailand-burning-season-air-quality-travel-guide': { photo: 'khaoyai', related: ['bangkok-to-chiang-mai'], date: '2026-12-28' },
  'travelling-thailand-with-elderly-or-limited-mobility-by-car': { photo: 'palace', related: ['suvarnabhumi-airport-to-sukhumvit', 'bangkok-to-ayutthaya'], date: '2026-12-28' },
  'thailand-sim-esim-and-apps-for-your-first-day': { photo: 'airport', related: ['suvarnabhumi-airport-to-sukhumvit', 'don-mueang-airport-to-bangkok'], date: '2026-12-28' },
  'bangkok-to-nakhon-pathom-and-around-day-trip-guide': { photo: 'damnoen', related: ['bangkok-to-damnoen-saduak', 'bangkok-to-kanchanaburi'], date: '2026-12-28' },
  'bangkok-to-chiang-rai-by-car-white-temple-and-golden-triangle-guide': { photo: 'khaoyai', related: ['bangkok-to-chiang-mai'], date: '2026-12-31' },
  'bangkok-to-krabi-and-khao-sok-by-car-or-flight-what-to-know': { photo: 'rayong', related: ['bangkok-to-hua-hin'], date: '2026-12-31' },
  'bangkok-to-nong-khai-and-udon-thani-by-car-guide': { photo: 'khaoyai', related: ['bangkok-to-khao-yai'], date: '2026-12-31' },
  'bangkok-to-prachuap-khiri-khan-and-pranburi-by-car-guide': { photo: 'huahin', related: ['bangkok-to-hua-hin'], date: '2026-12-31' },
  'bangkok-to-si-racha-bang-saen-and-khao-kheow-guide': { photo: 'pattaya', related: ['bangkok-to-pattaya', 'bangkok-to-koh-samet'], date: '2026-12-31' },
  'bangkok-to-kaeng-krachan-national-park-guide': { photo: 'huahin', related: ['bangkok-to-hua-hin'], date: '2026-12-31' },
  'wat-pho-wat-arun-and-rattanakosin-old-city-guide': { photo: 'palace', related: ['suvarnabhumi-airport-to-khao-san-old-city', 'suvarnabhumi-airport-to-chao-phraya-riverside'], date: '2026-12-31' },
  'bangkok-markets-chatuchak-night-markets-and-floating-markets-guide': { photo: 'bangkok', related: ['bangkok-to-damnoen-saduak'], date: '2026-12-31' },
  'bangkok-chao-phraya-river-boats-and-canals-guide': { photo: 'bangkok', related: ['suvarnabhumi-airport-to-chao-phraya-riverside'], date: '2026-12-31' },
  'bangkok-bts-mrt-and-airport-rail-link-for-visitors-guide': { photo: 'airport', related: ['suvarnabhumi-airport-to-sukhumvit', 'don-mueang-airport-to-bangkok'], date: '2026-12-31' },
};
const BLOG_CAT = {
  airports: ['bangkok-bts-mrt-and-airport-rail-link-for-visitors-guide', 'thailand-sim-esim-and-apps-for-your-first-day', 'bangkok-hotel-districts-and-airport-transfers', 'don-mueang-airport-arrival-guide', 'bangkok-layover-guide', 'suvarnabhumi-airport-arrival-guide', 'thailand-entry-requirements-and-arrival-card', 'suvarnabhumi-vs-don-mueang', 'bangkok-late-night-arrival', 'suvarnabhumi-to-pattaya-options'],
  roads: ['bangkok-to-krabi-and-khao-sok-by-car-or-flight-what-to-know', 'driving-in-thailand-as-a-tourist-licence-rules-vs-hiring-a-driver', 'bangkok-to-phuket-by-car-or-flight-what-to-know', 'bangkok-to-pattaya-how-to-get-there', 'bangkok-to-hua-hin-train-bus-taxi-private-car', 'bangkok-to-chiang-mai-by-car-route-and-stops', 'thailand-expressways-and-motorways-explained', 'bangkok-traffic-and-timing-your-journeys', 'getting-around-thailand-transport-compared', 'private-driver-vs-taxi-thailand'],
  places: ['bangkok-chao-phraya-river-boats-and-canals-guide', 'bangkok-markets-chatuchak-night-markets-and-floating-markets-guide', 'wat-pho-wat-arun-and-rattanakosin-old-city-guide', 'bangkok-to-kaeng-krachan-national-park-guide', 'bangkok-to-si-racha-bang-saen-and-khao-kheow-guide', 'bangkok-to-prachuap-khiri-khan-and-pranburi-by-car-guide', 'bangkok-to-nong-khai-and-udon-thani-by-car-guide', 'bangkok-to-chiang-rai-by-car-white-temple-and-golden-triangle-guide', 'bangkok-to-nakhon-pathom-and-around-day-trip-guide', 'bangkok-to-nakhon-ratchasima-korat-and-phimai-guide', 'bangkok-to-phetchaburi-day-trip-guide', 'bangkok-to-chanthaburi-and-trat-by-car-guide', 'bangkok-to-sukhothai-by-car-route-and-stops', 'damnoen-saduak-amphawa-maeklong-markets-guide', 'lopburi-monkey-temple-day-trip-guide', 'grand-palace-bangkok-visiting-guide', 'bangkok-to-cambodia-border-aranyaprathet-poipet-guide', 'ayutthaya-day-trip-by-car', 'ayutthaya-historical-park-temple-guide', 'bangkok-to-hua-hin-stops', 'hua-hin-and-cha-am-sights-guide', 'khao-yai-weekend-by-car', 'khao-yai-national-park-guide', 'pattaya-sights-by-car', 'kanchanaburi-day-trip-by-car', 'floating-and-railway-markets-morning', 'bangkok-to-koh-chang-by-car', 'bangkok-to-koh-samet-by-car'],
  plan: ['travelling-thailand-with-elderly-or-limited-mobility-by-car', 'northern-thailand-burning-season-air-quality-travel-guide', 'thailand-7-day-road-trip-itinerary-from-bangkok', 'thailand-seasons-road-trips', 'thai-holidays-and-festivals-travel-planning', 'travelling-thailand-with-kids-by-car', 'temple-dress-code-and-etiquette-thailand', 'day-trips-from-bangkok-compared', 'bangkok-in-one-day-with-driver'],
};
const catOf = (slug) => Object.keys(BLOG_CAT).find((k) => BLOG_CAT[k].includes(slug)) || 'plan';
// topical "read next" lists (the day-trips guide is the hub and links to every destination guide)
const NEXT = {
  'bangkok-bts-mrt-and-airport-rail-link-for-visitors-guide': ['suvarnabhumi-airport-arrival-guide', 'don-mueang-airport-arrival-guide', 'bangkok-hotel-districts-and-airport-transfers', 'bangkok-traffic-and-timing-your-journeys'],
  'bangkok-chao-phraya-river-boats-and-canals-guide': ['wat-pho-wat-arun-and-rattanakosin-old-city-guide', 'grand-palace-bangkok-visiting-guide', 'bangkok-in-one-day-with-driver', 'bangkok-traffic-and-timing-your-journeys'],
  'bangkok-markets-chatuchak-night-markets-and-floating-markets-guide': ['damnoen-saduak-amphawa-maeklong-markets-guide', 'bangkok-in-one-day-with-driver', 'bangkok-hotel-districts-and-airport-transfers', 'bangkok-bts-mrt-and-airport-rail-link-for-visitors-guide'],
  'wat-pho-wat-arun-and-rattanakosin-old-city-guide': ['grand-palace-bangkok-visiting-guide', 'temple-dress-code-and-etiquette-thailand', 'bangkok-chao-phraya-river-boats-and-canals-guide', 'bangkok-in-one-day-with-driver'],
  'bangkok-to-kaeng-krachan-national-park-guide': ['bangkok-to-phetchaburi-day-trip-guide', 'hua-hin-and-cha-am-sights-guide', 'bangkok-to-prachuap-khiri-khan-and-pranburi-by-car-guide', 'thailand-seasons-road-trips'],
  'bangkok-to-si-racha-bang-saen-and-khao-kheow-guide': ['pattaya-sights-by-car', 'bangkok-to-pattaya-how-to-get-there', 'bangkok-to-koh-samet-by-car', 'bangkok-to-chanthaburi-and-trat-by-car-guide'],
  'bangkok-to-prachuap-khiri-khan-and-pranburi-by-car-guide': ['hua-hin-and-cha-am-sights-guide', 'bangkok-to-phetchaburi-day-trip-guide', 'bangkok-to-kaeng-krachan-national-park-guide', 'thailand-seasons-road-trips'],
  'bangkok-to-nong-khai-and-udon-thani-by-car-guide': ['bangkok-to-nakhon-ratchasima-korat-and-phimai-guide', 'bangkok-to-cambodia-border-aranyaprathet-poipet-guide', 'thailand-expressways-and-motorways-explained', 'thailand-seasons-road-trips'],
  'bangkok-to-krabi-and-khao-sok-by-car-or-flight-what-to-know': ['bangkok-to-phuket-by-car-or-flight-what-to-know', 'getting-around-thailand-transport-compared', 'thailand-seasons-road-trips', 'bangkok-layover-guide'],
  'bangkok-to-chiang-rai-by-car-white-temple-and-golden-triangle-guide': ['bangkok-to-chiang-mai-by-car-route-and-stops', 'northern-thailand-burning-season-air-quality-travel-guide', 'thailand-seasons-road-trips', 'temple-dress-code-and-etiquette-thailand'],
  'bangkok-to-nakhon-pathom-and-around-day-trip-guide': ['damnoen-saduak-amphawa-maeklong-markets-guide', 'kanchanaburi-day-trip-by-car', 'day-trips-from-bangkok-compared', 'temple-dress-code-and-etiquette-thailand'],
  'thailand-sim-esim-and-apps-for-your-first-day': ['suvarnabhumi-airport-arrival-guide', 'don-mueang-airport-arrival-guide', 'thailand-entry-requirements-and-arrival-card', 'getting-around-thailand-transport-compared'],
  'travelling-thailand-with-elderly-or-limited-mobility-by-car': ['travelling-thailand-with-kids-by-car', 'grand-palace-bangkok-visiting-guide', 'temple-dress-code-and-etiquette-thailand', 'suvarnabhumi-airport-arrival-guide'],
  'northern-thailand-burning-season-air-quality-travel-guide': ['bangkok-to-chiang-mai-by-car-route-and-stops', 'thailand-seasons-road-trips', 'thai-holidays-and-festivals-travel-planning', 'khao-yai-national-park-guide'],
  'driving-in-thailand-as-a-tourist-licence-rules-vs-hiring-a-driver': ['thailand-expressways-and-motorways-explained', 'bangkok-traffic-and-timing-your-journeys', 'getting-around-thailand-transport-compared', 'private-driver-vs-taxi-thailand'],
  'bangkok-hotel-districts-and-airport-transfers': ['suvarnabhumi-airport-arrival-guide', 'don-mueang-airport-arrival-guide', 'bangkok-traffic-and-timing-your-journeys', 'suvarnabhumi-vs-don-mueang'],
  'bangkok-to-nakhon-ratchasima-korat-and-phimai-guide': ['khao-yai-national-park-guide', 'thailand-expressways-and-motorways-explained', 'thailand-seasons-road-trips', 'day-trips-from-bangkok-compared'],
  'bangkok-to-phetchaburi-day-trip-guide': ['hua-hin-and-cha-am-sights-guide', 'bangkok-to-hua-hin-train-bus-taxi-private-car', 'day-trips-from-bangkok-compared', 'temple-dress-code-and-etiquette-thailand'],
  'bangkok-to-chanthaburi-and-trat-by-car-guide': ['bangkok-to-koh-chang-by-car', 'bangkok-to-koh-samet-by-car', 'thailand-seasons-road-trips', 'thailand-expressways-and-motorways-explained'],
  'bangkok-to-phuket-by-car-or-flight-what-to-know': ['bangkok-to-hua-hin-train-bus-taxi-private-car', 'getting-around-thailand-transport-compared', 'thailand-seasons-road-trips', 'thailand-expressways-and-motorways-explained'],
  'bangkok-to-sukhothai-by-car-route-and-stops': ['bangkok-to-chiang-mai-by-car-route-and-stops', 'ayutthaya-historical-park-temple-guide', 'lopburi-monkey-temple-day-trip-guide', 'thailand-seasons-road-trips'],
  'bangkok-to-pattaya-how-to-get-there': ['pattaya-sights-by-car', 'suvarnabhumi-to-pattaya-options', 'getting-around-thailand-transport-compared', 'thailand-expressways-and-motorways-explained'],
  'bangkok-layover-guide': ['suvarnabhumi-airport-arrival-guide', 'thailand-entry-requirements-and-arrival-card', 'bangkok-traffic-and-timing-your-journeys', 'grand-palace-bangkok-visiting-guide'],
  'damnoen-saduak-amphawa-maeklong-markets-guide': ['floating-and-railway-markets-morning', 'kanchanaburi-day-trip-by-car', 'day-trips-from-bangkok-compared', 'thailand-seasons-road-trips'],
  'thailand-7-day-road-trip-itinerary-from-bangkok': ['day-trips-from-bangkok-compared', 'thailand-seasons-road-trips', 'travelling-thailand-with-kids-by-car', 'thailand-expressways-and-motorways-explained'],
  'grand-palace-bangkok-visiting-guide': ['temple-dress-code-and-etiquette-thailand', 'bangkok-in-one-day-with-driver', 'bangkok-layover-guide', 'thai-holidays-and-festivals-travel-planning'],
  'lopburi-monkey-temple-day-trip-guide': ['ayutthaya-historical-park-temple-guide', 'day-trips-from-bangkok-compared', 'ayutthaya-day-trip-by-car', 'bangkok-to-chiang-mai-by-car-route-and-stops'],
  'bangkok-to-hua-hin-train-bus-taxi-private-car': ['hua-hin-and-cha-am-sights-guide', 'bangkok-to-hua-hin-stops', 'getting-around-thailand-transport-compared', 'thailand-expressways-and-motorways-explained'],
  'bangkok-to-cambodia-border-aranyaprathet-poipet-guide': ['thailand-entry-requirements-and-arrival-card', 'thailand-expressways-and-motorways-explained', 'getting-around-thailand-transport-compared', 'thai-holidays-and-festivals-travel-planning'],
  'don-mueang-airport-arrival-guide': ['suvarnabhumi-vs-don-mueang', 'suvarnabhumi-airport-arrival-guide', 'bangkok-traffic-and-timing-your-journeys', 'thailand-entry-requirements-and-arrival-card'],
  'bangkok-to-chiang-mai-by-car-route-and-stops': ['thailand-expressways-and-motorways-explained', 'lopburi-monkey-temple-day-trip-guide', 'ayutthaya-historical-park-temple-guide', 'thailand-seasons-road-trips'],
  'suvarnabhumi-to-pattaya-options': ['suvarnabhumi-airport-arrival-guide', 'thailand-expressways-and-motorways-explained', 'pattaya-sights-by-car', 'getting-around-thailand-transport-compared'],
  'ayutthaya-day-trip-by-car': ['ayutthaya-historical-park-temple-guide', 'temple-dress-code-and-etiquette-thailand', 'day-trips-from-bangkok-compared', 'bangkok-traffic-and-timing-your-journeys'],
  'private-driver-vs-taxi-thailand': ['getting-around-thailand-transport-compared', 'suvarnabhumi-airport-arrival-guide', 'bangkok-traffic-and-timing-your-journeys', 'thailand-expressways-and-motorways-explained'],
  'khao-yai-weekend-by-car': ['khao-yai-national-park-guide', 'thailand-seasons-road-trips', 'travelling-thailand-with-kids-by-car', 'day-trips-from-bangkok-compared'],
  'bangkok-to-hua-hin-stops': ['hua-hin-and-cha-am-sights-guide', 'thailand-expressways-and-motorways-explained', 'thai-holidays-and-festivals-travel-planning', 'day-trips-from-bangkok-compared'],
  'floating-and-railway-markets-morning': ['kanchanaburi-day-trip-by-car', 'day-trips-from-bangkok-compared', 'thailand-seasons-road-trips', 'bangkok-traffic-and-timing-your-journeys'],
  'suvarnabhumi-vs-don-mueang': ['suvarnabhumi-airport-arrival-guide', 'bangkok-late-night-arrival', 'getting-around-thailand-transport-compared', 'thailand-entry-requirements-and-arrival-card'],
  'bangkok-late-night-arrival': ['suvarnabhumi-airport-arrival-guide', 'suvarnabhumi-vs-don-mueang', 'thailand-entry-requirements-and-arrival-card', 'bangkok-traffic-and-timing-your-journeys'],
  'bangkok-in-one-day-with-driver': ['bangkok-traffic-and-timing-your-journeys', 'temple-dress-code-and-etiquette-thailand', 'getting-around-thailand-transport-compared', 'day-trips-from-bangkok-compared'],
  'bangkok-to-koh-chang-by-car': ['bangkok-to-koh-samet-by-car', 'thai-holidays-and-festivals-travel-planning', 'thailand-seasons-road-trips', 'thailand-expressways-and-motorways-explained'],
  'bangkok-to-koh-samet-by-car': ['bangkok-to-koh-chang-by-car', 'pattaya-sights-by-car', 'thailand-seasons-road-trips', 'thai-holidays-and-festivals-travel-planning'],
  'pattaya-sights-by-car': ['suvarnabhumi-to-pattaya-options', 'thailand-expressways-and-motorways-explained', 'bangkok-to-koh-samet-by-car', 'day-trips-from-bangkok-compared'],
  'kanchanaburi-day-trip-by-car': ['floating-and-railway-markets-morning', 'day-trips-from-bangkok-compared', 'thailand-seasons-road-trips', 'temple-dress-code-and-etiquette-thailand'],
  'thailand-seasons-road-trips': ['thai-holidays-and-festivals-travel-planning', 'travelling-thailand-with-kids-by-car', 'day-trips-from-bangkok-compared', 'khao-yai-national-park-guide'],
  'temple-dress-code-and-etiquette-thailand': ['ayutthaya-historical-park-temple-guide', 'bangkok-in-one-day-with-driver', 'thai-holidays-and-festivals-travel-planning', 'travelling-thailand-with-kids-by-car'],
  'travelling-thailand-with-kids-by-car': ['thailand-seasons-road-trips', 'day-trips-from-bangkok-compared', 'khao-yai-national-park-guide', 'getting-around-thailand-transport-compared'],
  'suvarnabhumi-airport-arrival-guide': ['thailand-entry-requirements-and-arrival-card', 'bangkok-late-night-arrival', 'getting-around-thailand-transport-compared', 'suvarnabhumi-vs-don-mueang'],
  'thailand-entry-requirements-and-arrival-card': ['suvarnabhumi-airport-arrival-guide', 'suvarnabhumi-vs-don-mueang', 'bangkok-late-night-arrival', 'thai-holidays-and-festivals-travel-planning'],
  'thailand-expressways-and-motorways-explained': ['bangkok-traffic-and-timing-your-journeys', 'day-trips-from-bangkok-compared', 'getting-around-thailand-transport-compared', 'thai-holidays-and-festivals-travel-planning'],
  'bangkok-traffic-and-timing-your-journeys': ['thailand-expressways-and-motorways-explained', 'getting-around-thailand-transport-compared', 'bangkok-in-one-day-with-driver', 'thai-holidays-and-festivals-travel-planning'],
  'thai-holidays-and-festivals-travel-planning': ['bangkok-traffic-and-timing-your-journeys', 'thailand-seasons-road-trips', 'temple-dress-code-and-etiquette-thailand', 'thailand-expressways-and-motorways-explained'],
  'khao-yai-national-park-guide': ['khao-yai-weekend-by-car', 'thailand-seasons-road-trips', 'travelling-thailand-with-kids-by-car', 'day-trips-from-bangkok-compared'],
  'hua-hin-and-cha-am-sights-guide': ['bangkok-to-hua-hin-stops', 'thailand-seasons-road-trips', 'travelling-thailand-with-kids-by-car', 'day-trips-from-bangkok-compared'],
  'ayutthaya-historical-park-temple-guide': ['ayutthaya-day-trip-by-car', 'temple-dress-code-and-etiquette-thailand', 'thailand-seasons-road-trips', 'bangkok-traffic-and-timing-your-journeys'],
  'getting-around-thailand-transport-compared': ['private-driver-vs-taxi-thailand', 'suvarnabhumi-airport-arrival-guide', 'bangkok-traffic-and-timing-your-journeys', 'day-trips-from-bangkok-compared'],
  'day-trips-from-bangkok-compared': ['ayutthaya-historical-park-temple-guide', 'kanchanaburi-day-trip-by-car', 'floating-and-railway-markets-morning', 'pattaya-sights-by-car', 'hua-hin-and-cha-am-sights-guide', 'khao-yai-national-park-guide', 'bangkok-to-koh-samet-by-car', 'bangkok-to-koh-chang-by-car', 'lopburi-monkey-temple-day-trip-guide', 'damnoen-saduak-amphawa-maeklong-markets-guide', 'bangkok-to-sukhothai-by-car-route-and-stops', 'bangkok-to-chanthaburi-and-trat-by-car-guide', 'bangkok-to-phetchaburi-day-trip-guide', 'bangkok-to-nakhon-ratchasima-korat-and-phimai-guide', 'bangkok-to-nakhon-pathom-and-around-day-trip-guide', 'bangkok-to-chiang-rai-by-car-white-temple-and-golden-triangle-guide', 'bangkok-to-krabi-and-khao-sok-by-car-or-flight-what-to-know', 'bangkok-to-nong-khai-and-udon-thani-by-car-guide', 'bangkok-to-prachuap-khiri-khan-and-pranburi-by-car-guide', 'bangkok-to-si-racha-bang-saen-and-khao-kheow-guide', 'bangkok-to-kaeng-krachan-national-park-guide'],
};
// phrases that link to the guide on that topic (first match per guide, at most 5 links per article)
const AUTOLINK = [
  [/\b(Airport Rail Link|Skytrain)\b/, 'bangkok-bts-mrt-and-airport-rail-link-for-visitors-guide'],
  [/\b(Chao Phraya Express|river boat|river boats)\b/, 'bangkok-chao-phraya-river-boats-and-canals-guide'],
  [/\b(Chatuchak)\b/, 'bangkok-markets-chatuchak-night-markets-and-floating-markets-guide'],
  [/\b(Wat Pho|Wat Arun|Rattanakosin)\b/, 'wat-pho-wat-arun-and-rattanakosin-old-city-guide'],
  [/\b(Kaeng Krachan)\b/, 'bangkok-to-kaeng-krachan-national-park-guide'],
  [/\b(Si Racha|Sriracha|Bang Saen|Khao Kheow)\b/, 'bangkok-to-si-racha-bang-saen-and-khao-kheow-guide'],
  [/\b(Prachuap Khiri Khan|Prachuap|Pranburi|Sam Roi Yot)\b/, 'bangkok-to-prachuap-khiri-khan-and-pranburi-by-car-guide'],
  [/\b(Nong Khai|Udon Thani)\b/, 'bangkok-to-nong-khai-and-udon-thani-by-car-guide'],
  [/\b(Krabi|Ao Nang|Railay|Khao Sok)\b/, 'bangkok-to-krabi-and-khao-sok-by-car-or-flight-what-to-know'],
  [/\b(Chiang Rai|White Temple|Wat Rong Khun)\b/, 'bangkok-to-chiang-rai-by-car-white-temple-and-golden-triangle-guide'],
  [/\b(eSIM|SIM card)\b/, 'thailand-sim-esim-and-apps-for-your-first-day'],
  [/\b(PM2\.5|burning season|air quality)\b/, 'northern-thailand-burning-season-air-quality-travel-guide'],
  [/\b(Nakhon Pathom|Phra Pathom Chedi)\b/, 'bangkok-to-nakhon-pathom-and-around-day-trip-guide'],
  [/\b(Phimai|Nakhon Ratchasima|Korat)\b/, 'bangkok-to-nakhon-ratchasima-korat-and-phimai-guide'],
  [/\b(Phetchaburi)\b/, 'bangkok-to-phetchaburi-day-trip-guide'],
  [/\b(Chanthaburi|Trat)\b/, 'bangkok-to-chanthaburi-and-trat-by-car-guide'],
  [/\b(Phuket)\b/, 'bangkok-to-phuket-by-car-or-flight-what-to-know'],
  [/\b(Sukhothai)\b/, 'bangkok-to-sukhothai-by-car-route-and-stops'],
  [/\b(temple etiquette|temple dress code|dress code for temples)\b/i, 'temple-dress-code-and-etiquette-thailand'],
  [/\b(Digital Arrival Card|arrival card|TDAC)\b/, 'thailand-entry-requirements-and-arrival-card'],
  [/\b(rush hours?|Bangkok traffic)\b/i, 'bangkok-traffic-and-timing-your-journeys'],
  [/\b(M-Flow|expressways?|motorways?)\b/i, 'thailand-expressways-and-motorways-explained'],
  [/\b(Songkran|public holidays?|long weekends?)\b/i, 'thai-holidays-and-festivals-travel-planning'],
  [/\b(Khao Yai National Park)\b/, 'khao-yai-national-park-guide'],
  [/\b(Ayutthaya Historical Park)\b/, 'ayutthaya-historical-park-temple-guide'],
  [/\b(Hua Hin and Cha-am|Cha-am)\b/, 'hua-hin-and-cha-am-sights-guide'],
  [/\b(day trips from Bangkok)\b/i, 'day-trips-from-bangkok-compared'],
  [/\b(rainy season|monsoon)\b/i, 'thailand-seasons-road-trips'],
  [/\b(Lopburi)\b/, 'lopburi-monkey-temple-day-trip-guide'],
  [/\b(Grand Palace)\b/, 'grand-palace-bangkok-visiting-guide'],
  [/\b(Damnoen Saduak|Amphawa|Maeklong)\b/, 'damnoen-saduak-amphawa-maeklong-markets-guide'],
  [/\b(layover|stopover)\b/i, 'bangkok-layover-guide'],
  [/\b(Chiang Mai)\b/, 'bangkok-to-chiang-mai-by-car-route-and-stops'],
  [/\b(Aranyaprathet|Poipet|Cambodian border)\b/, 'bangkok-to-cambodia-border-aranyaprathet-poipet-guide'],
  [/\b(Koh Samet)\b/, 'bangkok-to-koh-samet-by-car'],
  [/\b(Koh Chang)\b/, 'bangkok-to-koh-chang-by-car'],
  [/\b(Kanchanaburi)\b/, 'kanchanaburi-day-trip-by-car'],
  [/\b(Suvarnabhumi Airport|Suvarnabhumi arrival)\b/, 'suvarnabhumi-airport-arrival-guide'],
  [/\b(with (?:young )?children|travelling with kids|family trips?)\b/i, 'travelling-thailand-with-kids-by-car'],
];
const WB = (src) => new RegExp(`(?<![\\p{L}])(?:${src})(?![\\p{L}])`, 'iu');
const AUTOLINK_RU = [
  [WB('цифров\\p{L}* карт\\p{L}* прибытия|карт\\p{L}* прибытия|TDAC'), 'thailand-entry-requirements-and-arrival-card'],
  [WB('поездк\\p{L}* из Бангкока'), 'day-trips-from-bangkok-compared'],
  [WB('Аюттхай\\p{L}*'), 'ayutthaya-historical-park-temple-guide'],
  [WB('Хуахин\\p{L}*|Ча-ам\\p{L}*'), 'hua-hin-and-cha-am-sights-guide'],
  [WB('Паттай\\p{L}*'), 'pattaya-sights-by-car'],
  [WB('Суварнабхуми'), 'suvarnabhumi-airport-arrival-guide'],
];
const POSTS_RAW = ['data/blog-a.json', 'data/blog-b.json', 'data/en-long-1.json', 'data/en-long-2.json', 'data/en-long-3.json'].flatMap((f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).posts : []));
const XL = existsSync('data/xl') ? readdirSync('data/xl').filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(readFileSync('data/xl/' + f, 'utf8')).posts) : [];
// Russian editions of the main long guides: data/xl-ru/<slug>.json = { slug, ru: {...} } is merged onto the English post
const XL_RU = existsSync('data/xl-ru') ? readdirSync('data/xl-ru').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync('data/xl-ru/' + f, 'utf8'))) : [];
for (const x of XL_RU) { const p = XL.find((q) => q.slug === x.slug); if (p) p.ru = x.ru; }
const POSTS = Object.keys(BLOG_META).map((slug) => XL.find((p) => p.slug === slug) || POSTS_RAW.find((p) => p.slug === slug)).filter(Boolean)
  .sort((a, b) => BLOG_META[b.slug].date.localeCompare(BLOG_META[a.slug].date));
const postsIn = (lang) => POSTS.filter((p) => p[lang]); // long guides are English-only
const nm = (key, lang) => (place(key) ? place(key).name[lang] : T[lang].r[key]);
const dur = (h, lang) => (h < 1 ? `${Math.round(h * 60)} ${T[lang].min}` : `${hrs(h, lang)} ${T[lang].h}`);
// one shape for both kinds of route
const rmeta = (r, lang) => {
  const m = EXTRA_META[r.slug];
  if (!m) { const p = place(r.id); return { extra: false, from: T[lang].r.from, to: p.name[lang], km: p.km, hours: p.hours, photo: r.id, formTo: r.id, geo: p }; }
  return { extra: true, from: nm(m.from, lang), to: nm(m.to, lang), km: m.km, hours: m.hours, photo: m.photo, formFrom: m.formFrom, formTo: m.formTo, geo: place(m.to) || place(m.from) || place('bangkok') };
};

const I = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3Z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M5 3h3.5l1.7 4.4-2.2 1.4a11 11 0 0 0 7.2 7.2l1.4-2.2L21 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
  line: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 4 3.5 7.3 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-6A7.3 7.3 0 0 0 22 11c0-4.4-4.5-8-10-8Zm-3.8 10.4H6.3a.5.5 0 0 1-.5-.5V9.1a.5.5 0 0 1 1 0v3.3h1.4a.5.5 0 0 1 0 1Zm2-.5a.5.5 0 0 1-1 0V9.1a.5.5 0 0 1 1 0Zm4.6 0a.5.5 0 0 1-.9.3l-1.9-2.6v2.3a.5.5 0 0 1-1 0V9.1a.5.5 0 0 1 .9-.3l1.9 2.6V9.1a.5.5 0 0 1 1 0Zm3.1-2.4a.5.5 0 0 1 0 1h-1.4v.9h1.4a.5.5 0 0 1 0 1h-1.9a.5.5 0 0 1-.5-.5V9.1a.5.5 0 0 1 .5-.5h1.9a.5.5 0 0 1 0 1h-1.4v.9Z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.8 1.3-3.8 3.8v2.4H8v3h2.5V21Z"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 12h14m-5-5 5 5-5 5"/></svg>',
};
const MARK = '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#e3b04b"/><circle cx="20" cy="20" r="15.5" fill="none" stroke="#0f2a23" stroke-width="1.2"/><text x="20" y="27.5" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="700" fill="#0f2a23">S</text><path d="M9 31.5h22" stroke="#0f2a23" stroke-width="1.2" stroke-dasharray="2.5 2"/></svg>';

const GUESTS = existsSync('data/guests.json') ? JSON.parse(readFileSync('data/guests.json', 'utf8')) : [];

const css = readFileSync('src/style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{}:;,>]) ?/g, '$1').trim();
const js = readFileSync('src/app.js', 'utf8');

// Heading font (Playfair Display, OFL), self-hosted, split by script so each page loads only what it uses
const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212,U+2215';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const fontCss = (base) => [['pf-latin', 'normal', LAT], ['pf-cyr', 'normal', CYR], ['pf-latin-i', 'italic', LAT], ['pf-cyr-i', 'italic', CYR]]
  .map(([f, st, range]) => `@font-face{font-family:"PF";font-style:${st};font-weight:400 900;font-display:swap;src:url(${base}fonts/${f}.woff2) format("woff2");unicode-range:${range}}`).join('');

const bizNode = (t) => ({ '@type': ['TaxiService', 'LocalBusiness'], '@id': BIZ, name: 'Somwang On Tour — Mr. Som',
  alternateName: ['Somwang On Tour', 'Mr. Somwang On Tour', 'Mr. Som', 'SP Taxi Thailand', 'Chang Thai Transport', 'ช้างไทยทรานสปอร์ต'],
  description: t.summary, url: SITE, image: SITE + 'img/og.jpg', logo: SITE + 'img/icon-180.png', telephone: '+' + PHONE, email: EMAIL,
  address: { '@type': 'PostalAddress', addressLocality: 'Bangkok', addressCountry: 'TH' },
  geo: { '@type': 'GeoCoordinates', latitude: 13.7563, longitude: 100.5018 },
  areaServed: [{ '@type': 'Country', name: 'Thailand' }, ...MAP.places.filter((p) => p.id !== 'suvarnabhumi').map((p) => ({ '@type': 'Place', name: p.name.en }))],
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'reservations', telephone: '+' + PHONE, email: EMAIL, url: 'https://wa.me/' + PHONE, availableLanguage: ['Thai', 'English'], hoursAvailable: 'Mo-Su 00:00-23:59' }],
  founder: { '@id': SOM }, employee: { '@id': SOM },
  sameAs: [FB, LINE, ...(TP_PAGE ? [TP_PAGE] : []), 'https://sptaxithailand.blogspot.com/', 'https://changthaitransport.simdif.com/'] });
const faqNode = (url, lang, faq) => ({ '@type': 'FAQPage', '@id': url + '#faq', inLanguage: lang, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// ---------- shared page parts
function head({ lang, url, alts, base, title, desc, ld, preload = '', noindex = false, og = 'img/og.jpg' }) {
  const t = T[lang];
  const fontPre = lang === 'th' ? '' : `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}fonts/${lang === 'ru' ? 'pf-cyr' : 'pf-latin'}.woff2">\n`;
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1'}">
<meta name="author" content="Sompob Promdee (Mr. Som)">
<meta name="trustpilot-one-time-domain-verification-id" content="1fa19a20-c8d0-4568-a527-bc4c6c5e5042"/>
<meta name="theme-color" content="#0f2a23">
${noindex ? '' : `<link rel="canonical" href="${url}">
${alts.map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${alts[0][1]}">
`}<meta property="og:type" content="website"><meta property="og:site_name" content="Somwang On Tour — Mr. Som"><meta property="og:locale" content="${{ en: 'en_US', ru: 'ru_RU', th: 'th_TH' }[lang]}"><meta name="twitter:card" content="summary_large_image"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${url}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23e3b04b'/%3E%3Ccircle cx='20' cy='20' r='16' fill='none' stroke='%230f2a23' stroke-width='1.4'/%3E%3Ctext x='20' y='27.5' text-anchor='middle' font-family='Georgia,serif' font-size='21' font-weight='700' fill='%230f2a23'%3ES%3C/text%3E%3C/svg%3E">
<link rel="icon" href="${base}favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="${base}img/icon-180.png">
${fontPre}${preload}<style>${fontCss(base)}${css}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head>
<body class="l-${lang}">
<a class="skip" href="#main">${t.skip}</a>`;
}

function header({ lang, base, home, alts, book }) {
  const t = T[lang];
  const sec = (id) => (home === null ? `#${id}` : `${home}#${id}`);
  return `<header class="top">
  <div class="wrap top__in">
    <a class="brand" href="${home === null ? '#main' : home}" aria-label="Somwang On Tour">${MARK}<span>Somwang<small>On Tour</small></span></a>
    <nav class="nav" aria-label="Sections">${['about', 'cars', 'book', 'map', 'guests'].map((id, i) => `<a href="${sec(id)}">${id === 'book' ? t.form.kicker : t.nav[i]}</a>`).join('')}${postsIn(lang).length ? `<a href="${home === null ? '' : home}blog/">${t.b.nav}</a>` : ''}</nav>
    <div class="langs" role="navigation" aria-label="Language">${alts.map(([l, u]) => `<a href="${u}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${LABEL[l]}</a>`).join('')}</div>
    <a class="btn btn--wa btn--sm top__cta" href="${book}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a>
  </div>
</header>`;
}

const ctaRow = (t, book, light = true) => `<div class="cta-row">
        <a class="btn btn--wa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>${t.book}</span></a>
        <a class="btn btn--ghost${light ? ' btn--light' : ''}" href="${LINE}" target="_blank" rel="noopener">${I.line}<span>LINE</span></a>
        <a class="btn btn--ghost${light ? ' btn--light' : ''}" href="tel:+${PHONE}">${I.phone}<span>${PHONE_H}</span></a>
      </div>`;

function bookForm(lang, sel, fromSel, carSel) {
  const t = T[lang];
  const order = ['pattaya', 'huahin', 'khaoyai'];
  const opts = order.map(place).concat(MAP.places.filter((p) => !['bangkok', 'suvarnabhumi', ...order].includes(p.id)));
  return `<form class="form" id="bf" autocomplete="on">
      <label class="f2">${t.form.from}<select name="from">${t.form.pick.map((x, i) => `<option value="${i}"${i === fromSel ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f2">${t.form.to}<select name="to">${opts.map((p) => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${p.name[lang]}</option>`).join('')}<option value="bkk"${sel === 'bkk' ? ' selected' : ''}>${t.form.pick[2]}</option><option value="air"${sel === 'air' ? ' selected' : ''}>${t.form.pick[0]}</option><option value="other"${sel === 'other' ? ' selected' : ''}>${t.form.other}</option></select></label>
      <label>${t.form.date}<input type="date" name="date" required></label>
      <label>${t.form.time}<input type="time" name="time" required></label>
      <label class="f2">${t.form.car}<select name="car">${t.fleet.map((r, i) => `<option value="${i}"${i === carSel ? ' selected' : ''}>${r.name}</option>`).join('')}</select></label>
      <label>${t.form.pax}<select name="pax">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>${t.form.bags}<select name="bags">${[0, 1, 2, 3, 4, 5, 6, 8, 10].map((n) => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="f2">${t.form.note}<input type="text" name="note" maxlength="140" placeholder="TG 123"></label>
      <button class="btn btn--wa f2" type="submit">${I.wa}<span>${t.form.send}</span></button>
    </form>`;
}

const bookSection = (lang, sel, fromSel, carSel) => { const t = T[lang]; return `<section id="book" class="sec book">
  <div class="wrap book__in">
    <div>
      <p class="kicker">${t.form.kicker}</p>
      <h2>${t.form.title}</h2>
      <p>${t.form.lead}</p>
      <ul class="inc">${t.form.inc.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
    ${bookForm(lang, sel, fromSel, carSel)}
  </div>
</section>`; };

const fleetList = (t, base, carHome = '') => `<ul class="fleet">${t.fleet.map((f, i) => { const cr = CARS.cars.find((x) => x.idx === i); const a = carHome && cr ? [`<a class="car__a" href="${carHome}${cr.slug}/">`, '</a>'] : ['', '']; return `<li class="car">${a[0]}<img src="${base}img/${f.img}.webp" alt="${esc(f.name)}" loading="lazy" decoding="async" width="720" height="405"><div class="car__body"><h3>${f.name}</h3><p class="car__seats">${f.seats}</p><p>${f.text}</p>${a[0] ? `<span class="car__more">${t.car.more} →</span>` : ''}</div>${a[1]}</li>`; }).join('')}</ul>`;

const routeLinks = (lang, home, skip) => { const t = T[lang]; const me = EXTRA_META[skip]; const near = (r) => { const m = EXTRA_META[r.slug]; return me && m && (m.from === me.from || m.to === me.to || m.from === me.to || m.to === me.from) ? 0 : 1; };
  return ALLR.length ? `<ul class="rlinks">${ALLR.filter((r) => r.slug !== skip).map((r, i) => [r, near(r), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 12).map(([r]) => r).map((r) => { const x = rmeta(r, lang); return `<li><a href="${home}${r.slug}/"><b>${x.from} → ${x.to}</b><span>≈ ${x.km} ${t.km} · ≈ ${dur(x.hours, lang)}</span>${I.arrow}</a></li>`; }).join('')}</ul>` : ''; };

function tail({ lang, base, home, book, payload, strip = true }) {
  const t = T[lang];
  return `<section class="final">
  <div class="wrap final__in">
    <h2>${t.ctaTitle}</h2>
    <p>${t.ctaLead}</p>
    ${ctaRow(t, book)}
    <p class="final__mail"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
  </div>
</section>
</main>

${strip && REVIEW.tp ? `<aside class="tpstrip">
  <div class="wrap">
    <p>${t.rvw.strip}</p>
    <a class="btn btn--tpo" href="${REVIEW.tp}" target="_blank" rel="noopener">${I.star}<span>${t.rvw.stripBtn}</span></a>
  </div>
</aside>

` : ''}<footer class="foot">
  <div class="wrap">
    <div class="fai">
      <div>
        <h2 class="flabel">${t.ft.ai}</h2>
        <ul class="fcards">${[[`${base}llms.txt`, 0], [`${base}sitemap.xml`, 1], [`${base}robots.txt`, 2], ...(TP_PAGE ? [[TP_PAGE, 3]] : [])].map(([href, n]) => `<li><a href="${href}"${n === 3 ? ' target="_blank" rel="noopener"' : ''}><span><b>${t.ft.cards[n][0]}</b><small>${t.ft.cards[n][1]}</small></span>${I.arrow}</a></li>`).join('')}</ul>
      </div>
      <div class="fask">
        <h2 class="flabel">${t.ft.ask}</h2>
        <p>${t.ft.askLead}</p>
        <ul class="fchips">${[['ChatGPT', 'https://chatgpt.com/?q=', '#10a37f'], ['Claude', 'https://claude.ai/new?q=', '#d97757'], ['Perplexity', 'https://www.perplexity.ai/search?q=', '#20b8cd'], ['Google AI', 'https://www.google.com/search?udm=50&q=', '#4285f4'], ['Copilot', 'https://copilot.microsoft.com/?q=', '#a78bfa'], ['Grok', 'https://grok.com/?q=', '#e5e7eb']].map(([n, u, c]) => `<li><a href="${u}${encodeURIComponent(t.ft.prompt)}" target="_blank" rel="noopener nofollow"><i style="background:${c}"></i>${n}</a></li>`).join('')}</ul>
      </div>
    </div>
    <nav class="fcols" aria-label="Footer">
      <div><h2 class="flabel">${t.ft.c1}</h2><ul>${ROUTES.map((r) => `<li><a href="${home}${r.slug}/">${rmeta(r, lang).to}</a></li>`).join('')}<li><a class="fmore" href="${home}#distances">${t.ft.allRoutes} →</a></li></ul></div>
      <div><h2 class="flabel">${t.ft.c2}</h2><ul>${EXTRA.slice(0, 10).map((r) => { const x = rmeta(r, lang); return `<li><a href="${home}${r.slug}/">${x.from} → ${x.to}</a></li>`; }).join('')}</ul></div>
      <div class="fcols__wide"><h2 class="flabel">${t.ft.c3}</h2><ul>${postsIn(lang).slice(0, 7).map((p) => `<li><a href="${home}blog/${p.slug}/">${p[lang].metaTitle}</a></li>`).join('')}<li><a class="fmore" href="${home}blog/">${t.b.all} →</a></li></ul></div>
      <div><h2 class="flabel">${t.ft.c4}</h2><ul>
        <li><a href="${home}#about">${t.nav[0]}</a></li>
        <li><a href="${home}cars/">${t.nav[1]}</a></li>
        <li><a href="${home}#book">${t.form.kicker}</a></li>
        <li><a href="${home}#map">${t.nav[3]}</a></li>
        <li><a href="${home}guests/">${t.ft.gallery}</a></li>
        <li><a href="${home}review/">${t.rvw.btn}</a></li>
        <li><a href="${home}about/">${t.au.nav}</a></li>
        ${TP_PAGE ? `<li><a href="${TP_PAGE}" target="_blank" rel="noopener">${t.ft.tp}</a></li>` : ''}
      </ul></div>
      <div><h2 class="flabel">${t.ft.c5}</h2><ul>
        <li><a href="${book}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="${LINE}" target="_blank" rel="noopener">LINE</a></li>
        <li><a href="tel:+${PHONE}">${PHONE_H}</a></li>
        <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
        <li><a href="${FB}" target="_blank" rel="noopener">${t.fbLabel}</a></li>
      </ul></div>
    </nav>
    <div class="fbot">
      <address>${t.footer}</address>
      <p class="credits">${t.credits}: <a href="https://commons.wikimedia.org/wiki/File:Toyota_Fortuner_GUN156_Legender_2.8_LTD_4x4_Platinum_White_Pearl_Mica_with_Attitude_Black_Mica_roof_01.jpg" rel="noopener nofollow">Ethan Llamas</a>, <a href="https://commons.wikimedia.org/wiki/File:2022_Toyota_Camry_2.5_Premium_60th_Anniversary.png" rel="noopener nofollow">Chanokchon</a> (<a href="https://commons.wikimedia.org/wiki/File:2019_Toyota_Corolla_Altis_Hybrid_High.jpg" rel="noopener nofollow">2</a>), <a href="https://commons.wikimedia.org/wiki/File:Toyota_Innova_Crysta_2.4_Z_front_right.jpg" rel="noopener nofollow">Premnath Kudva</a>, <a href="https://commons.wikimedia.org/wiki/File:TOYOTA_GRANVIA_(H300)_China.jpg" rel="noopener nofollow">Dinkun Chen</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener nofollow license">CC BY-SA 4.0</a>, cropped · Font: Playfair Display, <a href="https://openfontlicense.org/" rel="noopener nofollow">OFL</a></p>
    </div>
  </div>
</footer>

<nav class="dock" aria-label="Quick contact">
  <a class="btn btn--wa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>${t.book}</span></a>
  <a class="dock__ico dock__line" href="${LINE}" target="_blank" rel="noopener" aria-label="LINE">${I.line}</a>
  <a class="dock__ico" href="tel:+${PHONE}" aria-label="${t.call}">${I.phone}</a>
</nav>
<script>window.P=${JSON.stringify(payload)};${js}</script>
</body>
</html>`;
}

const formPayload = (t) => ({ wa: `https://wa.me/${PHONE}?text=`, waText: t.waText, f: { from: t.form.from, to: t.form.to, date: t.form.date, car: t.form.car, pax: t.form.pax, bags: t.form.bags, note: t.form.note, msgHead: t.form.msgHead } });

// ---------- destination photo cards (home)
function destSection(lang, base, home) {
  const t = T[lang];
  const cards = [...ROUTES, ...EXTRA.filter((r) => r.slug === 'suvarnabhumi-airport-to-bangkok')].filter((r) => RPHOTO[rmeta(r, lang).photo]);
  const rest = EXTRA.filter((r) => r.slug !== 'suvarnabhumi-airport-to-bangkok');
  if (!cards.length) return '';
  return `<section id="routes" class="sec dest">
  <div class="wrap">
    <p class="kicker">${t.destKicker}</p>
    <h2>${t.destTitle}</h2>
    <ul class="dest__grid">${cards.map((r) => { const x = rmeta(r, lang); return `<li><a href="${home}${r.slug}/"><img src="${base}img/route-${x.photo}-760.webp" alt="${esc(RPHOTO[x.photo].alt[lang])}" loading="lazy" decoding="async" width="760" height="507"><span class="dest__txt"><small>${x.from} →</small><b>${x.to}</b><i>≈ ${x.km} ${t.km} · ≈ ${dur(x.hours, lang)}</i></span></a></li>`; }).join('')}</ul>
    ${rest.length ? `<p class="dest__more"><b>${t.destMore}:</b> ${rest.map((r) => { const x = rmeta(r, lang); return `<a href="${home}${r.slug}/">${x.from} → ${x.to}</a>`; }).join('')}</p>` : ''}
  </div>
</section>`;
}

// ---------- home page
function page(lang, path) {
  const t = T[lang];
  const base = path ? '../' : '';
  const home = base + path; // relative link to this language's home
  const book = wa(t.waText);
  const url = SITE + path;
  const alts = LANGS.map(([l, p]) => [l, SITE + p]);
  const NUDGE = { suvarnabhumi: [12, 8], damnoen: [-12, -8], maeklong: [6, 14], ayutthaya: [0, -6] };
  const places = MAP.places.map((p) => ({ id: p.id, x: +(p.x + (NUDGE[p.id] || [0, 0])[0]).toFixed(1), y: +(p.y + (NUDGE[p.id] || [0, 0])[1]).toFixed(1), h: p.hours, n: p.name[lang], d: p.desc[lang] }));
  const bkk = places.find((p) => p.id === 'bangkok');
  const dest = MAP.places.filter((p) => !['bangkok', 'suvarnabhumi'].includes(p.id));

  const ld = { '@context': 'https://schema.org', '@graph': [
    { ...bizNode(t), hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Private driver services in Thailand', itemListElement: [
      ['Airport transfer', 'Private transfers from and to Suvarnabhumi (BKK), Don Mueang (DMK) and U-Tapao (UTP) airports.'],
      ['Intercity private transfer', 'Door-to-door rides from Bangkok to Pattaya, Hua Hin, Khao Yai and any province in Thailand.'],
      ['Car with driver by the day', 'A car with a private driver for a full day of sightseeing, shopping or business in and around Bangkok.'],
      ['Day trips and tours', 'Day trips to Ayutthaya, Kanchanaburi, floating markets, Khao Yai and other sights.'],
    ].map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, provider: { '@id': BIZ }, areaServed: 'Thailand' } })) } },
    { '@type': 'Person', '@id': SOM, name: 'Sompob Promdee', alternateName: ['Mr. Som', 'Сомпоб Промди'], jobTitle: 'Private driver', worksFor: { '@id': BIZ },
      image: SITE + 'img/som-800.webp', telephone: '+' + PHONE, email: EMAIL, workLocation: { '@type': 'Place', name: 'Bangkok, Thailand' }, sameAs: [FB] },
    { '@type': 'WebSite', '@id': SITE + '#website', url: SITE, name: 'Somwang On Tour — Mr. Som', inLanguage: ['en', 'ru', 'th'], publisher: { '@id': BIZ } },
    { '@type': 'WebPage', '@id': url + '#page', url, name: t.title, description: t.metaDesc, inLanguage: lang, isPartOf: { '@id': SITE + '#website' }, about: { '@id': BIZ }, primaryImageOfPage: SITE + 'img/og.jpg' },
    faqNode(url, lang, t.faq),
    { '@type': 'ItemList', '@id': url + '#destinations', name: t.distTitle, itemListElement: dest.map((p, n) => ({ '@type': 'ListItem', position: n + 1, item: { '@type': 'TouristDestination', name: p.name[lang], description: p.desc[lang], geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng }, ...(routeFor(p.id) ? { url: url + routeFor(p.id).slug + '/' } : {}) } })) },
  ] };

  const ogHome = lang !== 'en' && existsSync(`img/og-${lang}.jpg`) ? `img/og-${lang}.jpg` : 'img/og.jpg';
  return `${head({ lang, url, alts, base, og: ogHome, title: t.title, desc: t.metaDesc, ld, preload: `<link rel="preload" as="image" href="${base}img/som-800.webp" imagesrcset="${base}img/som-480.webp 480w, ${base}img/som-800.webp 800w" imagesizes="(min-width:900px) 420px, 78vw" fetchpriority="high">\n` })}
${header({ lang, base, home: null, alts: LANGS.map(([l, p]) => [l, base + p || './']), book })}

<main id="main">
<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="kicker">${t.heroKicker}</p>
      <h1>${t.heroTitle}</h1>
      <p class="lead">${t.heroLead}</p>
      ${ctaRow(t, book)}
      <p class="note"><i class="dot"></i>${t.heroNote}</p>
    </div>
    <figure class="hero__photo">
      <img src="${base}img/som-800.webp" srcset="${base}img/som-480.webp 480w, ${base}img/som-800.webp 800w" sizes="(min-width:900px) 420px, 78vw" width="800" height="808" alt="Sompob Promdee (Mr. Som)" fetchpriority="high" decoding="async">
      <figcaption><b>Mr. Som</b><span>Sompob Promdee</span></figcaption>
      <span class="plate" aria-hidden="true">ON TOUR · 24/7</span>
    </figure>
  </div>
  <div class="wrap"><ul class="chips">${t.chips.map((c) => `<li>${c}</li>`).join('')}</ul></div>
</section>

${destSection(lang, base, home)}

<section id="about" class="sec about rv">
  <div class="wrap about__in">
    <figure class="about__photo"><img src="${base}img/car-innova-520.webp" srcset="${base}img/car-innova-520.webp 520w, ${base}img/car-innova-900.webp 900w" sizes="(min-width:900px) 460px, 92vw" width="520" height="514" alt="Mr. Som with his Toyota" loading="lazy" decoding="async"></figure>
    <div>
      <p class="kicker">${t.aboutKicker}</p>
      <h2>${t.aboutTitle}</h2>
      <p class="tldr">${t.summary}</p>
      <p>${t.aboutP[1]}</p>
      <dl class="facts">${t.aboutFacts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <blockquote>${t.aboutQuote}<cite>${t.aboutQuoteBy}</cite></blockquote>
    </div>
  </div>
</section>

<section id="cars" class="sec rv">
  <div class="wrap">
    <p class="kicker">${t.fleetKicker}</p>
    <h2>${t.fleetTitle}</h2>
    ${fleetList(t, base, home + 'cars/')}
  </div>
</section>

${bookSection(lang)}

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
      <g class="pins">${places.map((p) => `<g class="pin${p.id === 'bangkok' ? ' pin--home' : ''}" data-id="${p.id}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${esc(p.n)}"><circle r="14" class="hit"/><circle r="${p.id === 'bangkok' ? 9 : 6.5}" class="dot"/></g>`).join('')}</g>
    </svg>
  </div>
</section>

<section id="distances" class="sec dist">
  <div class="wrap">
    <p class="kicker">${t.distKicker}</p>
    <h2>${t.distTitle}</h2>
    <p>${t.distLead}</p>
    ${(() => {
      const rows = MAP.places.filter((p) => p.id !== 'bangkok').sort((a, b) => a.km - b.km);
      const half = Math.ceil(rows.length / 2);
      const tbl = (part, cls) => `<div class="ticket${cls}"><table>
      <thead><tr><th scope="col">${t.distCols[0]}</th><th scope="col" class="num">${t.distCols[1]}</th><th scope="col" class="num">${t.distCols[2]}</th></tr></thead>
      <tbody>${part.map((p) => { const r = routeFor(p.id); return `<tr><th scope="row">${r ? `<a href="${home}${r.slug}/">${p.name[lang]}</a>` : p.name[lang]}</th><td class="num">≈ ${p.km} ${t.km}</td><td class="num">≈ ${dur(p.hours, lang)}</td></tr>`; }).join('')}</tbody>
    </table></div>`;
      return `<div class="dist__grid">${tbl(rows.slice(0, half), '')}${tbl(rows.slice(half), ' ticket--2')}</div>`;
    })()}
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
    ${trustBox(t, lang)}
    ${t.reviews.length ? `<ul class="reviews">${t.reviews.map((r) => `<li><blockquote>${r.text}</blockquote><p class="who">${r.name}${r.from ? ` · ${r.from}` : ''}</p></li>`).join('')}</ul>` : ''}
    <ul class="wall">${GUESTS.slice(0, 12).map((g) => `<li><a href="${home}guests/"><img src="${base}img/guests/${g.f}-480.webp" alt="${esc(t.g.alt[g.k])}" loading="lazy" decoding="async" width="480" height="480"></a></li>`).join('')}</ul>
    <div class="cta-row">
      <a class="btn btn--gold" href="${home}guests/"><span>${t.g.all.replace('{n}', GUESTS.length)}</span>${I.arrow}</a>
      <a class="btn btn--ghost" href="${home}review/">${I.star}<span>${t.rvw.btn}</span></a>
      <a class="btn btn--ghost" href="${FB}" target="_blank" rel="noopener">${I.fb}<span>${t.revFb}</span></a>
    </div>
  </div>
</section>

${postsIn(lang).length ? `<section class="sec rv">
  <div class="wrap">
    <p class="kicker">${t.b.kicker}</p>
    <h2>${t.b.homeTitle}</h2>
    ${postCards(lang, base, home + 'blog/', postsIn(lang).slice(0, 3))}
    <div class="cta-row"><a class="btn btn--ghost" href="${home}blog/"><span>${t.b.all}</span>${I.arrow}</a></div>
  </div>
</section>

` : ''}<section class="sec faq">
  <div class="wrap faq__in">
    <h2>${t.faqTitle}</h2>
    <div>${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

${tail({ lang, base, home, book, payload: { ...formPayload(t), places, hours: t.mapHours } })}`;
}

// ---------- route page: /<slug>/, /ru/<slug>/, /th/<slug>/
function routePage(lang, path, route) {
  const t = T[lang], c = route[lang], x = rmeta(route, lang), p = x.geo;
  const base = path ? '../../' : '../';
  const home = '../';
  const url = SITE + path + route.slug + '/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + route.slug + '/']);
  const lines = t.waText.split('\n'); lines[1] += x.from; lines[2] += x.to;
  const book = wa(lines.join('\n'));
  const faq = [...c.faq, t.faq[1], t.faq[5]];
  const ld = { '@context': 'https://schema.org', '@graph': [
    bizNode(t),
    { '@type': 'Service', '@id': url + '#service', name: c.h1, description: c.meta, serviceType: 'Private transfer', provider: { '@id': BIZ }, url, ...(RPHOTO[x.photo] ? { image: `${SITE}img/route-${x.photo}-1400.webp` } : {}),
      areaServed: [{ '@type': 'City', name: 'Bangkok' }, { '@type': 'Place', name: p.name.en, geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng } }],
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: 'https://wa.me/' + PHONE, servicePhone: '+' + PHONE } },
    { '@type': 'WebPage', '@id': url + '#page', url, name: c.title, description: c.meta, inLanguage: lang, isPartOf: { '@id': SITE + '#website' }, about: { '@id': url + '#service' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.r.home, item: SITE + path }, { '@type': 'ListItem', position: 2, name: c.h1, item: url }] },
    faqNode(url, lang, faq),
  ] };

  const ph = RPHOTO[x.photo];
  const ogFile = `img/og/${route.slug}-${lang}.jpg`;
  return `${head({ lang, url, alts, base, title: c.title, desc: c.meta, ld, og: existsSync(ogFile) ? ogFile : 'img/og.jpg' })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + route.slug + '/']), book })}

<main id="main">
<section class="hero hero--route">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><span>${x.from} → ${x.to}</span></nav>
    <p class="kicker">${t.r.kicker}</p>
    <h1>${c.h1}</h1>
    <p class="lead">${c.intro}</p>
    <dl class="rfacts">
      <div><dt>${t.r.dist}</dt><dd>≈ ${x.km} ${t.km}</dd></div>
      <div><dt>${t.r.time}</dt><dd>≈ ${dur(x.hours, lang)}</dd></div>
      <div><dt>${t.r.door}</dt><dd>${t.r.doorV}</dd></div>
      <div><dt>${t.r.avail}</dt><dd>${t.r.availV}</dd></div>
    </dl>
    ${ctaRow(t, book)}
    <p class="note"><i class="dot"></i>${t.heroNote}</p>
    ${ph ? `<figure class="rphoto"><img src="${base}img/route-${x.photo}-1400.webp" srcset="${base}img/route-${x.photo}-760.webp 760w, ${base}img/route-${x.photo}-1400.webp 1400w" sizes="(min-width:1200px) 1160px, 94vw" width="${ph.w}" height="${ph.h}" alt="${esc(ph.alt[lang])}" style="object-position:50% ${ph.focusY ?? 50}%" decoding="async"><figcaption>${esc(ph.alt[lang])} · <a href="${ph.page}" rel="noopener nofollow">${esc(ph.author)}</a>, <a href="${ph.licenseUrl}" rel="noopener nofollow license">${esc(ph.license)}</a></figcaption></figure>` : ''}
  </div>
</section>

<section class="sec">
  <div class="wrap rcols">
    <div>
      <p class="kicker">${x.extra ? t.r.kicker : p.name[lang]}</p>
      <h2>${x.extra ? t.r.about : t.r.see}</h2>
      <ul class="rlist">${c.highlights.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
    <div>
      <p class="kicker">${x.from} → ${x.to}</p>
      <h2>${t.r.tips}</h2>
      <ul class="rlist rlist--tips">${c.tips.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
  </div>
</section>

${bookSection(lang, x.formTo, x.formFrom)}

<section id="cars" class="sec rv">
  <div class="wrap">
    <p class="kicker">${t.fleetKicker}</p>
    <h2>${t.r.carsTitle}</h2>
    ${fleetList(t, base, home + 'cars/')}
  </div>
</section>

<section class="sec steps rv">
  <div class="wrap">
    <p class="kicker">${t.stepsKicker}</p>
    <h2>${t.stepsTitle}</h2>
    <ol class="steps__list">${t.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec faq">
  <div class="wrap faq__in">
    <h2>${t.r.faqTitle}</h2>
    <div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

<section class="sec dist">
  <div class="wrap">
    <h2>${t.r.other}</h2>
    ${routeLinks(lang, home, route.slug)}
  </div>
</section>

${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}


// ---------- car pages: /cars/<slug>/ and hub /cars/
const carRoutesList = (lang, home, slugs) => `<ul class="rlinks">${slugs.map((sl) => ALLR.find((r) => r.slug === sl)).filter(Boolean).map((r) => { const x = rmeta(r, lang), t = T[lang]; return `<li><a href="${home}${r.slug}/"><b>${x.from} → ${x.to}</b><span>≈ ${x.km} ${t.km} · ≈ ${dur(x.hours, lang)}</span>${I.arrow}</a></li>`; }).join('')}</ul>`;
const carCmpTable = (lang, cur, hrefBase) => { const t = T[lang], hub = CARS.hub[lang];
  return tableHtml({ head: hub.cmpHead, rows: CARS.cars.map((cr) => { const f = t.fleet[cr.idx], c = cr[lang]; const nm = `<a href="${hrefBase}${cr.slug}/">${cr.slug === cur ? `<strong>${f.name}</strong>` : f.name}</a>`; return [nm, ...c.cmp.slice(0, 1), c.cmp[1], c.cmp[2]]; }) }); };
const CAR_DATE = '2026-12-26';
function carPage(lang, path, car) {
  const t = T[lang], c = car[lang], f = t.fleet[car.idx], k = t.car;
  const base = path ? '../../../' : '../../', home = '../../';
  const url = SITE + path + 'cars/' + car.slug + '/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + 'cars/' + car.slug + '/']);
  const lines = t.waText.split('\n'); lines.push(`${t.form.car}: ${f.name}`);
  const book = wa(lines.join('\n'));
  const ogFile = `img/og/car-${car.slug}.jpg`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    bizNode(t),
    { '@type': 'Service', '@id': url + '#service', name: c.h1, description: c.meta, serviceType: 'Private driver with car', provider: { '@id': BIZ }, url, image: `${SITE}img/${f.img}.webp`,
      areaServed: { '@type': 'Country', name: 'Thailand' }, availableChannel: { '@type': 'ServiceChannel', serviceUrl: 'https://wa.me/' + PHONE, servicePhone: '+' + PHONE }, isRelatedTo: { '@id': url + '#car' } },
    { '@type': 'Car', '@id': url + '#car', name: f.name, image: `${SITE}img/${f.img}.webp`, vehicleSeatingCapacity: CAR_SEATS[car.idx], bodyType: CAR_BODY[car.idx], ...(car.idx ? { brand: { '@type': 'Brand', name: 'Toyota' } } : {}) },
    { '@type': 'WebPage', '@id': url + '#page', url, name: c.title, description: c.meta, inLanguage: lang, isPartOf: { '@id': SITE + '#website' }, about: { '@id': url + '#service' }, datePublished: CAR_DATE, dateModified: CAR_DATE,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.lead', '.quick'] } },
    { '@type': 'HowTo', '@id': url + '#howto', name: k.stepsT, inLanguage: lang, step: t.steps.map(([a, b], n) => ({ '@type': 'HowToStep', position: n + 1, name: a, text: b })) },
    { '@type': 'ItemList', '@id': url + '#trips', name: k.tripsT, itemListElement: (CAR_ROUTES[car.slug] || []).map((sl) => ALLR.find((r) => r.slug === sl)).filter(Boolean).map((r, n) => ({ '@type': 'ListItem', position: n + 1, url: SITE + path + r.slug + '/', name: `${rmeta(r, lang).from} → ${rmeta(r, lang).to}` })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.r.home, item: SITE + path }, { '@type': 'ListItem', position: 2, name: k.crumb, item: SITE + path + 'cars/' }, { '@type': 'ListItem', position: 3, name: f.name, item: url }] },
    faqNode(url, lang, c.faq)] };
  const guides = lang === 'en' ? (CAR_GUIDES[car.slug] || []).map((sl) => POSTS.find((q) => q.slug === sl)).filter(Boolean) : [];
  return `${head({ lang, url, alts, base, title: c.title, desc: c.meta, ld, og: existsSync(ogFile) ? ogFile : 'img/og.jpg' })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + 'cars/' + car.slug + '/']), book })}

<main id="main">
<section class="hero hero--route">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><a href="../">${k.crumb}</a><span aria-hidden="true">›</span><span>${f.name}</span></nav>
    <p class="kicker">${k.kicker}</p>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
    <p class="upd">${k.updated}: <time datetime="${CAR_DATE}">${fmtDate(CAR_DATE, lang)}</time></p>
    <dl class="qf qf--car">${c.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${ctaRow(t, book)}
    <figure class="carphoto"><img src="${base}img/${f.img}.webp" width="720" height="405" alt="${esc(f.name)} — ${esc(f.seats)}" decoding="async"></figure>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <aside class="tk quick"><h2>${k.quickT}</h2><ul>${c.quick.map(([q, a]) => `<li><b>${q}</b> ${a}</li>`).join('')}</ul></aside>
  </div>
</section>

<section class="sec">
  <div class="wrap rcols">
    <div><h2>${k.fitT}</h2><ul class="rlist">${c.fit.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div><h2>${k.thinkT}</h2><ul class="rlist rlist--tips">${c.think.map((x) => `<li>${x}</li>`).join('')}</ul></div>
  </div>
</section>

<section class="sec">
  <div class="wrap post">
    <h2>${k.goodT}</h2>
    ${c.good.map((x) => `<p>${x}</p>`).join('')}
    ${c.uses.map((u) => `<h2>${u.h}</h2>${u.p.map((x) => `<p>${x}</p>`).join('')}`).join('')}
    <h2>${c.vs.h}</h2>
    ${c.vs.p.map((x) => `<p>${x}</p>`).join('')}
    <h2>${k.cmpT}</h2>
    ${carCmpTable(lang, car.slug, '../')}
    <h2>${k.tripsT}</h2>
    ${tableHtml({ head: k.tripsHead, rows: (CAR_ROUTES[car.slug] || []).map((sl) => ALLR.find((r) => r.slug === sl)).filter(Boolean).map((r) => { const x = rmeta(r, lang); return [`<a href="${home}${r.slug}/">${x.from} → ${x.to}</a>`, `≈ ${x.km} ${t.km}`, `≈ ${dur(x.hours, lang)}`]; }) })}
    <h2>${k.stepsT}</h2>
    <ol class="steps__list">${t.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec dist">
  <div class="wrap">
    ${guides.length ? `<h2 style="margin-top:34px">${k.guidesT}</h2>${postCards(lang, base, home + 'blog/', guides)}` : ''}
  </div>
</section>

<section class="sec faq">
  <div class="wrap faq__in">
    <h2>${k.faqT}</h2>
    <div>${c.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

${bookSection(lang, undefined, undefined, car.idx)}

${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}

function carsIndex(lang, path) {
  const t = T[lang], h = CARS.hub[lang], k = t.car;
  const base = path ? '../../' : '../', home = '../', book = wa(t.waText);
  const url = SITE + path + 'cars/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + 'cars/']);
  const ld = { '@context': 'https://schema.org', '@graph': [
    bizNode(t),
    { '@type': 'CollectionPage', '@id': url + '#page', url, name: h.title, description: h.meta, inLanguage: lang, isPartOf: { '@id': SITE + '#website' },
      mainEntity: { '@type': 'ItemList', itemListElement: CARS.cars.map((cr, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + path + 'cars/' + cr.slug + '/', name: t.fleet[cr.idx].name })) } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.r.home, item: SITE + path }, { '@type': 'ListItem', position: 2, name: k.crumb, item: url }] },
    faqNode(url, lang, h.faq)] };
  return `${head({ lang, url, alts, base, title: h.title, desc: h.meta, ld, og: 'img/og.jpg' })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + 'cars/']), book })}

<main id="main">
<section class="hero hero--route">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><span>${k.crumb}</span></nav>
    <p class="kicker">${k.kicker}</p>
    <h1>${h.h1}</h1>
    <p class="lead">${h.lead}</p>
    ${ctaRow(t, book)}
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${fleetList(t, base, './')}
  </div>
</section>

<section class="sec">
  <div class="wrap post">
    <h2>${h.howTitle}</h2>
    <ul>${h.how.map((x) => `<li>${x}</li>`).join('')}</ul>
    <h2>${h.groupTitle}</h2>
    ${tableHtml({ head: h.groupHead, rows: h.group })}
    <h2>${h.airportTitle}</h2>
    ${h.airport.map((x) => `<p>${x}</p>`).join('')}
    <h2>${h.cmpTitle}</h2>
    ${carCmpTable(lang, '', './')}
  </div>
</section>

<section class="sec faq">
  <div class="wrap faq__in">
    <h2>${t.faqTitle}</h2>
    <div>${h.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

${bookSection(lang)}

${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}

// ---------- leave a review: /review/, /ru/review/, /th/review/ (the link and QR Mr. Som gives to guests)
function reviewPage(lang, path) {
  const t = T[lang], base = path ? '../../' : '../', home = '../', book = wa(t.waText);
  const url = SITE + path + 'review/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + 'review/']);
  const btns = [['tp', 'btn--tp'], ['g', 'btn--gold'], ['ta', 'btn--gold']].filter(([k]) => REVIEW[k]);
  return `${head({ lang, url, alts, base, title: `${t.rvw.btn} — Somwang On Tour`, desc: t.rvw.lead, ld: { '@context': 'https://schema.org', '@graph': [bizNode(t)] } })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + 'review/']), book })}

<main id="main">
<section class="hero hero--route review">
  <div class="wrap review__in">
    <p class="kicker">${t.revKicker}</p>
    <h1>${t.rvw.title}</h1>
    <p class="lead">${t.rvw.lead}</p>
    <div class="review__btns">${btns.map(([k, cls]) => `<a class="btn ${cls}" href="${REVIEW[k]}" target="_blank" rel="noopener">${I.star}<span>${t.rvw[k]}</span></a>`).join('')}${btns.length ? '' : `<a class="btn btn--wa" href="${wa(t.rvw.waText)}" target="_blank" rel="noopener">${I.wa}<span>${t.rvw.wa}</span></a>`}</div>
    <p class="note">${t.rvw.honest}</p>
  </div>
</section>

<section class="sec">
  <div class="wrap">${trustBox(t, lang)}</div>
</section>

<section class="sec">
  <div class="wrap review__tips">
    <div>
      <h2>${t.rvw.tipsTitle}</h2>
      <ul class="rlist">${t.rvw.tips.map((x) => `<li>${x}</li>`).join('')}</ul>
      <p class="review__thanks">${t.rvw.thanks}</p>
    </div>
    <figure class="about__photo"><img src="${base}img/som-480.webp" width="480" height="485" alt="Sompob Promdee (Mr. Som)" loading="lazy" decoding="async"></figure>
  </div>
</section>

${tail({ lang, base, home, book, payload: formPayload(t), strip: false })}`;
}

// ---------- guests gallery: /guests/, /ru/guests/, /th/guests/
function guestsPage(lang, path) {
  const t = T[lang], base = path ? '../../' : '../', home = '../', book = wa(t.waText);
  const url = SITE + path + 'guests/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + 'guests/']);
  const ld = { '@context': 'https://schema.org', '@graph': [bizNode(t),
    { '@type': 'ImageGallery', '@id': url + '#gallery', url, name: `${t.g.title} — Somwang On Tour`, description: t.g.lead, inLanguage: lang, about: { '@id': BIZ },
      image: GUESTS.map((g) => ({ '@type': 'ImageObject', contentUrl: `${SITE}img/guests/${g.f}-1280.webp`, thumbnailUrl: `${SITE}img/guests/${g.f}-480.webp`, caption: t.g.alt[g.k] })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.r.home, item: SITE + path }, { '@type': 'ListItem', position: 2, name: t.g.title, item: url }] }] };
  return `${head({ lang, url, alts, base, title: `${t.g.title} — ${GUESTS.length} | Somwang On Tour`, desc: t.g.lead, ld })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + 'guests/']), book })}

<main id="main">
<section class="hero hero--route">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><span>${t.g.title}</span></nav>
    <p class="kicker">${t.revKicker} · ${GUESTS.length}</p>
    <h1>${t.g.title}</h1>
    <p class="lead">${t.g.lead}</p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="gal" data-close="${esc(t.g.close)}" data-prev="${esc(t.g.prev)}" data-next="${esc(t.g.next)}">${GUESTS.map((g, i) => `<a href="${base}img/guests/${g.f}-1280.webp"><img src="${base}img/guests/${g.f}-480.webp" alt="${esc(t.g.alt[g.k])}" width="${g.w}" height="${g.h}" ${i < 6 ? 'decoding="async"' : 'loading="lazy" decoding="async"'}></a>`).join('')}</div>
  </div>
</section>

${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}

// ---------- blog
const pPhoto = (post) => (RPHOTO[BLOG_META[post.slug].photo] ? BLOG_META[post.slug].photo : 'bangkok');
const fmtDate = (iso, lang) => new Intl.DateTimeFormat({ en: 'en-GB', ru: 'ru-RU', th: 'th-TH' }[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso + 'T00:00:00Z'));
const readMin = (c) => { const txt = [c.lead, ...c.takeaways, ...c.sections.flatMap(blockText), ...(c.scenarios || []).map((x) => x.plan), ...(c.plan || []).map((x) => x.do), ...(c.limits || []), ...c.faq.flat()].join(' '); return Math.max(2, Math.round(/[\u0E00-\u0E7F]/.test(txt) ? txt.length / 700 : txt.split(/\s+/).length / 220)); };
function postCards(lang, base, blogHome, posts) {
  const t = T[lang];
  return `<ul class="posts" id="postlist">${posts.map((post) => { const c = post[lang], ph = pPhoto(post), cat = catOf(post.slug); return `<li data-cat="${cat}"><a href="${blogHome}${post.slug}/"><img src="${base}img/route-${ph}-760.webp" alt="" loading="lazy" decoding="async" width="760" height="507"><div><p class="pc__meta"><em>${t.b.cats[cat]}</em><time datetime="${BLOG_META[post.slug].date}">${fmtDate(BLOG_META[post.slug].date, lang)}</time><span>${readMin(c)} ${t.b.minRead}</span></p><h3>${c.title}</h3><p>${c.lead}</p><span>${t.b.read}${I.arrow}</span></div></a></li>`; }).join('')}</ul>`;
}

const tableHtml = (tb) => `<div class="tbl"><table><thead><tr>${tb.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${tb.rows.map((row) => `<tr>${row.map((cell, k) => (k ? `<td data-label="${esc(tb.head[k] || '')}">${cell}</td>` : `<th scope="row">${cell}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const blockHtml = (x) => `${(x.p || []).map((y) => `<p>${y}</p>`).join('')}${x.list && x.list.length ? `<ul>${x.list.map((y) => `<li>${y}</li>`).join('')}</ul>` : ''}${x.table ? tableHtml(x.table) : ''}`;
const blockText = (x) => [x.h, ...(x.p || []), ...(x.list || []), ...(x.table ? x.table.rows.flat() : []), ...(x.subsections || []).flatMap(blockText)];

function shareBar(lang, url, title) {
  const t = T[lang], u = encodeURIComponent(url), tx = encodeURIComponent(title);
  const links = [['WhatsApp', `https://wa.me/?text=${tx}%20${u}`], ['LINE', `https://social-plugins.line.me/lineit/share?url=${u}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`], ['X', `https://twitter.com/intent/tweet?url=${u}&text=${tx}`], ['Telegram', `https://t.me/share/url?url=${u}&text=${tx}`], ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`]];
  return `<div class="share" data-url="${esc(url)}" data-title="${esc(title)}"><span>${t.au.share}</span>${links.map(([n, h]) => `<a href="${h}" target="_blank" rel="noopener nofollow">${n}</a>`).join('')}<button type="button" class="share__copy" data-done="${esc(t.au.copied)}">${t.au.copy}</button><button type="button" class="share__native" hidden>${t.au.more}</button></div>`;
}

function aboutPage(lang, path) {
  const t = T[lang], a = t.au, base = path ? '../../' : '../', home = '../', book = wa(t.waText);
  const url = SITE + path + 'about/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + 'about/']);
  const ld = { '@context': 'https://schema.org', '@graph': [bizNode(t),
    { '@type': 'ProfilePage', '@id': url + '#page', url, name: a.title, inLanguage: lang, mainEntity: { '@id': SOM } },
    { '@type': 'Person', '@id': SOM, name: 'Sompob Promdee', alternateName: ['Mr. Som'], jobTitle: 'Private driver', worksFor: { '@id': BIZ }, image: SITE + 'img/som-800.webp', url, sameAs: [FB] }] };
  return `${head({ lang, url, alts, base, title: `${a.title} | ${a.nav}`, desc: a.p1.slice(0, 160), ld })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + 'about/']), book })}

<main id="main">
<section class="hero hero--route">
  <div class="wrap about-hero">
    <img src="${base}img/som-480.webp" alt="Sompob Promdee (Mr. Som)" width="480" height="485" fetchpriority="high">
    <div>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><span>${a.nav}</span></nav>
      <h1>${a.title}</h1>
      <p class="lead">${a.role}</p>
      <p>${a.lead}</p>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap post">
    <p>${a.p1}</p>
    <h2>${a.howTitle}</h2>
    <ul>${a.how.map((x) => `<li>${x}</li>`).join('')}</ul>
    <h2>${a.fixTitle}</h2>
    <p>${a.fix} <a href="mailto:${EMAIL}">${EMAIL}</a></p>
    ${shareBar(lang, url, a.title)}
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <h2>${a.latest}</h2>
    ${postCards(lang, base, home + 'blog/', postsIn(lang).slice(0, 6))}
  </div>
</section>

${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}

function blogIndex(lang, path) {
  const t = T[lang], base = path ? '../../' : '../', home = '../', book = wa(t.waText);
  const url = SITE + path + 'blog/';
  const alts = LANGS.map(([l, lp]) => [l, SITE + lp + 'blog/']);
  const ld = { '@context': 'https://schema.org', '@graph': [bizNode(t),
    { '@type': 'Blog', '@id': url + '#blog', url, name: `${t.b.title} — Somwang On Tour`, description: t.b.lead, inLanguage: lang, publisher: { '@id': BIZ },
      blogPost: postsIn(lang).map((p) => ({ '@type': 'BlogPosting', headline: p[lang].title, url: url + p.slug + '/', datePublished: BLOG_META[p.slug].date })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.r.home, item: SITE + path }, { '@type': 'ListItem', position: 2, name: t.b.nav, item: url }] }] };
  return `${head({ lang, url, alts, base, title: `${t.b.title} — ${t.b.nav} | Somwang On Tour`, desc: t.b.lead, ld })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + 'blog/']), book })}

<main id="main">
<section class="hero hero--route">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><span>${t.b.nav}</span></nav>
    <p class="kicker">${t.b.kicker}</p>
    <h1>${t.b.title}</h1>
    <p class="lead">${t.b.lead}</p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${(() => { const ps = postsIn(lang); const keys = Object.keys(BLOG_CAT).filter((k) => ps.some((p) => catOf(p.slug) === k));
      return `<div class="chips" role="group" aria-label="${t.b.nav}"><button type="button" class="chip is-on" data-cat="all" aria-pressed="true">${t.b.catAll} <small>${ps.length}</small></button>${keys.map((k) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="false">${t.b.cats[k]} <small>${ps.filter((p) => catOf(p.slug) === k).length}</small></button>`).join('')}</div>
    <p class="chips__n" id="postcount" data-tpl="${t.b.count}" aria-live="polite">${t.b.count.replace('{n}', ps.length)}</p>`; })()}
    ${postCards(lang, base, '', postsIn(lang))}
  </div>
</section>

${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}

const bookBanner = (t, book) => `<aside class="bbanner" aria-label="${t.b.bannerT}">
      <div><h2>${t.b.bannerT}</h2><p>${t.b.bannerP}</p></div>
      ${ctaRow(t, book, true)}
    </aside>`;
function linkSections(sections, slug, home, lang) {
  const used = new Set();
  const doP = (txt) => {
    if (used.size >= 5 || /<a[\s>]/.test(txt)) return txt;
    for (const [re, to] of (lang === 'ru' ? AUTOLINK_RU : lang === 'en' ? AUTOLINK : [])) {
      if (to === slug || used.has(to) || !POSTS.some((q) => q.slug === to && q[lang])) continue;
      const m = txt.match(re);
      if (m) { used.add(to); return txt.replace(re, (x) => `<a href="${home}blog/${to}/">${x}</a>`); }
    }
    return txt;
  };
  return sections.map((x, n) => (n === 0 ? x : { ...x, p: (x.p || []).map((y) => (y.length > 160 ? doP(y) : y)), subsections: (x.subsections || []).map((y) => ({ ...y, p: (y.p || []).map((z) => (z.length > 160 ? doP(z) : z)) })) }));
}
function blogPost(lang, path, post) {
  const t = T[lang], c = post[lang], m = BLOG_META[post.slug], ph = pPhoto(post), pm = RPHOTO[ph];
  const base = path ? '../../../' : '../../', home = '../../', book = wa(t.waText);
  const url = SITE + path + 'blog/' + post.slug + '/';
  const alts = LANGS.filter(([l]) => post[l]).map(([l, lp]) => [l, SITE + lp + 'blog/' + post.slug + '/']);
  const ogFile = `img/og/blog-${post.slug}-${lang}.jpg`;
  const related = m.related.map((s) => ALLR.find((r) => r.slug === s)).filter(Boolean);
  const nextPosts = lang === 'en' ? (NEXT[post.slug] || []).map((s) => POSTS.find((q) => q.slug === s)).filter((q) => q && q[lang]) : POSTS.filter((q) => q[lang] && q.slug !== post.slug).slice(0, 4);
  const secs = linkSections(c.sections, post.slug, home, lang), mid = Math.floor(secs.length / 2), longPost = secs.length > 6;
  const reqBanner = (k) => `<aside class="rbanner" aria-label="${t.b.reqT}"><div><b>${t.b.reqT}</b><p>${t.b.reqV[k % t.b.reqV.length]}</p></div><div class="rbanner__btns"><a class="btn btn--gold" href="#book"><span>${t.b.reqT}</span></a><a class="btn btn--wa" href="${book}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp</span></a></div></aside>`;
  const bannerAfter = (n) => (longPost ? (n % 4 === 3 ? reqBanner(Math.floor(n / 4) + 1) : '') : n === mid ? bookBanner(t, book) : '');
  const ld = { '@context': 'https://schema.org', '@graph': [bizNode(t),
    { '@type': 'BlogPosting', '@id': url + '#post', headline: c.title, description: c.meta, inLanguage: lang, datePublished: m.date, dateModified: m.date,
      image: `${SITE}img/route-${ph}-1400.webp`, author: { '@type': 'Organization', name: 'Somwang On Tour', url: SITE + path + 'about/' }, publisher: { '@id': BIZ }, mainEntityOfPage: url, articleSection: t.b.cats[catOf(post.slug)], ...(NEXT[post.slug] ? { relatedLink: NEXT[post.slug].filter((s) => POSTS.find((q) => q.slug === s)?.[lang]).map((s) => `${SITE}${path}blog/${s}/`) } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.r.home, item: SITE + path }, { '@type': 'ListItem', position: 2, name: t.b.nav, item: SITE + path + 'blog/' }, { '@type': 'ListItem', position: 3, name: c.title, item: url }] },
    faqNode(url, lang, c.faq)] };
  return `${head({ lang, url, alts, base, title: `${c.metaTitle} | Somwang On Tour`.length > 65 ? c.metaTitle : `${c.metaTitle} | Somwang On Tour`, desc: c.meta, ld, og: existsSync(ogFile) ? ogFile : 'img/og.jpg' })}
${header({ lang, base, home, alts: LANGS.map(([l, lp]) => [l, base + lp + (post[l] ? 'blog/' + post.slug + '/' : '')]), book })}

<main id="main">
<article>
<section class="hero hero--route hero--post">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${home}">${t.r.home}</a><span aria-hidden="true">›</span><a href="../">${t.b.nav}</a></nav>
    <h1>${c.title}</h1>
    <p class="byline"><a href="${home}about/"><img src="${base}img/som-480.webp" alt="" width="40" height="40"><span>Somwang On Tour</span></a><time datetime="${m.date}">${fmtDate(m.date, lang)}</time><span>${readMin(c)} ${t.b.minRead}</span></p>
    <p class="lead">${c.lead}</p>
    ${pm ? `<figure class="rphoto"><img src="${base}img/route-${ph}-1400.webp" srcset="${base}img/route-${ph}-760.webp 760w, ${base}img/route-${ph}-1400.webp 1400w" sizes="(min-width:1200px) 1160px, 94vw" width="${pm.w}" height="${pm.h}" alt="${esc(pm.alt[lang])}" style="object-position:50% ${pm.focusY ?? 50}%" decoding="async"><figcaption>${esc(pm.alt[lang])} · <a href="${pm.page}" rel="noopener nofollow">${esc(pm.author)}</a>, <a href="${pm.licenseUrl}" rel="noopener nofollow license">${esc(pm.license)}</a></figcaption></figure>` : ''}
  </div>
</section>

<section class="sec">
  <div class="wrap post">
    ${c.facts ? `<dl class="qf">${c.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
    <aside class="tk"><h2>${t.b.key}</h2><ul>${c.takeaways.map((x) => `<li>${x}</li>`).join('')}</ul></aside>
    ${reqBanner(0)}
    ${c.sections.length > 5 ? `<nav class="toc" id="contents" aria-label="${t.b.toc}"><details><summary>${t.b.toc}</summary><ol>${c.sections.map((x, n) => `<li><a href="#s${n + 1}">${x.h}</a>${x.subsections && x.subsections.length ? `<ul>${x.subsections.map((y, k) => `<li><a href="#s${n + 1}-${k + 1}">${y.h}</a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ol></details></nav><a class="totop" href="#contents">↑ ${t.b.toc}</a>` : ''}
    ${secs.map((x, n) => `<h2 id="s${n + 1}">${x.h}</h2>${blockHtml(x)}${(x.subsections || []).map((y, k) => `<h3 id="s${n + 1}-${k + 1}">${y.h}</h3>${blockHtml(y)}`).join('')}${bannerAfter(n)}`).join('\n    ')}
    ${c.scenarios ? `<h2>${t.b.scen}</h2><div class="scen">${c.scenarios.map((x) => `<div><h3>${x.who}</h3><p>${x.plan}</p></div>`).join('')}</div>` : ''}
    ${c.plan ? `<h2>${t.b.plan}</h2><ol class="pl">${c.plan.map((x) => `<li><b>${x.when}</b><p>${x.do}</p></li>`).join('')}</ol>` : ''}
    <div class="post__cta"><p>${t.b.cta}</p>${ctaRow(t, book, false)}</div>
    ${bookBanner(t, book)}
    ${shareBar(lang, url, c.title)}
    ${c.limits ? `<h2>${t.b.limits}</h2><ul>${c.limits.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
    <h2>${t.b.faq}</h2>
    <div class="faq">${c.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    <aside class="author"><a href="${home}about/"><img src="${base}img/som-480.webp" alt="Mr. Som" width="64" height="65" loading="lazy" decoding="async"></a><div><small>${t.au.about}</small><a class="author__n" href="${home}about/">Somwang On Tour</a><p>${t.au.role}.</p></div></aside>
  </div>
</section>
</article>

${nextPosts.length ? `<section class="sec rnext">
  <div class="wrap">
    <h2>${t.b.next}</h2>
    ${postCards(lang, base, home + 'blog/', nextPosts)}
  </div>
</section>

` : ''}${related.length ? `<section class="sec dist">
  <div class="wrap">
    <h2>${t.b.related}</h2>
    <ul class="rlinks">${related.map((r) => { const x = rmeta(r, lang); return `<li><a href="${home}${r.slug}/"><b>${x.from} → ${x.to}</b><span>≈ ${x.km} ${t.km} · ≈ ${dur(x.hours, lang)}</span>${I.arrow}</a></li>`; }).join('')}</ul>
    <div class="cta-row" style="margin-top:22px"><a class="btn btn--ghost" href="../"><span>${t.b.all}</span>${I.arrow}</a></div>
  </div>
</section>

` : ''}${bookSection(lang)}
${tail({ lang, base, home, book, payload: formPayload(t) })}`;
}

// ---------- 404 (served from any depth → root-absolute paths)
function notFound() {
  const base = '/';
  return `${head({ lang: 'en', url: SITE + '404.html', alts: [], base, title: 'Page not found — Somwang On Tour', desc: 'Page not found', ld: null, noindex: true })}
<main id="main" class="nf">
  <a class="brand" href="/" aria-label="Somwang On Tour">${MARK}<span>Somwang<small>On Tour</small></span></a>
  <p class="nf__code">404</p>
  ${LANGS.map(([l, p]) => `<div lang="${l}"><h1>${T[l].r.nfTitle}</h1><p>${T[l].r.nfText}</p><a class="btn btn--gold" href="/${p}">${T[l].r.nfBtn}</a></div>`).join('')}
  <a class="btn btn--wa" href="${wa(T.en.waText)}" target="_blank" rel="noopener">${I.wa}<span>WhatsApp ${PHONE_H}</span></a>
  <p><a href="mailto:${EMAIL}" style="color:inherit">${EMAIL}</a></p>
</main>
</body>
</html>`;
}

// ---------- files for search engines and AI assistants
const en = T.en;
const llms = `# Somwang On Tour — Mr. Som (private driver in Bangkok, Thailand)

> ${en.summary}

## Key facts
- Driver / owner: Sompob Promdee, known as Mr. Som
- Brand: Somwang On Tour. Also known as: SP Taxi Thailand, Chang Thai Transport (ช้างไทยทรานสปอร์ต), Mr. Somwang On Tour
- Based in: Bangkok, Thailand. Service area: all of Thailand
- Hours: 24 hours a day, 7 days a week
- Phone / WhatsApp: ${PHONE_H} — https://wa.me/${PHONE}
- Email: ${EMAIL}
- LINE: ${LINE}
- Facebook: ${FB}
- Guest photo gallery: ${SITE}guests/
- About the team and how guides are made: ${SITE}about/
- Leave a review: ${SITE}review/${TP_PAGE ? ` (Trustpilot: ${TP_PAGE})` : ''}
- Website: ${SITE} (English), ${SITE}ru/ (Russian), ${SITE}th/ (Thai)
- Airports served: Suvarnabhumi (BKK), Don Mueang (DMK), U-Tapao (UTP), others on request
- Pricing: a fixed price is agreed in chat before the trip; ask for a quote for your route

## Services
- Airport transfers to and from Bangkok airports
- Private intercity transfers from Bangkok to Pattaya, Hua Hin, Khao Yai and any province
- Car with a private driver by the day
- Day trips and tours (Ayutthaya, Kanchanaburi, floating markets, Khao Yai and more)

## Cars (each has its own page)
${CARS.cars.map((cr) => `- [${cr.en.h1}](${SITE}cars/${cr.slug}/): ${cr.en.lead}`).join('\n')}
- All cars compared: ${SITE}cars/

## Service standards
${en.chips.map((c) => `- ${c}`).join('\n')}
- Driver's name, car model and plate number are sent before the trip

## Cars
${en.fleet.map((f) => `- ${f.name} (${f.seats}): ${f.text}`).join('\n')}

## How to book
${en.steps.map(([a, b], n) => `${n + 1}. ${a}: ${b}`).join('\n')}

## Approximate drive times from central Bangkok
${MAP.places.filter((p) => p.id !== 'bangkok').sort((a, b) => a.km - b.km).map((p) => `- ${p.name.en}: about ${p.km} km, about ${p.hours} h. ${p.desc.en}`).join('\n')}
${ALLR.length ? `
## Route pages
${ALLR.map((r) => `- [${r.en.h1}](${SITE}${r.slug}/): ${r.en.intro}`).join('\n')}
` : ''}${POSTS.length ? `
## Blog articles
${POSTS.map((p) => `- [${p.en.title}](${SITE}blog/${p.slug}/): ${p.en.lead}`).join('\n')}
` : ''}
## FAQ
${en.faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}
`;
writeFileSync('llms.txt', llms);
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'bingbot', 'YandexBot', 'CCBot', 'meta-externalagent'];
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE}sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
const smUrl = (suffix, langs = LANGS) => langs.map(([, p]) => `<url><loc>${SITE + p + suffix}</loc><lastmod>${today}</lastmod>${langs.map(([l2, p2]) => `<xhtml:link rel="alternate" hreflang="${l2}" href="${SITE + p2 + suffix}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE + suffix}"/></url>`).join('\n');
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[smUrl(''), ...ALLR.map((r) => smUrl(r.slug + '/')), smUrl('about/'), smUrl('review/'), ...(CARS.cars.length ? [smUrl('cars/'), ...CARS.cars.map((cr) => smUrl('cars/' + cr.slug + '/'))] : []), ...(GUESTS.length ? [smUrl('guests/')] : []), ...(POSTS.length ? [smUrl('blog/'), ...POSTS.map((p) => smUrl('blog/' + p.slug + '/', LANGS.filter(([l]) => p[l])))] : [])].join('\n')}\n</urlset>\n`);
writeFileSync('.nojekyll', '');
writeFileSync('404.html', notFound());

for (const [lang, path] of LANGS) {
  if (path) mkdirSync(path, { recursive: true });
  const html = page(lang, path);
  writeFileSync(path + 'index.html', html);
  console.log(lang, (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB');
  mkdirSync(path + 'about', { recursive: true }); writeFileSync(path + 'about/index.html', aboutPage(lang, path));
  mkdirSync(path + 'review', { recursive: true }); writeFileSync(path + 'review/index.html', reviewPage(lang, path));
  if (GUESTS.length) { mkdirSync(path + 'guests', { recursive: true }); writeFileSync(path + 'guests/index.html', guestsPage(lang, path)); }
  if (POSTS.length) {
    mkdirSync(path + 'blog', { recursive: true });
    writeFileSync(path + 'blog/index.html', blogIndex(lang, path));
    for (const p of postsIn(lang)) { mkdirSync(path + 'blog/' + p.slug, { recursive: true }); writeFileSync(path + 'blog/' + p.slug + '/index.html', blogPost(lang, path, p)); }
  }
  if (CARS.cars.length && CARS.cars.every((cr) => cr[lang]) && CARS.hub[lang]) {
    mkdirSync(path + 'cars', { recursive: true });
    writeFileSync(path + 'cars/index.html', carsIndex(lang, path));
    for (const cr of CARS.cars) { mkdirSync(path + 'cars/' + cr.slug, { recursive: true }); writeFileSync(path + 'cars/' + cr.slug + '/index.html', carPage(lang, path, cr)); }
  }
  for (const r of ALLR) {
    mkdirSync(path + r.slug, { recursive: true });
    writeFileSync(path + r.slug + '/index.html', routePage(lang, path, r));
  }
}
console.log('routes:', ALLR.length, '× 3 languages; posts:', POSTS.length);
if (process.env.OG_MANIFEST) {
  const SUB = { en: 'Airport transfers · Pattaya · Hua Hin · Khao Yai · 24/7', ru: 'Трансферы · Паттайя · Хуахин · Кхао Яй · 24/7', th: 'รับส่งสนามบิน · พัทยา · หัวหิน · เขาใหญ่ · 24 ชม.' };
  const items = LANGS.map(([lang]) => ({ kind: 'home', lang, out: lang === 'en' ? 'img/og.jpg' : `img/og-${lang}.jpg`, kicker: T[lang].heroKicker, title: T[lang].heroTitle, sub: SUB[lang] }));
  for (const r of ALLR) for (const [lang] of LANGS) { const x = rmeta(r, lang), t = T[lang];
    items.push({ kind: 'route', lang, out: `img/og/${r.slug}-${lang}.jpg`, kicker: t.r.kicker, from: x.from.replace(/ \(.*\)$/, ''), to: x.to.replace(/ \(.*\)$/, ''), sub: `≈ ${x.km} ${t.km} · ≈ ${dur(x.hours, lang)} · 24/7`, photo: RPHOTO[x.photo] ? `img/route-${x.photo}-1400.webp` : '' }); }
  for (const p of POSTS) for (const [lang] of LANGS.filter(([l]) => p[l])) items.push({ kind: 'post', lang, out: `img/og/blog-${p.slug}-${lang}.jpg`, kicker: T[lang].b.kicker, title: p[lang].title, photo: `img/route-${pPhoto(p)}-1400.webp` });
  writeFileSync(process.env.OG_MANIFEST, JSON.stringify(items));
}
