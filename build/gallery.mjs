// Post-build step: adds the bilingual Photo Gallery to the built site in ./dist
// Runs after build.mjs + enhance.mjs (see vercel.json buildCommand).
// Metadata source: gallery/gallery.json  ·  Images: gallery/img/*.webp
// - copies images to dist/img/gallery/ (stable public URLs)
// - writes the /gallery page from the built /projects page (same head, nav, footer, branding)
// - adds "Photo Gallery" to the Resources menu and footer on every page
// - adds /gallery with image entries to sitemap.xml
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const DIST = path.resolve('dist');
const SITE = 'https://www.umairagroup.com';
const IMG_URL = '/img/gallery/';
const SRC_IMG = path.resolve('gallery/img');
// merge by id / filename: the first entry wins, later duplicates are skipped
const items = [];
{
  const seen = new Set();
  for (const it of JSON.parse(fs.readFileSync('gallery/gallery.json', 'utf8'))) {
    if (seen.has(it.id) || seen.has(it.filename)) { console.warn(`gallery: duplicate skipped: ${it.id}`); continue; }
    seen.add(it.id); seen.add(it.filename); items.push(it);
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (en, bm) => (en === bm ? esc(en) : `<span class="en">${esc(en)}</span><span class="bm" lang="ms">${esc(bm)}</span>`);

// Category labels (EN, BM) and the related service page; order follows the site's division order
const CATS = [
  { key: 'Marine Engineering', slug: 'marine-engineering', bm: 'Kejuruteraan Marin',
    svc: ['/services/marine-offshore', 'Marine & Offshore Engineering', 'Kejuruteraan Marin & Luar Pesisir'] },
  { key: 'Industrial Automation', slug: 'industrial-automation', bm: 'Automasi Industri',
    svc: ['/services/plc-automation', 'Industrial Automation & PLC Systems', 'Automasi Industri & Sistem PLC'] },
  { key: 'Electrical & Instrumentation', slug: 'electrical-instrumentation', bm: 'Elektrik & Instrumentasi',
    svc: ['/services/electrical-instrumentation', 'Electrical & Instrumentation services', 'Servis Elektrik & Instrumentasi'] },
  { key: 'Electronic Repair', slug: 'electronic-repair', bm: 'Pembaikan Elektronik',
    svc: ['/electronic-repair', 'Electronic Repair Services', 'Servis Pembaikan Elektronik'] },
  { key: 'Technical Training', slug: 'technical-training', bm: 'Latihan Teknikal',
    svc: ['/training', 'Technical Training & registration', 'Latihan Teknikal & pendaftaran'] },
];
for (const it of items) {
  if (!CATS.find((c) => c.key === it.category)) {
    const slug = it.category.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    CATS.push({ key: it.category, slug, bm: it.category });
    console.warn(`gallery: no BM label for category "${it.category}", using English`);
  }
}

// ---------- 1. images ----------
// Downloaded from github.com/shahrizalshahdan/ug-website-assets (pinned commit), SHA-1 checked,
// same pattern as fetch-assets.mjs. The build fails if any file is missing or changed.
const COMMIT = '29ae0a7713869bfbd20734559b000d10153a7805';
const BASE = `https://raw.githubusercontent.com/shahrizalshahdan/ug-website-assets/${COMMIT}/img/gallery/`;
const FILES = {
  "alfons-haar-fuel-system-pressure-instrumentation-480w.webp": "7f92a40328abce3d11609fac095cfa1e0bec1cb4",
  "alfons-haar-fuel-system-pressure-instrumentation-960w.webp": "cc29463e5fafd72aebfeeb950a4235249dc43886",
  "alfons-haar-fuel-system-pressure-instrumentation.webp": "eb0d7ad98843c5bcbc048aacf2bbab1c11d90147",
  "automotive-ecu-repair-practical-training-480w.webp": "66cbdf0ab9bce0023d9bf30f37cf5e25c79d9be2",
  "automotive-ecu-repair-practical-training-960w.webp": "99d78aadd4b654d8dca85f63fa6ba8ce04d6716b",
  "automotive-ecu-repair-practical-training.webp": "73e3a38b3c7c02f96d884a1ccd21b9a7283d7621",
  "converteam-advanced-micro-controller-automation-panel-480w.webp": "ade5d4e785ac52f58ca8cf7e42ad4933d8ca7fcc",
  "converteam-advanced-micro-controller-automation-panel-960w.webp": "b1cdd14a39ae83ede8ed17ed54b50a825b84463c",
  "converteam-advanced-micro-controller-automation-panel.webp": "425218327bfb326370e1935c7a6ae3a607bb9e7c",
  "diesel-engine-fuel-injection-governor-480w.webp": "34956ecfbba15ac1eb3a928bdae84a4b650a9df1",
  "diesel-engine-fuel-injection-governor-960w.webp": "2ac526635060b348a401506197120eafee28162b",
  "diesel-engine-fuel-injection-governor.webp": "e1fc74e169f248af099b1ef5269e569e27f3a2ba",
  "ecu-electronic-module-workshop-diagnostics-480w.webp": "13f587083c6ec92b938e55363d939472ac0f4389",
  "ecu-electronic-module-workshop-diagnostics-960w.webp": "f9f796a3e5fa1443264ff57de17d416b3621ae00",
  "ecu-electronic-module-workshop-diagnostics.webp": "9dd85535113f0af4a88f9eab4ce9f861037a4ee4",
  "electronic-control-pcb-component-inspection-480w.webp": "127b908f177fd806d360bf7f76a4621f960f8f82",
  "electronic-control-pcb-component-inspection-960w.webp": "503d3c99715f1e186195113b0d0d27f935bf6514",
  "electronic-control-pcb-component-inspection.webp": "cf29ab8b4293ac992bb234ce7fae9733514590cc",
  "electronic-display-hmi-bench-inspection-480w.webp": "477ed3a35c0b0859b0be47b718d4bbaf54128372",
  "electronic-display-hmi-bench-inspection-960w.webp": "f2e67bdca61faf2044b7f80eeddd5dd7349f80e6",
  "electronic-display-hmi-bench-inspection.webp": "549ada7e8a4fabeb29cefbc80de1da7a45fe3944",
  "electronic-pcb-functional-bench-testing-480w.webp": "3dd545ce52fcc1d81bdfb789ea36a510ddbce42b",
  "electronic-pcb-functional-bench-testing-960w.webp": "060e43243542efae21ff5edc713bd53152a4b8c7",
  "electronic-pcb-functional-bench-testing.webp": "3311bddbcac7fc243823b6bb0ab05a44f70ebf79",
  "engine-ecu-connector-inspection-480w.webp": "ec22f98a255f700cd1d3fcc29bde295944cc8dff",
  "engine-ecu-connector-inspection-960w.webp": "a99bf07d251e5c93c0e0a7670578cfec457c63b5",
  "engine-ecu-connector-inspection.webp": "4586d5a3a571da33ce046eb7640b363c4dba5907",
  "engine-speed-relay-control-module-480w.webp": "fd95ac405f46c7bd0b42a29996ef101afb6be6cb",
  "engine-speed-relay-control-module-960w.webp": "67f584f4f663eafd5cda66845e5a810111f5d0c4",
  "engine-speed-relay-control-module.webp": "8e7bb0d250fa78b7cd87ccce81b4ea9225713bdf",
  "man-alphatronic-2000-marine-propulsion-control-480w.webp": "25ae01e7ae2133b8617ecb7bea93c7f8b102839c",
  "man-alphatronic-2000-marine-propulsion-control-960w.webp": "2cd19006e8bf2584054167d7e0a18bba80a99d08",
  "man-alphatronic-2000-marine-propulsion-control.webp": "ad0d9f373c44658724e86af4d03c7159c526457c",
  "mitsubishi-melsec-fx3ga-60mt-plc-480w.webp": "486577814717d2c4f7f6253227974fe314466773",
  "mitsubishi-melsec-fx3ga-60mt-plc-960w.webp": "1c2e9d2fe3e308ce2233423f99425dfc198de255",
  "mitsubishi-melsec-fx3ga-60mt-plc.webp": "f557462f95c696d9f2e15aab8820edeabe94f97a",
  "neptronic-tt380-actuator-electronic-board-480w.webp": "fe364bc03a0ff7d9e4bf439fdf4d3b623a8cbb34",
  "neptronic-tt380-actuator-electronic-board-960w.webp": "0b77f3ef75f29c7413e01a9d4487c61e457030ae",
  "neptronic-tt380-actuator-electronic-board.webp": "fae1c2c9c1a9b712050f1eb882cc48fc036ea8fa",
  "neptronic-tt380-actuator-pcb-capacitor-bank-480w.webp": "767b5f856d4b2bde3b66b3ea495526a6bb3a2e06",
  "neptronic-tt380-actuator-pcb-capacitor-bank-960w.webp": "f9b2f565213c2a2fd6b22424adb54d1d6b3299f4",
  "neptronic-tt380-actuator-pcb-capacitor-bank.webp": "ac05daf3e9a1e2a41b1183882b815d1b433ee050",
  "omicron-electrical-analyzer-testing-480w.webp": "20344310630e96410ab3effb7b6998d7f6ae00c3",
  "omicron-electrical-analyzer-testing-960w.webp": "87b75e9b55522ae7031b93cec4986441e70ce4c3",
  "omicron-electrical-analyzer-testing.webp": "1793104615b89f952e85b01564fbd5bad4f1b4b5",
  "port-crane-industrial-control-cabinet-480w.webp": "fabac21e185044af3fc2668ff43d1683ab598f7c",
  "port-crane-industrial-control-cabinet.webp": "c4c68decc3aacf34b88c9f9edd894d471f6123d9",
  "siemens-industrial-drive-control-panel-480w.webp": "8a54a543d21a17c2dc881e7fff7ff26f5b2f3bde",
  "siemens-industrial-drive-control-panel.webp": "20accca34c1c5ec8ae837e8d064c6b6626c0fb59",
  "siemens-plc-industrial-automation-panel-480w.webp": "b53fec5d700de71962547fb996b10fff3c33f378",
  "siemens-plc-industrial-automation-panel.webp": "a6d6387e66e7a85f63ad3dde00fb8ac2a1184ee7",
  "steyr-marine-diesel-engine-480w.webp": "f1b998fc9b29c9e988eaaa242c98b1ee60a9275a",
  "steyr-marine-diesel-engine-960w.webp": "a8271c11de23353b4d9f9dd209e524e3b57dbad1",
  "steyr-marine-diesel-engine.webp": "821ddb905efbebc0b8511562dd63106ad716f985",
  "steyr-marine-engine-valvetrain-timing-belt-480w.webp": "7aa9fd7ccc35890cb36f5e83e6f961a2da9db021",
  "steyr-marine-engine-valvetrain-timing-belt-960w.webp": "9ca96cdf1e40bb72dbdc08898e5ed154980849fe",
  "steyr-marine-engine-valvetrain-timing-belt.webp": "0e13b3e03cfb354cd3c6ec77247f904f3f0c353f"
};
fs.mkdirSync(SRC_IMG, { recursive: true });
for (const [name, sha] of Object.entries(FILES)) {
  const p = path.join(SRC_IMG, name);
  if (fs.existsSync(p) && createHash('sha1').update(fs.readFileSync(p)).digest('hex') === sha) continue;
  let buf;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(BASE + name);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
      break;
    } catch (e) {
      if (attempt === 3) throw new Error(`gallery: ${name}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  const got = createHash('sha1').update(buf).digest('hex');
  if (got !== sha) throw new Error(`gallery: ${name}: SHA-1 mismatch (${got})`);
  fs.writeFileSync(p, buf);
}
const OUT_IMG = path.join(DIST, 'img', 'gallery');
fs.mkdirSync(OUT_IMG, { recursive: true });
for (const f of Object.keys(FILES)) fs.copyFileSync(path.join(SRC_IMG, f), path.join(OUT_IMG, f));
for (const it of items) {
  if (!fs.existsSync(path.join(SRC_IMG, it.filename))) throw new Error(`gallery: missing image ${it.filename}`);
  const base = it.filename.replace(/\.webp$/, '');
  it.variants = [480, 960].filter((w) => w < it.width && fs.existsSync(path.join(SRC_IMG, `${base}-${w}w.webp`)))
    .map((w) => ({ url: `${IMG_URL}${base}-${w}w.webp`, w }));
  it.variants.push({ url: IMG_URL + it.filename, w: it.width });
  it.url = IMG_URL + it.filename;
}

// ---------- helpers for built pages ----------
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
function pageFile(name) {
  const a = path.join(DIST, `${name}.html`), b = path.join(DIST, name, 'index.html');
  if (fs.existsSync(a)) return { file: a, out: path.join(DIST, 'gallery.html') };
  if (fs.existsSync(b)) return { file: b, out: path.join(DIST, 'gallery', 'index.html') };
  throw new Error(`gallery: cannot find built page "${name}"`);
}
const NAV_LI = '<li><a href="/gallery"><span class="en">Photo Gallery</span><span class="bm" lang="ms">Galeri Foto</span></a></li>';
function addMenuLinks(html) {
  if (html.includes('href="/gallery"')) return html;
  // after every "Projects & Case Studies" list item (Resources menu + footer)
  return html.replace(/(<li><a href="\/projects"(?: aria-current="page")?>[\s\S]*?<\/a><\/li>)/g, `$1${NAV_LI}`);
}

// ---------- 2. gallery page ----------
const tpl = pageFile('projects');
let html = addMenuLinks(fs.readFileSync(tpl.file, 'utf8'));

const TITLE = 'Photo Gallery | Umaira Group Engineering';
const DESC = 'Photos of marine engines and propulsion controls, industrial automation panels, PLCs, electrical test equipment, electronic control boards and technical training from Umaira Group in Malaysia.';
const URL = `${SITE}/gallery`;
const setMeta = (h, attr, name, val) => h.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), `$1${esc(val)}$2`);
html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(TITLE)}</title>`);
html = setMeta(html, 'name', 'description', DESC);
html = setMeta(html, 'property', 'og:title', TITLE);
html = setMeta(html, 'property', 'og:description', DESC);
html = setMeta(html, 'property', 'og:url', URL);
html = setMeta(html, 'name', 'twitter:title', TITLE);
html = setMeta(html, 'name', 'twitter:description', DESC);
html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${URL}$2`);
// current page in the menu
html = html.replace('<a href="/projects" aria-current="page">', '<a href="/projects">')
  .replace('<a href="/gallery">', '<a href="/gallery" aria-current="page">');

// structured data: breadcrumb + ImageGallery
html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, json) => {
  let data;
  try { data = JSON.parse(json); } catch { return m; }
  const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data];
  const orgId = (graph.find((g) => g['@type'] === 'Organization') || {})['@id'];
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: 'Photo Gallery', item: URL } ] };
  const gallery = {
    '@type': 'ImageGallery', '@id': `${URL}#gallery`, url: URL, name: 'Photo Gallery', description: DESC, inLanguage: ['en', 'ms'],
    ...(orgId ? { publisher: { '@id': orgId } } : {}),
    image: items.map((it) => ({
      '@type': 'ImageObject', contentUrl: SITE + it.url, url: `${URL}#${it.id}`,
      thumbnailUrl: SITE + it.variants[0].url, name: it.en.title, caption: it.en.caption, description: it.en.alt,
      width: it.width, height: it.height, encodingFormat: 'image/webp', inLanguage: 'en',
      ...((CATS.find((c) => c.key === it.category) || {}).svc ? { about: { '@type': 'Service', name: CATS.find((c) => c.key === it.category).svc[1], url: SITE + CATS.find((c) => c.key === it.category).svc[0] } } : {}),
      ...(orgId ? { creditText: 'Umaira Group', copyrightHolder: { '@id': orgId } } : {}),
    })),
  };
  const next = graph.filter((g) => g['@type'] !== 'BreadcrumbList');
  next.push(crumbs, gallery);
  const out = Array.isArray(data['@graph']) ? { ...data, '@graph': next } : { '@context': 'https://schema.org', '@graph': next };
  return `<script type="application/ld+json">${JSON.stringify(out).replace(/</g, '\\u003c')}</script>`;
});

