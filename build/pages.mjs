// Build step 5 for umairagroup.com: SEO landing pages (marine retrofit + equipment repair pages).
// Run by the website's gallery-loader.mjs after gallery.mjs and before seo.mjs (pinned commit + SHA-1 check).
// Uses the built /services/plc-automation page as the layout template (header, footer, styles),
// writes new pages into dist/, adds them to dist/sitemap.xml and links them from existing pages.
// Content: build/pages.json. The build fails if the template or a link target is missing.
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://www.umairagroup.com';
const DIST = path.resolve('dist');
const TODAY = new Date().toISOString().slice(0, 10);
const WA = '60194303737';
const { pages, hubs } = JSON.parse(fs.readFileSync('pages.json', 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = ([en, ms]) => `<span class="en">${esc(en)}</span><span class="bm" lang="ms">${esc(ms)}</span>`;
const pEn = (en, ms) => `<p class="en">${esc(en)}</p><p class="bm" lang="ms">${esc(ms)}</p>`;
const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const mail = (subj) => `mailto:info@umairagroup.com?subject=${encodeURIComponent(subj)}`;

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const byPath = {};
for (const f of walk(DIST)) {
  const m = fs.readFileSync(f, 'utf8').match(/<link rel="canonical" href="([^"]+)"/);
  if (m) byPath[m[1].replace(ORIGIN, '').replace(/\/$/, '') || '/'] = f;
}
const TEMPLATE_PATH = '/services/plc-automation';
if (!byPath[TEMPLATE_PATH]) throw new Error('pages: template page not found in dist');
const tplFile = byPath[TEMPLATE_PATH];
const tpl = fs.readFileSync(tplFile, 'utf8');
const ext = path.extname(tplFile) === '.html' && !tplFile.endsWith(`${path.sep}index.html`) ? 'file' : 'dir';
const outFile = (p) => (ext === 'file' ? path.join(DIST, `${p.slice(1)}.html`) : path.join(DIST, p.slice(1), 'index.html'));

function img(photo, sizes) {
  const base = `/img/gallery/${photo.id}`;
  const have = (s) => fs.existsSync(path.join(DIST, `${base}${s}.webp`));
  const set = [];
  if (have('-480w')) set.push(`${base}-480w.webp 480w`);
  if (have('-960w')) set.push(`${base}-960w.webp 960w`);
  set.push(`${base}.webp ${photo.w}w`);
  const src = have('-960w') ? `${base}-960w.webp` : `${base}.webp`;
  return `<img src="${src}" srcset="${set.join(', ')}" sizes="${sizes}" width="${photo.w}" height="${photo.h}" alt="${esc(photo.alt[0])}" data-alt-ms="${esc(photo.alt[1])}" loading="lazy" decoding="async">`;
}

function main(pg) {
  const msg = `Hi UG, ${pg.name[0]} enquiry`;
  const crumbs = [`<a href="/">${t(['Home', 'Utama'])}</a>`, ...pg.crumb.map((c) => `<a href="${c.href}">${t(c.name)}</a>`), `<span aria-current="page">${t(pg.name)}</span>`].join(' › ');
  const blocks = pg.sections.map((s) => {
    let body = '';
    if (s.text) body += pEn(s.text[0], s.text[1]);
    if (s.list) body += `<ul class="ticks">${s.list.map((li) => `<li>${t(li)}</li>`).join('')}</ul>`;
    if (s.steps) body += `<ol class="ticks">${s.steps.map((li) => `<li>${t(li)}</li>`).join('')}</ol>`;
    if (s.note) body += `<p class="note" style="margin-top:12px">${t(s.note)}</p>`;
    return `<div class="block"><h2>${t(s.h)}</h2>${body}</div>`;
  });
  const photos = pg.photos.length
    ? `<div class="block"><h2>${t(['From our work', 'Daripada kerja kami'])}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">${pg.photos
        .map((ph) => `<figure style="margin:0">${img(ph, '(max-width:640px) calc(100vw - 36px), 320px')}<figcaption class="note">${t(ph.cap)}</figcaption></figure>`)
        .join('')}</div><p class="note" style="margin-top:8px">${t(['Photos from Umaira Group jobs and workshop.', 'Foto daripada kerja dan bengkel Umaira Group.'])}</p></div>`
    : '';
  const faq = `<div class="block"><h2>${t(['Frequently asked questions', 'Soalan lazim'])}</h2>${pg.faq
    .map((f) => `<details style="margin:10px 0"><summary><strong>${t(f.q)}</strong></summary>${pEn(f.a[0], f.a[1])}</details>`)
    .join('')}</div>`;
  const brand = pg.brandNote
    ? `<p class="note">${t(['Brand names are trademarks of their respective owners and show equipment we work on; they do not indicate a partnership or OEM authorisation.', 'Nama jenama adalah tanda dagangan pemilik masing-masing dan menunjukkan peralatan yang kami kendalikan; ia tidak menunjukkan perkongsian atau kebenaran OEM.'])}</p>`
    : '';
  return `<main id="main">
<section class="hero page-hero"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb">${crumbs}</nav><div class="kicker" style="margin-top:14px">${t(pg.kicker)}</div><h1>${t(pg.h1)}</h1><p class="lead">${t(pg.lead)}</p><div class="btns"><a class="btn" href="/contact#quote">${t(['Request a quotation', 'Mohon sebut harga'])}</a><a class="btn ghost" href="${esc(wa(msg))}">WhatsApp</a></div></div></section>
<section class="sec"><div class="wrap svc-grid"><div>
${blocks.join('\n')}
${photos}
${faq}
${brand}
<div class="cta-band"><div><h2>${t(['Send us the fault details', 'Hantar butiran kerosakan'])}</h2><p>${t(['Send the model, nameplate photo and fault description. We reply with the next steps and a quotation.', 'Hantar model, gambar nameplate dan penerangan kerosakan. Kami akan membalas dengan langkah seterusnya dan sebut harga.'])}</p></div><div class="btns"><a class="btn" href="/contact#quote">${t(['Request a quotation', 'Mohon sebut harga'])}</a><a class="btn line" href="https://ug-repair-intake.vercel.app">${t(['Send an item for repair', 'Hantar barang untuk dibaiki'])}</a></div></div>
</div>
<aside class="side" aria-label="Enquiry">
<div class="box accent"><h3>${t(['Enquiry or quotation', 'Pertanyaan atau sebut harga'])}</h3><p class="note">${t(['Send the equipment details, nameplate photo and fault description.', 'Hantar butiran peralatan, gambar nameplate dan penerangan kerosakan.'])}</p><div style="display:grid;gap:10px"><a class="btn" href="${esc(mail(`${pg.name[0]} enquiry`))}">${t(['Email for quotation', 'Emel untuk sebut harga'])}</a><a class="btn line" href="${esc(wa(msg))}">WhatsApp 019 430 3737</a><a class="btn line" href="tel:+6056214591">${t(['Office', 'Pejabat'])} 05 621 4591</a></div></div>
<div class="box"><h3>${t(['Related', 'Berkaitan'])}</h3><ul class="ticks">${pg.related.map((r) => `<li><a href="${r.href}">${t(r.name)}</a></li>`).join('')}</ul></div>
</aside></div></section>
</main>`;
}

function head(pg) {
  const url = `${ORIGIN}${pg.path}`;
  const graph = [
    JSON.parse(tpl.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find((n) => n['@type'] === 'Organization'),
    { '@type': 'Service', name: pg.name[0], serviceType: pg.serviceType, description: pg.desc, url, image: pg.photos[0] ? `${ORIGIN}/img/gallery/${pg.photos[0].id}.webp` : undefined, provider: { '@id': `${ORIGIN}/#org` }, areaServed: { '@type': 'Country', name: 'Malaysia' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ name: 'Home', href: '/' }, ...pg.crumb.map((c) => ({ name: c.name[0], href: c.href })), { name: pg.name[0], href: pg.path }].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${ORIGIN}${c.href === '/' ? '/' : c.href}` })) },
    { '@type': 'FAQPage', mainEntity: pg.faq.map((f) => ({ '@type': 'Question', name: f.q[0], acceptedAnswer: { '@type': 'Answer', text: f.a[0] } })) },
  ];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  let h = tpl.slice(0, tpl.indexOf('</head>'));
  const rep = (re, val) => {
    if (!re.test(h)) throw new Error(`pages: template head pattern missing: ${re}`);
    h = h.replace(re, val);
  };
  rep(/<title>[^<]*<\/title>/, `<title>${esc(pg.title)}</title>`);
  rep(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(pg.desc)}">`);
  rep(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  rep(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(pg.title)}">`);
  rep(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(pg.desc)}">`);
  rep(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  rep(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(pg.title)}">`);
  rep(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(pg.desc)}">`);
  rep(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${ld}</script>`);
  return h;
}

// 1. write pages
for (const pg of pages) {
  if (pg.title.length > 60) throw new Error(`pages: title too long ${pg.path}`);
  if (pg.desc.length > 155) throw new Error(`pages: description too long ${pg.path}`);
  const before = tpl.slice(tpl.indexOf('</head>'), tpl.indexOf('<main'));
  const after = tpl.slice(tpl.indexOf('</main>') + 7);
  const html = head(pg) + before + main(pg) + after;
  const f = outFile(pg.path);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

// 2. link from existing pages: a block before the CTA band, and items in the "Related" box
let linked = 0;
for (const hub of hubs) {
  const f = byPath[hub.path];
  if (!f) throw new Error(`pages: hub page missing ${hub.path}`);
  let html = fs.readFileSync(f, 'utf8');
  const targets = pages.filter((p) => hub.links.includes(p.path));
  const block = `<div class="block"><h2>${t(hub.h)}</h2><ul class="ticks">${targets.map((p) => `<li><a href="${p.path}">${t(p.name)}</a></li>`).join('')}</ul></div>\n`;
  const i = html.indexOf('<div class="cta-band">');
  if (i > 0) { html = html.slice(0, i) + block + html.slice(i); linked++; }
  else {
    const j = html.indexOf('</main>');
    html = html.slice(0, j) + `<section class="sec"><div class="wrap">${block}</div></section>\n` + html.slice(j);
    linked++;
  }
  fs.writeFileSync(f, html);
}

// 3. sitemap
const smFile = path.join(DIST, 'sitemap.xml');
let sm = fs.readFileSync(smFile, 'utf8');
const add = pages.filter((p) => !sm.includes(`<loc>${ORIGIN}${p.path}</loc>`)).map((p) => `  <url><loc>${ORIGIN}${p.path}</loc><lastmod>${TODAY}</lastmod></url>\n`).join('');
sm = sm.replace('</urlset>', `${add}</urlset>`);
fs.writeFileSync(smFile, sm);

console.log(`pages: ${pages.length} pages written (${ext}), ${linked} hub pages linked, sitemap updated`);
