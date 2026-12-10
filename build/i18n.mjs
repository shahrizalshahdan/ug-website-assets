// Last build step for umairagroup.com: Bahasa Malaysia pages at /ms/... (after seo.mjs).
// The built pages carry both languages (span/p class="en" / class="bm"). For every indexable page this step:
// - writes /ms<path> with only the BM text, lang="ms", BM <title>/description, BM alt text, links to /ms pages
// - strips the BM text from the English page, so each URL holds one language
// - adds hreflang (en, ms, x-default) to both, and both URLs to sitemap.xml with xhtml:link alternates
// - EN/BM buttons switch between the two URLs (choice kept in localStorage 'ug-lang')
// Pages that are noindex (404, unfinished pages) are left bilingual as before.
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://www.umairagroup.com';
const DIST = path.resolve('dist');
const msPath = (p) => (p === '/' ? '/ms' : `/ms${p}`);

// BM title (<= 60) and description (<= 155) per page
const MS = {
  '/': ['Umaira Group | Kejuruteraan & MRO, Pembaikan & Latihan', 'Umaira Group: kejuruteraan & MRO untuk marin, luar pesisir dan industri, pembaikan elektronik, bengkel automotif dan latihan teknikal di Perak.'],
  '/about': ['Tentang Kami | Umaira Group, Kejuruteraan & MRO Perak', 'Umaira Syahmi Resources Group Sdn Bhd: kejuruteraan & MRO, pembaikan elektronik, Umaira Garage dan latihan teknikal. HQ Teluk Intan, cawangan Seri Manjung.'],
  '/automotive': ['Bengkel Kereta Teluk Intan & Seri Manjung | Umaira Group', 'Umaira Garage, Teluk Intan & Seri Manjung: servis dan baiki kereta, diagnostik elektrik, aircond, servis hibrid dan EV. Tempah melalui WhatsApp.'],
  '/contact': ['Hubungi Kami & Mohon Sebut Harga | Umaira Group, Perak', 'Mohon sebut harga daripada Umaira Group: HQ Teluk Intan, cawangan Seri Manjung, Perak. Pejabat 05 621 4591, teknikal 019 430 3737, info@umairagroup.com.'],
  '/electronic-repair': ['Baiki ECU, PCB, PLC & VFD Malaysia | Umaira Group', 'Pembaikan tahap komponen ECU dan TCM kereta, modul marin, PCB industri, PLC, HMI, VFD, AVR dan bekalan kuasa. Hantar papan anda secara dalam talian.'],
  '/gallery': ['Galeri Foto | Umaira Group', 'Foto sebenar: automasi marin, diagnostik boiler dan enjin, panel PLC, instrumentasi, rewinding motor dan pembaikan elektronik. Umaira Group, Malaysia.'],
  '/projects': ['Projek & Kajian Kes | Umaira Group', 'Kerja kejuruteraan, penyelenggaraan dan pembaikan terkini oleh Umaira Group untuk pelanggan marin, industri dan automotif di Malaysia.'],
  '/services': ['Servis Kejuruteraan & MRO | Umaira Group Malaysia', 'Kejuruteraan & MRO: marin & luar pesisir, automasi PLC, rewinding motor & alternator, pemantauan keadaan, E&I, ujian dan pentauliahan, sokongan di tapak.'],
  '/tools': ['Alat Kejuruteraan | Umaira Group', 'Alat dalam talian percuma daripada UG: borang permohonan pembaikan, simulator crank dan cam ECU, kalkulator aliran udara VE, data gas aircond, Tools Hub.'],
  '/training': ['Latihan Teknikal: ECU, CAN Bus & PLC | Umaira Group', 'Latihan amali pembaikan elektronik automotif dan industri, diagnostik ECU, oscilloscope, CAN bus dan PLC. Tahap 1-3 dan korporat, Teluk Intan.'],
  '/services/marine-offshore': ['Kejuruteraan Marin & Luar Pesisir Malaysia | Umaira Group', 'Automasi marin, power management, kawalan AVR dan generator, steering gear, kawalan propulsi CPP dan sistem alarm. Troubleshooting dan pentauliahan.'],
  '/services/plc-automation': ['Automasi Industri & Troubleshooting PLC | Umaira Group', 'Troubleshooting PLC, konfigurasi dan tetapan komunikasi, tetapan HMI dan VFD, serta mengesan kerosakan panel kawalan untuk kilang dan kapal di Malaysia.'],
  '/services/motor-alternator-rewinding': ['Rewinding Motor & Alternator Perak | Umaira Group', 'Rewinding motor dan alternator, pembaikan stator, ujian penebatan dan rewinding di tapak untuk mesin marin, industri dan genset di Perak, Malaysia.'],
  '/services/condition-monitoring': ['Analisis Getaran & Pemantauan Keadaan | Umaira Group', 'Analisis getaran, pengimejan terma, penjajaran aci, pemantauan bearing, penilaian keadaan elektrik dan pemantauan kualiti kuasa di Malaysia.'],
  '/services/electrical-instrumentation': ['Servis Elektrik & Instrumentasi (E&I) | Umaira Group', 'Troubleshooting E&I, mengesan kerosakan litar kawalan motor, ujian sensor dan transmitter serta loop check instrumen untuk kilang dan kapal di Malaysia.'],
  '/services/marine-retrofit': ['Retrofit Sistem Kawalan Marin Malaysia | Umaira Group', 'Retrofit dan naik taraf sistem kawalan marin yang lama: steering gear, PLC dan panel kawalan, pemantauan alarm dan thruster. HAT, SAT dan pentauliahan.'],
  '/services/marine-boiler-burner-management': ['Pembaikan Sistem Burner Dandang Marin | Umaira Group', 'Troubleshooting sistem pengurusan burner dandang marin: burner gagal hidup, trip flame failure, lockout interlock dan kerosakan panel kawalan.'],
  '/electronic-repair/avr-governor-repair': ['Pembaikan AVR Generator & Governor | Umaira Group', 'Pembaikan dan ujian AVR generator, governor enjin, pengawal kelajuan dan speed relay untuk genset marin, industri dan siap sedia di Malaysia.'],
  '/electronic-repair/marine-engine-ecm-repair': ['Pembaikan ECM & Modul Kawalan Enjin Marin | Umaira Group', 'Diagnosis dan pembaikan ECM dan modul kawalan enjin marin dan genset: tidak hidup, tiada komunikasi, output rosak. Unit lama turut disokong.'],
  '/electronic-repair/marine-propulsion-control-repair': ['Pembaikan Kawalan Propulsi Marin | Umaira Group', 'Troubleshooting dan pembaikan sistem kawalan propulsi dan CPP marin, termasuk MAN Alphatronic 2000, panel kawalan dan modul elektronik.'],
  '/electronic-repair/mitsubishi-plc-repair': ['Pembaikan PLC Mitsubishi MELSEC Malaysia | Umaira Group', 'Pembaikan dan troubleshooting PLC Mitsubishi Electric MELSEC FX: tidak hidup, LED error, output rosak dan masalah komunikasi. Di bengkel dan di tapak.'],
  '/electronic-repair/siemens-plc-repair': ['Pembaikan PLC S7 & Drive Siemens Malaysia | Umaira Group', 'Pembaikan dan troubleshooting PLC Siemens S7-200, S7-300 dan S7 lebih baharu serta panel drive Siemens untuk kilang dan kapal. Di bengkel dan di tapak.'],
  '/electronic-repair/car-ecu-repair': ['Baiki ECU & TCM Kereta Malaysia | Umaira Group', 'Pembaikan tahap komponen ECU enjin dan TCM transmisi kereta di Teluk Intan, Perak. Hantar ECU anda dari seluruh Malaysia melalui borang dalam talian.'],
  '/electronic-repair/vfd-drive-repair': ['Baiki VFD & Inverter Drive Malaysia | Umaira Group', 'Pembaikan papan kawalan dan papan kuasa VFD dan inverter, serta troubleshooting dan tetapan parameter drive di tapak untuk kilang dan kapal di Malaysia.'],
  '/electronic-repair/hmi-repair': ['Baiki HMI & Panel Sentuh Malaysia | Umaira Group', 'Pembaikan HMI panel sentuh dan panel operator: skrin kosong, sentuhan tidak berfungsi, masalah boot atau komunikasi. Di bengkel dan sokongan di tapak.'],
  '/electronic-repair/power-supply-repair': ['Baiki Bekalan Kuasa & SMPS Malaysia | Umaira Group', 'Pembaikan tahap komponen bekalan kuasa switch-mode dan linear serta papan kuasa daripada peralatan industri, marin dan kawalan. Hantar unit dalam talian.'],
};
for (const [k, [ti, de]] of Object.entries(MS)) {
  if (ti.length > 60) throw new Error(`i18n: BM title too long ${k} (${ti.length})`);
  if (de.length > 155) throw new Error(`i18n: BM description too long ${k} (${de.length})`);
}