// main content
const SIZES = '(max-width:640px) calc(100vw - 36px), (max-width:980px) 46vw, 280px';
let n = 0;
const figure = (it) => {
  const i = n++;
  const eager = i < 4;
  const src = (it.variants.find((v) => v.w === 960) || it.variants[it.variants.length - 1]).url;
  const srcset = it.variants.map((v) => `${v.url} ${v.w}w`).join(', ');
  return `<figure class="gitem" id="${esc(it.id)}"><a class="gl" href="${esc(it.url)}" data-w="${it.width}" data-h="${it.height}">`
    + `<img src="${esc(src)}" srcset="${esc(srcset)}" sizes="${SIZES}" width="${it.width}" height="${it.height}" alt="${esc(it.en.alt)}" data-alt-ms="${esc(it.ms.alt)}"`
    + (eager ? (i === 0 ? ' fetchpriority="high"' : '') : ' loading="lazy"') + ' decoding="async">'
    + `<span class="vh"><span class="en">Open larger image</span><span class="bm" lang="ms">Buka imej lebih besar</span></span></a>`
    + `<figcaption><b class="gt">${t(it.en.title, it.ms.title)}</b><span class="gc">${t(it.en.caption, it.ms.caption)}</span></figcaption></figure>`;
};
const used = CATS.filter((c) => items.some((it) => it.category === c.key));
const filters = [`<button type="button" data-cat="all" aria-pressed="true">${t('All', 'Semua')} <span class="cnt">${items.length}</span></button>`]
  .concat(used.map((c) => `<button type="button" data-cat="${c.slug}" aria-pressed="false">${t(c.key, c.bm)} <span class="cnt">${items.filter((it) => it.category === c.key).length}</span></button>`))
  .join('');
