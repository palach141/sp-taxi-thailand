// Renders missing link-preview images (1200×630) for blog posts with headless Chrome.
// usage: node scripts/og-posts.mjs   (run from the project root)
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = resolve('.');
const work = mkdtempSync(join(tmpdir(), 'og-'));
const manifest = join(work, 'manifest.json');
execFileSync('node', ['build.mjs'], { env: { ...process.env, OG_MANIFEST: manifest }, stdio: 'ignore' });
const items = JSON.parse(readFileSync(manifest, 'utf8')).filter((i) => (i.kind === 'post' || i.kind === 'route') && !existsSync(i.out)).map((i) => (i.kind === 'route' ? { ...i, title: `${i.from} → ${i.to}` } : i));

const font = (name, range) => `@font-face{font-family:PF;font-weight:400 900;src:url(file://${ROOT}/fonts/${name}.woff2);unicode-range:${range}}`;
items.forEach((it, n) => {
  const html = `<!doctype html><meta charset="utf-8"><style>
${font('pf-latin', 'U+0000-00FF,U+2000-206F')}${font('pf-cyr', 'U+0400-045F')}
*{box-sizing:border-box}html,body{margin:0}
body{width:1200px;height:630px;color:#fff;font-family:-apple-system,"Helvetica Neue","Thonburi",sans-serif;position:relative;overflow:hidden;background:#0f2a23 url(file://${ROOT}/${it.photo}) center/cover}
body:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(15,42,35,.97) 0%,rgba(15,42,35,.92) 46%,rgba(15,42,35,.4) 80%,rgba(15,42,35,.2) 100%)}
.l{position:absolute;left:70px;top:58px;width:800px}
.brand{display:flex;align-items:center;gap:16px;font:700 32px/1 PF,Georgia,serif;margin-bottom:70px}
.brand i{width:60px;height:60px;border-radius:50%;background:#e3b04b;color:#0f2a23;display:grid;place-items:center;font:700 33px PF,Georgia,serif;font-style:normal}
.brand small{display:block;font:700 14px -apple-system,sans-serif;color:#e3b04b;letter-spacing:.2em;margin-top:6px}
.k{color:#e3b04b;font-weight:700;font-size:22px;margin:0 0 14px}
h1{font:700 ${it.title.length > 62 ? 46 : 54}px/1.14 ${it.lang === 'th' ? '"Sukhumvit Set","Thonburi",sans-serif' : 'PF,Georgia,serif'};margin:0 0 34px;letter-spacing:-.01em}
.c{display:inline-flex;background:#25d366;color:#05301a;font-weight:800;font-size:28px;padding:16px 30px;border-radius:999px}
</style><div class="l"><div class="brand"><i>S</i><span>Somwang<small>ON TOUR</small></span></div><p class="k">${it.kicker}</p><h1>${it.title}</h1><span class="c">somwangontour.vip</span></div>`;
  const page = join(work, `p${n}.html`);
  const png = join(work, `p${n}.png`);
  writeFileSync(page, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${png}`, `file://${page}`], { stdio: 'ignore' });
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '78', png, '--out', it.out], { stdio: 'ignore' });
});
rmSync(work, { recursive: true, force: true });
execFileSync('node', ['build.mjs'], { stdio: 'ignore' });
console.log('rendered', items.length);
