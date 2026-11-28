#!/usr/bin/env node
/**
 * Build + validate the Nldam Stay guest guide.
 * Static site: index.html, assets/, i18n/, img/  ->  dist/
 * Run: npm run build          (validation + dist)
 *      node scripts/build.mjs --preview   (also writes a self-contained HTML)
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['ko', 'en', 'zh', 'ja'];
const IMG = ['img/hero.webp', 'img/room.webp', 'img/map-route.webp', 'img/video-frame.webp',
  'img/doorlock-out-closed.webp', 'img/doorlock-out-open.webp', 'img/doorlock-in.webp',
  'img/boiler-panel.webp', 'img/washer-panel.webp', 'img/dryer-panel.webp',
  'img/detergent-pod.webp', 'img/laundry-basket.webp',
  'img/space-dining.webp', 'img/space-bed1.webp', 'img/space-bed2.webp',
  'img/space-kitchen.webp', 'img/space-bath.webp', 'img/space-laundry.webp'];
const REQUIRED = [
  ['door code', '0055*'],
  ['wifi id', 'U+Net65A4'],
  ['wifi password', 'JAEA5#87B0'],
  ['naver link', 'https://naver.me/F0z97L6U'],
  ['video id', 'DlPpnHAGJdY'],
];

const fail = (msg) => { console.error('BUILD FAILED: ' + msg); process.exit(1); };

function compare(a, b, path = '', out = []) {
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (isObj(a) && isObj(b)) {
    for (const k of Object.keys(a)) {
      if (!(k in b)) out.push('missing key ' + path + '/' + k);
      else compare(a[k], b[k], path + '/' + k, out);
    }
    for (const k of Object.keys(b)) if (!(k in a)) out.push('extra key ' + path + '/' + k);
  } else if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) out.push(`list length ${path}: ${a.length} vs ${b.length}`);
    a.slice(0, Math.min(a.length, b.length)).forEach((v, i) => compare(v, b[i], `${path}[${i}]`, out));
  } else if (typeof a !== typeof b) {
    out.push(`type ${path}: ${typeof a} vs ${typeof b}`);
  } else if (typeof a === 'string' && !a.trim()) {
    out.push('empty string ' + path);
  }
  return out;
}

const countKeys = (n) => Array.isArray(n) ? n.reduce((s, v) => s + countKeys(v), 0)
  : (n && typeof n === 'object') ? Object.values(n).reduce((s, v) => s + countKeys(v), 0) : 1;

// 1. language files
const data = {};
for (const code of LANGS) {
  const p = join(ROOT, 'i18n', code + '.json');
  if (!existsSync(p)) fail('missing ' + p);
  data[code] = JSON.parse(readFileSync(p, 'utf8'));
}
for (const code of LANGS.slice(1)) {
  const problems = compare(data.ko, data[code]);
  if (problems.length) fail(`[${code}] ${problems.length} problem(s):\n  ` + problems.slice(0, 40).join('\n  '));
}
console.log(`i18n: ${LANGS.length} languages, structure identical (${countKeys(data.ko)} strings in ko)`);

// 2. content guards
const appJs = readFileSync(join(ROOT, 'assets', 'app.js'), 'utf8');
const all = JSON.stringify(data);
for (const [label, needle] of REQUIRED) {
  if (!appJs.includes(needle) && !all.includes(needle)) fail(`${label} (${needle}) missing from the app`);
}
if (all.includes('호스트에게 전화')) fail('the guide tells guests to phone the host');
for (const code of LANGS) {
  if (!data[code].nav || Object.keys(data[code].nav).length !== 5) fail(`[${code}] bottom nav must have 5 items`);
}
console.log('content: door code, Wi-Fi, Naver link, video id present; no host-phone-call guidance');

// 3. dist
const dist = join(ROOT, 'dist');
if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(ROOT, 'index.html'), join(dist, 'index.html'));
for (const f of ['assets', 'i18n', 'img']) cpSync(join(ROOT, f), join(dist, f), { recursive: true });
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow:\n');
writeFileSync(join(dist, '.nojekyll'), '');

// cache-busting: stamp css/js URLs in dist/index.html with their content hash
{
  const idx = join(dist, 'index.html');
  let html = readFileSync(idx, 'utf8');
  // every image gets its own content hash, exposed to asset() in app.js
  const imgver = {};
  for (const f of IMG) {
    if (!existsSync(join(dist, f))) fail('missing asset ' + f);
    imgver[f] = createHash('sha1').update(readFileSync(join(dist, f))).digest('hex').slice(0, 8);
  }
  const sortedImgver = Object.fromEntries(Object.keys(imgver).sort().map((k) => [k, imgver[k]]));
  html = html.replace('<script src="assets/app.js">',
    `<script>window.__IMGVER__=${JSON.stringify(sortedImgver)};</script>\n<script src="assets/app.js">`);
  for (const name of ['style.css', 'app.js']) {
    const digest = createHash('sha1').update(readFileSync(join(dist, 'assets', name))).digest('hex').slice(0, 8);
    html = html.split(`assets/${name}"`).join(`assets/${name}?v=${digest}"`);
  }
  const iver = createHash('sha1').update(LANGS.map((c) => readFileSync(join(dist, 'i18n', `${c}.json`))).reduce((a, b) => Buffer.concat([a, b]), Buffer.alloc(0))).digest('hex').slice(0, 8);
  html = html.split('<meta name="nd-ver" content="">').join(`<meta name="nd-ver" content="${iver}">`);
  writeFileSync(idx, html);
}
for (const f of IMG) if (!existsSync(join(dist, f))) fail('missing asset ' + f);

const files = readdirSync(dist, { recursive: true }).filter((f) => statSync(join(dist, f)).isFile());
const size = files.reduce((s, f) => s + statSync(join(dist, f)).size, 0);
console.log(`dist: ${files.length} files, ${(size / 1024).toFixed(1)} KB`);

// 4. optional self-contained preview
if (process.argv.includes('--preview')) {
  let html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  html = html.replace('<link rel="stylesheet" href="assets/style.css">',
    '<style>\n' + readFileSync(join(ROOT, 'assets', 'style.css'), 'utf8') + '\n</style>');
  const assets = {};
  for (const f of IMG) {
    assets[f] = 'data:image/webp;base64,' + readFileSync(join(ROOT, f)).toString('base64');
  }
  const boot = `<script>window.__INLINE_PREVIEW__=true;window.__ASSETS__=${JSON.stringify(assets)};` +
    `window.__I18N_DATA__=${JSON.stringify(data)};</script>\n<script>\n${appJs}\n</script>`;
  html = html.replace('<script src="assets/app.js"></script>', boot);
  mkdirSync(join(ROOT, '.preview'), { recursive: true });
  const out = join(ROOT, '.preview', 'neuldam-guide-preview.html');
  writeFileSync(out, html);
  console.log(`preview: ${out} (${(statSync(out).size / 1024).toFixed(1)} KB)`);
}

console.log('build ok');