const svcLink = (c) => (c.svc ? `<a class="more gsvc" href="${c.svc[0]}">${t('Related service:', 'Servis berkaitan:')} ${t(c.svc[1], c.svc[2])} →</a>` : '');
const sections = used.map((c) => `<section class="gcat" id="${c.slug}" data-cat="${c.slug}" aria-labelledby="h-${c.slug}"><div class="ghead"><h2 id="h-${c.slug}">${t(c.key, c.bm)}</h2>${svcLink(c)}</div><div class="ggrid">${items.filter((it) => it.category === c.key).map(figure).join('')}</div></section>`).join('\n');

const MAIN = `<main id="main">
<section class="hero page-hero"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="/">${t('Home', 'Utama')}</a> › <span aria-current="page">${t('Photo Gallery', 'Galeri Foto')}</span></nav><div class="kicker" style="margin-top:14px">${t('Resources', 'Sumber')}</div><h1>${t('Photo Gallery', 'Galeri Foto')}</h1><p class="lead">${t('Equipment our teams work on across marine engineering, industrial automation, electrical and instrumentation, electronic repair and technical training. Client and site names are withheld.', 'Peralatan yang dikendalikan oleh pasukan kami dalam kejuruteraan marin, automasi industri, elektrik dan instrumentasi, pembaikan elektronik serta latihan teknikal. Nama pelanggan dan lokasi tidak didedahkan.')}</p></div></section>
<section class="sec"><div class="wrap">
<div class="gfilter" role="group" aria-label="Filter photos by category / Tapis foto mengikut kategori">${filters}</div>
<p class="gstatus note" role="status" aria-live="polite"></p>
${sections}
<div style="margin-top:40px"><div class="cta-band"><div><h2>${t('Need support for similar equipment?', 'Perlukan sokongan untuk peralatan seperti ini?')}</h2><p>${t('Tell us about the equipment and the fault. We reply with the next steps and a quotation.', 'Beritahu kami tentang peralatan dan kerosakan. Kami akan membalas dengan langkah seterusnya dan sebut harga.')}</p></div><div class="btns"><a class="btn" href="/contact#quote">${t('Request a quotation', 'Mohon sebut harga')}</a><a class="btn line" href="/projects">${t('Projects & case studies', 'Projek & kajian kes')}</a></div></div></div>
</div></section>
<dialog class="lb" id="lb" aria-labelledby="lb-t">
<div class="lb-in"><div class="lb-fig"><img id="lb-img" alt="" decoding="async"></div>
<div class="lb-bar"><div class="lb-txt"><b id="lb-t"></b><span id="lb-c"></span><a id="lb-s" class="lb-svc" href="/gallery"></a><small id="lb-n"></small></div>
<div class="lb-btns"><button type="button" class="lb-prev"><span aria-hidden="true">‹</span><span class="vh">${t('Previous photo', 'Foto sebelumnya')}</span></button><button type="button" class="lb-next"><span aria-hidden="true">›</span><span class="vh">${t('Next photo', 'Foto seterusnya')}</span></button><button type="button" class="lb-close"><span aria-hidden="true">✕</span><span class="vh">${t('Close', 'Tutup')}</span></button></div></div></div>
</dialog>
</main>`;
html = html.replace(/<main id="main">[\s\S]*?<\/main>/, MAIN);