const escA = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unA = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

// remove every element whose class attribute is exactly `cls` (with its content), balancing same-name tags
function strip(html, cls) {
  const open = new RegExp(`<([a-zA-Z][a-zA-Z0-9]*)\\s+class="${cls}"[^>]*>`, 'g');
  let out = '', i = 0, m, n = 0;
  open.lastIndex = 0;
  while ((m = open.exec(html))) {
    const tag = m[1].toLowerCase();
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    re.lastIndex = m.index + m[0].length;
    let depth = 1, end = -1, x;
    while ((x = re.exec(html))) {
      if (x[1]) depth--; else if (!x[0].endsWith('/>')) depth++;
      if (depth === 0) { end = x.index + x[0].length; break; }
    }
    if (end < 0) throw new Error(`i18n: unbalanced <${tag} class="${cls}">`);
    out += html.slice(i, m.index);
    i = end; n++;
    open.lastIndex = end;
  }
  return [out + html.slice(i), n];
}

const HEAD_SCRIPT = /<script>\(function\(\)\{try\{var q=new URLSearchParams\(location\.search\)\.get\('lang'\)[\s\S]*?<\/script>/;
const switchJs = (target, lang) => `<script>document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-lang]');if(!b)return;var l=b.getAttribute('data-lang');if(l==='${lang}')return;e.preventDefault();e.stopImmediatePropagation();try{localStorage.setItem('ug-lang',l)}catch(x){}location.href=${JSON.stringify(target)}+location.hash},true);</script>`;
const hreflang = (p) => `<link rel="alternate" hreflang="en" href="${ORIGIN}${p}"><link rel="alternate" hreflang="ms" href="${ORIGIN}${msPath(p)}"><link rel="alternate" hreflang="x-default" href="${ORIGIN}${p}">`;
const setMeta = (h, attr, name, val) => {
  const re = new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`);
  return re.test(h) ? h.replace(re, `$1${escA(val)}$2`) : h;
};

// indexable pages
const pages = {};
for (const f of walk(DIST)) {
  if (f.startsWith(path.join(DIST, 'ms') + path.sep)) continue;
  const h = fs.readFileSync(f, 'utf8');
  if (/<meta name="robots" content="[^"]*noindex/.test(h)) continue;
  const c = h.match(/<link rel="canonical" href="([^"]+)"/);
  if (!c) continue;
  pages[unA(c[1]).replace(ORIGIN, '').replace(/\/$/, '') || '/'] = f;
}
const missing = Object.keys(pages).filter((p) => !MS[p]);
if (missing.length) throw new Error(`i18n: no BM title/description for ${missing.join(', ')}`);

const toMs = (href) => {
  const m = href.match(/^(\/[^#?]*)([?#].*)?$/);
  if (!m || href.startsWith('//')) return href;
  const base = m[1].replace(/\/$/, '') || '/';
  return pages[base] ? msPath(base) + (m[2] || '') : href;
};

let stripped = 0;
for (const [p, file] of Object.entries(pages)) {
  const src = fs.readFileSync(file, 'utf8');
  if (!HEAD_SCRIPT.test(src)) throw new Error(`i18n: language script not found on ${p}`);
  const msUrl = `${ORIGIN}${msPath(p)}`;

  // ---- English page ----
  let [en, nb] = strip(src, 'bm');
  stripped += nb;
  en = en.replace(HEAD_SCRIPT, `<script>(function(){try{var q=new URLSearchParams(location.search).get('lang'),l=q||localStorage.getItem('ug-lang');if(q)localStorage.setItem('ug-lang',q);if(l==='ms')location.replace(${JSON.stringify(msPath(p))}+location.hash)}catch(e){}})()</script>`);
  en = en.replace(/(<link rel="canonical" href="[^"]*">)/, `$1${hreflang(p)}`);
  en = en.replace('</body>', `${switchJs(msPath(p), 'en')}\n</body>`);

  // ---- BM page ----
  let [ms] = strip(src, 'en');
  const [ti, de] = MS[p];
  ms = ms.replace(/<html lang="en"[^>]*>/, '<html lang="ms" class="ms">');
  if (!ms.includes('<html lang="ms" class="ms">')) throw new Error(`i18n: <html> tag not found on ${p}`);
  ms = ms.replace(HEAD_SCRIPT, `<script>(function(){try{if(new URLSearchParams(location.search).get('lang')==='en'){localStorage.setItem('ug-lang','en');location.replace(${JSON.stringify(p)}+location.hash);return}localStorage.setItem('ug-lang','ms')}catch(e){}})()</script>`);
  ms = ms.replace(/<title>[\s\S]*?<\/title>/, `<title>${escA(ti)}</title>`);
  ms = setMeta(ms, 'name', 'description', de);
  ms = setMeta(ms, 'property', 'og:title', ti);
  ms = setMeta(ms, 'property', 'og:description', de);
  ms = setMeta(ms, 'property', 'og:url', msUrl);
  ms = setMeta(ms, 'property', 'og:locale', 'ms_MY');
  ms = setMeta(ms, 'property', 'og:locale:alternate', 'en_MY');
  ms = setMeta(ms, 'name', 'twitter:title', ti);
  ms = setMeta(ms, 'name', 'twitter:description', de);
  ms = ms.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${msUrl}">${hreflang(p)}`);
  // BM alt text
  ms = ms.replace(/<img\b[^>]*>/g, (tag) => {
    const a = tag.match(/\bdata-alt-ms="([^"]*)"/);
    return a ? tag.replace(/\balt="[^"]*"/, `alt="${a[1]}"`) : tag;
  });
  // internal links to BM pages (attributes only, not JSON-LD)
  ms = ms.replace(/(<a\b[^>]*\bhref=")(\/[^"]*)(")/g, (all, a, href, c) => a + toMs(unA(href)).replace(/&/g, '&amp;') + c);
  // language buttons
  ms = ms.replace(/(<button[^>]*data-lang="en"[^>]*aria-pressed=")true(")/, '$1false$2').replace(/(<button[^>]*data-lang="ms"[^>]*aria-pressed=")false(")/, '$1true$2');
  ms = ms.replace('</body>', `${switchJs(p, 'ms')}\n</body>`);

  const out = p === '/' ? path.join(DIST, 'ms', 'index.html') : path.join(DIST, 'ms', `${p.slice(1)}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(file, en);
  fs.writeFileSync(out, ms);
}

// ---- sitemap ----
const sm = path.join(DIST, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8');
if (!x.includes('xmlns:xhtml')) x = x.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"');
const alt = (p) => `\n    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}${p}"/><xhtml:link rel="alternate" hreflang="ms" href="${ORIGIN}${msPath(p)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${p}"/>`;
const TODAY = new Date().toISOString().slice(0, 10);
let added = '';
for (const p of Object.keys(pages)) {
  const loc = `${ORIGIN}${p === '/' ? '/' : p}`;
  const re = new RegExp(`(<url><loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc><lastmod>([^<]*)</lastmod>)`);
  const m = x.match(re);
  if (!m) throw new Error(`i18n: ${loc} not in sitemap`);
  x = x.replace(re, `$1${alt(p)}`);
  added += `  <url><loc>${ORIGIN}${msPath(p)}</loc><lastmod>${TODAY}</lastmod>${alt(p)}\n  </url>\n`;
}
x = x.replace('</urlset>', `${added}</urlset>`);
fs.writeFileSync(sm, x);
console.log(`i18n: ${Object.keys(pages).length} BM pages at /ms, ${stripped} BM blocks removed from English pages, sitemap alternates added`);