const CSS = `<style>
.vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.gfilter{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.gfilter button{border:1px solid var(--line);background:#fff;border-radius:20px;padding:8px 16px;min-height:42px;font:600 14px/1.2 inherit;font-family:inherit;color:var(--navy);cursor:pointer}
.gfilter button:hover{border-color:var(--navy)}
.gfilter button[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.gfilter .cnt{display:inline-block;margin-left:4px;font-size:12px;opacity:.75}
.gstatus{margin:6px 0 26px;min-height:1.4em}
.gcat{margin-bottom:44px}.gcat[hidden]{display:none}
.ghead{display:flex;justify-content:space-between;align-items:baseline;gap:6px 20px;flex-wrap:wrap;padding-bottom:10px;border-bottom:2px solid var(--line);margin-bottom:20px}
.gcat h2{font-size:clamp(21px,2.2vw,26px);margin:0}
.gsvc{font-size:14.5px}
.lb-svc{color:#ffb3b8;font-weight:700;text-decoration:none;justify-self:start;padding:2px 0}.lb-svc:hover{text-decoration:underline}
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:22px;align-items:start}
.gitem{margin:0;background:#fff;border:1px solid var(--line);border-radius:6px;overflow:hidden;display:flex;flex-direction:column}
.gl{display:block;position:relative;aspect-ratio:3/4;background:var(--navy-d);cursor:zoom-in}
.gl img{width:100%;height:100%;object-fit:contain;display:block;transition:transform .25s}
.gl:hover img{transform:scale(1.02)}
.gitem figcaption{padding:14px 16px 16px;margin:0;font-size:14px;color:var(--muted);display:grid;gap:4px}
.gitem .gt{color:var(--navy);font-size:15.5px;line-height:1.3}
.lb{border:0;padding:0;background:#0b1622;color:#e6edf4;border-radius:8px;width:min(96vw,1100px);max-width:96vw;max-height:96vh;overflow:hidden}
.lb::backdrop{background:#000000d9}
.lb-in{display:flex;flex-direction:column;max-height:96vh}
.lb-fig{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#050c14}
.lb-fig img{max-width:100%;max-height:calc(96vh - 120px);width:auto;height:auto;object-fit:contain;display:block}
.lb-bar{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:12px 16px;flex-wrap:wrap}
.lb-txt{display:grid;gap:2px;font-size:14px;flex:1 1 300px}
.lb-txt b{color:#fff;font-size:16px}.lb-txt small{color:#9fb0c2}
.lb-btns{display:flex;gap:8px}
.lb-btns button{width:46px;height:46px;border-radius:50%;border:1px solid #ffffff40;background:#ffffff14;color:#fff;font-size:24px;line-height:1;cursor:pointer}
.lb-btns button:hover{background:#ffffff2e}
@media(max-width:640px){.ggrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gitem figcaption{padding:10px 10px 12px;font-size:13px}.gitem .gt{font-size:14px}}
@media(max-width:380px){.ggrid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.gl img{transition:none}}
</style>`;

const JS = `<script>
(function(){
var d=document,h=d.documentElement,links=[].slice.call(d.querySelectorAll('.gl')),btns=[].slice.call(d.querySelectorAll('.gfilter button')),secs=[].slice.call(d.querySelectorAll('.gcat')),st=d.querySelector('.gstatus');
function ms(){return h.classList.contains('ms')}
function visible(){return links.filter(function(a){return !a.closest('.gcat').hidden})}
function status(){var n=visible().length;if(st)st.textContent=ms()?('Memaparkan '+n+' foto'):('Showing '+n+' photo'+(n===1?'':'s'))}
function alts(){var m=ms();d.querySelectorAll('img[data-alt-ms]').forEach(function(i){if(!i.dataset.altEn)i.dataset.altEn=i.alt;i.alt=m?i.dataset.altMs:i.dataset.altEn});status()}
function filter(cat,push){btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cat===cat?'true':'false')});secs.forEach(function(s){s.hidden=!(cat==='all'||s.dataset.cat===cat)});status();
 if(push){try{history.replaceState(null,'',cat==='all'?location.pathname+location.search:location.pathname+location.search+'#'+cat)}catch(e){}}}
btns.forEach(function(b){b.addEventListener('click',function(){filter(b.dataset.cat,true)})});
var hc=location.hash.slice(1);if(hc&&btns.some(function(b){return b.dataset.cat===hc}))filter(hc,false);else status();
new MutationObserver(alts).observe(h,{attributes:true,attributeFilter:['class']});alts();
var dlg=d.getElementById('lb');if(!dlg||typeof dlg.showModal!=='function')return;
var img=d.getElementById('lb-img'),lt=d.getElementById('lb-t'),lc=d.getElementById('lb-c'),ln=d.getElementById('lb-n'),ls=d.getElementById('lb-s'),cur=null,last=null;
function show(a){cur=a;var t=a.querySelector('img'),f=a.parentNode.querySelector('figcaption'),v=visible(),i=v.indexOf(a);
 img.removeAttribute('src');img.width=+a.dataset.w;img.height=+a.dataset.h;img.src=a.getAttribute('href');img.alt=t.alt;
 lt.innerHTML=f.querySelector('.gt').innerHTML;lc.innerHTML=f.querySelector('.gc').innerHTML;var s=a.closest('.gcat').querySelector('.gsvc');ls.hidden=!s;if(s){ls.href=s.getAttribute('href');ls.innerHTML=s.innerHTML}ln.textContent=(i+1)+' / '+v.length;
 var one=v.length<2;dlg.querySelector('.lb-prev').hidden=one;dlg.querySelector('.lb-next').hidden=one}
function step(k){var v=visible(),i=v.indexOf(cur);show(v[(i+k+v.length)%v.length])}
links.forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();last=a;show(a);dlg.showModal();dlg.querySelector('.lb-close').focus()})});
dlg.querySelector('.lb-prev').addEventListener('click',function(){step(-1)});
dlg.querySelector('.lb-next').addEventListener('click',function(){step(1)});
dlg.querySelector('.lb-close').addEventListener('click',function(){dlg.close()});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
dlg.addEventListener('close',function(){img.removeAttribute('src');if(last)last.focus()});
})();
</script>`;
html = html.replace('</head>', `${CSS}\n</head>`).replace('</body>', `${JS}\n</body>`);
fs.mkdirSync(path.dirname(tpl.out), { recursive: true });
fs.writeFileSync(tpl.out, html);

// ---------- 3. menu + footer link on every page ----------
let touched = 0;
for (const f of walk(DIST)) {
  if (f === tpl.out) continue;
  const s = fs.readFileSync(f, 'utf8'), u = addMenuLinks(s);
  if (u !== s) { fs.writeFileSync(f, u); touched++; }
}

// ---------- 4. sitemap ----------
const sm = path.join(DIST, 'sitemap.xml');
if (fs.existsSync(sm)) {
  let x = fs.readFileSync(sm, 'utf8');
  if (!x.includes(`<loc>${URL}</loc>`)) {
    if (!x.includes('xmlns:image')) x = x.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    const lastmod = (x.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || new Date().toISOString().slice(0, 10);
    const entry = `  <url><loc>${URL}</loc><lastmod>${lastmod}</lastmod>\n${items.map((it) => `    <image:image><image:loc>${SITE}${it.url}</image:loc></image:image>`).join('\n')}\n  </url>\n`;
    const anchor = x.indexOf(`<loc>${SITE}/projects</loc>`);
    if (anchor > -1) { const end = x.indexOf('</url>', anchor) + '</url>'.length; x = x.slice(0, end) + '\n' + entry.replace(/\n$/, '') + x.slice(end); }
    else x = x.replace('</urlset>', `${entry}</urlset>`);
    fs.writeFileSync(sm, x);
  }
} else console.warn('gallery: dist/sitemap.xml not found');

console.log(`gallery: ${items.length} photos → ${path.relative(DIST, tpl.out)}; menu link added to ${touched} pages`);
